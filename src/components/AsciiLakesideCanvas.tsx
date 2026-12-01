import { memo, useEffect, useRef, useState } from "react";
import {
  GAMMA_LUT,
  RAMP,
  RAMP_LEN,
  RENDER_TIERS,
  type RenderMode,
  type RenderTier,
  blend3,
  buildFBMTexture,
  clamp01,
  createRNG,
  detectAutoRenderTier,
  lerp,
  sampleTex,
  smoothstep,
} from "@/lib/asciiNoise";

type SceneId = "space" | "trekking" | "forest" | "home" | "lakeside";
type FpsCap = 30 | 60 | 120;

interface ScenarioMeta {
  id: SceneId;
  label: string;
  dotColor: string;
  file: string;
  hint: string;
  sliderLabel: string;
  actionLabel: string;
  partLabel: string;
  metricLabel: string;
  modes: Array<{ id: string; label: string }>;
  defaultMode: string;
}

const SCENARIO_LIST: ScenarioMeta[] = [
  {
    id: "space",
    label: "Space",
    dotColor: "#a78bfa",
    file: "space.py",
    hint: "click or drag to launch comet",
    sliderLabel: "Drift",
    actionLabel: "Launch Comet",
    partLabel: "stars+dust",
    metricLabel: "comet_v",
    modes: [
      { id: "optical", label: "Optical" },
      { id: "infrared", label: "Infrared" },
      { id: "xray", label: "X-Ray" },
      { id: "auto", label: "Auto" },
    ],
    defaultMode: "optical",
  },
  {
    id: "trekking",
    label: "Trekking",
    dotColor: "#f59e0b",
    file: "trekking.py",
    hint: "click or drag to stoke campfire",
    sliderLabel: "Wind",
    actionLabel: "Stoke Fire",
    partLabel: "embers",
    metricLabel: "ember_t",
    modes: [
      { id: "summer", label: "Summer" },
      { id: "autumn", label: "Autumn" },
      { id: "winter", label: "Winter" },
      { id: "auto", label: "Auto" },
    ],
    defaultMode: "autumn",
  },
  {
    id: "forest",
    label: "Forest",
    dotColor: "#34d399",
    file: "forest.py",
    hint: "click or drag for wind gust",
    sliderLabel: "Wind",
    actionLabel: "Wind Gust",
    partLabel: "particles",
    metricLabel: "ray_ang",
    modes: [
      { id: "summer", label: "Summer" },
      { id: "autumn", label: "Autumn" },
      { id: "winter", label: "Winter" },
      { id: "auto", label: "Auto" },
    ],
    defaultMode: "summer",
  },
  {
    id: "home",
    label: "Home",
    dotColor: "#fb7185",
    file: "home.py",
    hint: "click or drag to toggle lighting",
    sliderLabel: "Ambiance",
    actionLabel: "Toggle Light",
    partLabel: "motes",
    metricLabel: "lux",
    modes: [
      { id: "living", label: "Living" },
      { id: "bedroom", label: "Bedroom" },
      { id: "kitchen", label: "Kitchen" },
      { id: "study", label: "Study" },
      { id: "auto", label: "Auto" },
    ],
    defaultMode: "living",
  },
  {
    id: "lakeside",
    label: "Lakeside",
    dotColor: "#38bdf8",
    file: "lakeside.py",
    hint: "click or drag to push swing",
    sliderLabel: "Wind",
    actionLabel: "Push Swing",
    partLabel: "leaves",
    metricLabel: "swing_deg",
    modes: [
      { id: "summer", label: "Summer" },
      { id: "autumn", label: "Autumn" },
      { id: "winter", label: "Winter" },
      { id: "auto", label: "Auto" },
    ],
    defaultMode: "autumn",
  },
];

const SCENARIOS: Record<SceneId, ScenarioMeta> = {
  space: SCENARIO_LIST[0],
  trekking: SCENARIO_LIST[1],
  forest: SCENARIO_LIST[2],
  home: SCENARIO_LIST[3],
  lakeside: SCENARIO_LIST[4],
};

const FPS_OPTIONS: FpsCap[] = [30, 60, 120];
const RENDER_OPTIONS: Array<{ id: RenderMode; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "8bit", label: "8b" },
  { id: "16bit", label: "16b" },
];

let cachedTextures: {
  clouds: Float32Array;
  dapple: Float32Array;
  foliage: Float32Array;
  water: Float32Array;
  bark: Float32Array;
  sparkle: Float32Array;
} | null = null;

function getSharedTextures() {
  if (!cachedTextures) {
    cachedTextures = {
      clouds: buildFBMTexture(101, 4, 4, 0.52),
      dapple: buildFBMTexture(207, 5, 4, 0.55),
      foliage: buildFBMTexture(319, 8, 4, 0.58),
      water: buildFBMTexture(433, 6, 3, 0.5),
      bark: buildFBMTexture(547, 10, 4, 0.55),
      sparkle: buildFBMTexture(661, 14, 3, 0.6),
    };
  }
  return cachedTextures;
}

interface HudSnapshot {
  time: string;
  modeLabel: string;
  partCount: number;
  metricStr: string;
  fps: number;
  w0: string;
  w1: string;
  w2: string;
  parallaxX: string;
  fireBoost: string;
  gustBoost: string;
  swingOmega: string;
  homeRoomIdx: number;
  homeLighting: number;
}

const AsciiViewport = memo(
  ({
    canvasRef,
    hint,
    showHint,
    timeStr,
  }: {
    canvasRef: React.RefObject<HTMLCanvasElement>;
    hint: string;
    showHint: boolean;
    timeStr: string;
  }) => (
    <div className="relative bg-[#07090d] select-none">
      <div className="pointer-events-none absolute top-2 left-2.5 right-2.5 z-10 flex justify-between items-center gap-2 font-mono text-[10px] sm:text-[11px]">
        <span
          className={`max-w-[72%] truncate text-[#e2e8f0]/85 bg-[#07090d]/75 border border-white/10 px-2 py-0.5 transition-opacity duration-700 ${
            showHint ? "opacity-100" : "opacity-0"
          }`}
        >
          {hint}
        </span>
        <span className="shrink-0 text-[#e2e8f0]/80 bg-[#07090d]/75 border border-white/10 px-2 py-0.5 ml-auto">
          t {timeStr}s
        </span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Real-time procedural colored ASCII art canvas"
        className="block w-full h-auto cursor-crosshair active:cursor-grabbing touch-pan-y"
      />
    </div>
  ),
);
AsciiViewport.displayName = "AsciiViewport";

export function AsciiLakesideCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [scene, setScene] = useState<SceneId>("space");
  const [mode, setMode] = useState<string>("optical");
  const [intensity, setIntensity] = useState<number>(1.0);
  const [fpsCap, setFpsCap] = useState<FpsCap>(30);
  const [renderMode, setRenderMode] = useState<RenderMode>("auto");
  const [autoTier, setAutoTier] = useState<RenderTier>(() => detectAutoRenderTier());
  const [codeVisible, setCodeVisible] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const activeTier: RenderTier = renderMode === "auto" ? autoTier : renderMode;
  const tierCfg = RENDER_TIERS[activeTier];

  useEffect(() => {
    if (renderMode !== "auto") return;
    const syncTier = () => setAutoTier(detectAutoRenderTier());
    syncTier();
    window.addEventListener("resize", syncTier, { passive: true });
    return () => window.removeEventListener("resize", syncTier);
  }, [renderMode]);

  const [hud, setHud] = useState<HudSnapshot>({
    time: "0.0",
    modeLabel: "optical",
    partCount: 0,
    metricStr: "0.0 km/s",
    fps: 30,
    w0: "1.00",
    w1: "0.00",
    w2: "0.00",
    parallaxX: "0.0",
    fireBoost: "0.00",
    gustBoost: "0.00",
    swingOmega: "0.04",
    homeRoomIdx: 0,
    homeLighting: 0,
  });

  const stateRef = useRef({
    scene: "space" as SceneId,
    mode: "optical",
    time: 0,
    intensity: 1.0,
    fpsCap: 30 as FpsCap,
    fps: 30,
    w: [1, 0, 0],
    targetW: [1, 0, 0],
    autoClock: 0,
    partCount: 0,
    metricStr: "0.0",
    parallaxX: 0,
    parallaxY: 0,
    targetParX: 0,
    targetParY: 0,
    fireBoost: 0,
    gustBoost: 0,
    rayShift: 0,
    homeLighting: 0,
    homeRoomIdx: 0,
    homeAutoTimer: 0,
    swingTheta: -0.04,
    swingOmega: 0.04,
  });

  const actionFnRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowHint(false), 5500);
    return () => window.clearTimeout(timer);
  }, [scene]);

  const applyMode = (sceneId: SceneId, modeId: string) => {
    const st = stateRef.current;
    st.mode = modeId;
    setMode(modeId);

    if (sceneId === "space") {
      if (modeId === "optical") st.targetW = [1, 0, 0];
      else if (modeId === "infrared") st.targetW = [0, 1, 0];
      else if (modeId === "xray") st.targetW = [0, 0, 1];
    } else if (sceneId === "home") {
      const map: Record<string, number> = { living: 0, bedroom: 1, kitchen: 2, study: 3 };
      if (map[modeId] !== undefined) st.homeRoomIdx = map[modeId];
    } else {
      if (modeId === "summer") st.targetW = [1, 0, 0];
      else if (modeId === "autumn") st.targetW = [0, 1, 0];
      else if (modeId === "winter") st.targetW = [0, 0, 1];
    }
  };

  const handleSelectScene = (sceneId: SceneId) => {
    const cfg = SCENARIOS[sceneId];
    const st = stateRef.current;
    st.scene = sceneId;
    setScene(sceneId);
    setShowHint(true);
    applyMode(sceneId, cfg.defaultMode);
    st.w = [...st.targetW];
  };

  const handleSelectMode = (modeId: string) => {
    applyMode(stateRef.current.scene, modeId);
  };

  const handleIntensity = (val: number) => {
    setIntensity(val);
    stateRef.current.intensity = val;
  };

  const handleFpsCap = (nextCap: FpsCap) => {
    setFpsCap(nextCap);
    stateRef.current.fpsCap = nextCap;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const cfgTier = RENDER_TIERS[activeTier];
    const PW = cfgTier.pw;
    const PH = cfgTier.ph;
    const NPIX = PW * PH;
    const CELL_W = cfgTier.cellW;
    const CELL_H = cfgTier.cellH;
    const FONT_PX = cfgTier.fontPx;
    const CELL_BORDER = cfgTier.cellBorder;
    const CELL_INNER = cfgTier.cellInner;
    const CANVAS_W = PW * CELL_W;
    const CANVAS_H = PH * CELL_H;
    const SX = PW / 136;
    const SY = PH / 96;
    const particleScale = cfgTier.particleScale;

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const imgData = ctx.createImageData(CANVAS_W, CANVAS_H);
    const pixel32 = new Uint32Array(imgData.data.buffer);

    const isLittleEndian = (() => {
      const b = new ArrayBuffer(4);
      new Uint32Array(b)[0] = 0x0a0b0c0d;
      return new Uint8Array(b)[0] === 0x0d;
    })();

    const bufR = new Float32Array(NPIX);
    const bufG = new Float32Array(NPIX);
    const bufB = new Float32Array(NPIX);
    const bufBoost = new Float32Array(NPIX);

    const texs = getSharedTextures();
    const TEX_CLOUDS = texs.clouds;
    const TEX_DAPPLE = texs.dapple;
    const TEX_FOLIAGE = texs.foliage;
    const TEX_WATER = texs.water;
    const TEX_BARK = texs.bark;
    const TEX_SPARKLE = texs.sparkle;

    function blendPixel(
      x: number,
      y: number,
      r: number,
      g: number,
      b: number,
      a: number,
      boost = 0,
    ) {
      if (x < 0 || x >= PW || y < 0 || y >= PH || a <= 0) return;
      const idx = y * PW + x;
      const inv = 1 - a;
      bufR[idx] = bufR[idx] * inv + r * a;
      bufG[idx] = bufG[idx] * inv + g * a;
      bufB[idx] = bufB[idx] * inv + b * a;
      if (boost > bufBoost[idx]) bufBoost[idx] = boost;
    }

    function addPixel(x: number, y: number, r: number, g: number, b: number, boost = 0) {
      if (x < 0 || x >= PW || y < 0 || y >= PH) return;
      const idx = y * PW + x;
      bufR[idx] = clamp01(bufR[idx] + r);
      bufG[idx] = clamp01(bufG[idx] + g);
      bufB[idx] = clamp01(bufB[idx] + b);
      if (boost > bufBoost[idx]) bufBoost[idx] = boost;
    }

    function drawRect(
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      r: number,
      g: number,
      b: number,
      a = 1,
      boost = 0,
    ) {
      const ix0 = Math.max(0, Math.floor(x0));
      const iy0 = Math.max(0, Math.floor(y0));
      const ix1 = Math.min(PW - 1, Math.ceil(x1));
      const iy1 = Math.min(PH - 1, Math.ceil(y1));
      for (let y = iy0; y <= iy1; y++) {
        for (let x = ix0; x <= ix1; x++) {
          blendPixel(x, y, r, g, b, a, boost);
        }
      }
    }

    function drawLine(
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      radius: number,
      r: number,
      g: number,
      b: number,
      alphaScale = 1,
      boostVal = 0,
    ) {
      const minX = Math.max(0, Math.floor(Math.min(x0, x1) - radius - 1));
      const maxX = Math.min(PW - 1, Math.ceil(Math.max(x0, x1) + radius + 1));
      const minY = Math.max(0, Math.floor(Math.min(y0, y1) - radius - 1));
      const maxY = Math.min(PH - 1, Math.ceil(Math.max(y0, y1) + radius + 1));
      const vx = x1 - x0;
      const vy = y1 - y0;
      const len2 = Math.max(1e-5, vx * vx + vy * vy);

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const proj = clamp01(((x - x0) * vx + (y - y0) * vy) / len2);
          const dist = Math.hypot(x - (x0 + proj * vx), y - (y0 + proj * vy));
          if (dist < radius + 0.75) {
            const a =
              smoothstep(radius + 0.75, Math.max(0, radius - 0.55), dist) * alphaScale;
            blendPixel(x, y, r, g, b, a, boostVal * a);
          }
        }
      }
    }

    function drawRadialGlow(
      cx: number,
      cy: number,
      rad: number,
      r: number,
      g: number,
      b: number,
      intensityVal: number,
      boost = 0,
    ) {
      const minX = Math.max(0, Math.floor(cx - rad));
      const maxX = Math.min(PW - 1, Math.ceil(cx + rad));
      const minY = Math.max(0, Math.floor(cy - rad));
      const maxY = Math.min(PH - 1, Math.ceil(cy + rad));
      const invR = 1 / Math.max(1, rad);
      for (let y = minY; y <= maxY; y++) {
        const dy = (y - cy) * invR;
        for (let x = minX; x <= maxX; x++) {
          const dx = (x - cx) * invR;
          const d2 = dx * dx + dy * dy;
          if (d2 < 1) {
            const falloff = (1 - d2) * (1 - d2) * intensityVal;
            addPixel(x, y, r * falloff, g * falloff, b * falloff, boost * falloff);
          }
        }
      }
    }

    // --- LAZY SCENARIO INITIALIZERS ---
    type SpaceCache = {
      stars: Array<{
        x: number;
        y: number;
        layer: number;
        bright: number;
        phase: number;
        speed: number;
        tint: number;
      }>;
      dust: Array<{ x: number; y: number; vx: number; vy: number; bright: number }>;
      comets: Array<{
        x: number;
        y: number;
        vx: number;
        vy: number;
        life: number;
        trail: Array<{ x: number; y: number }>;
      }>;
    };
    let spaceCache: SpaceCache | null = null;
    function getSpaceData(): SpaceCache {
      if (spaceCache) return spaceCache;
      const rng = createRNG(4201);
      const starCount = Math.round(160 * particleScale);
      const stars = Array.from({ length: starCount }, (_, i) => {
        const layer = i < starCount * 0.5 ? 0 : i < starCount * 0.8 ? 1 : 2;
        return {
          x: rng() * PW,
          y: rng() * PH,
          layer,
          bright: 0.35 + rng() * 0.65,
          phase: rng() * Math.PI * 2,
          speed: 1.4 + rng() * 3.5,
          tint: rng(),
        };
      });
      const dust = Array.from({ length: Math.round(48 * particleScale) }, () => ({
        x: rng() * PW,
        y: rng() * PH,
        vx: (rng() - 0.5) * 2.4 - 0.8,
        vy: (rng() - 0.5) * 1.4,
        bright: 0.25 + rng() * 0.55,
      }));
      spaceCache = { stars, dust, comets: [] };
      return spaceCache;
    }

    function spawnComet(startX?: number, startY?: number, vx?: number, vy?: number) {
      const data = getSpaceData();
      data.comets.push({
        x: startX !== undefined ? startX : PW * (0.08 + Math.random() * 0.45),
        y: startY !== undefined ? startY : PH * (0.06 + Math.random() * 0.35),
        vx: vx !== undefined ? vx : (26 + Math.random() * 22) * SX,
        vy: vy !== undefined ? vy : (8 + Math.random() * 14) * SY,
        life: 1.0,
        trail: [],
      });
      if (data.comets.length > 5) data.comets.shift();
    }

    type TrekCache = {
      peakFar: Float32Array;
      peakMid: Float32Array;
      ridgePine: Float32Array;
      groundY: Float32Array;
      embers: Array<{ x: number; y: number; vx: number; vy: number; life: number; isSmoke: boolean }>;
      weather: Array<{ x: number; y: number; depth: number; phase: number }>;
    };
    let trekCache: TrekCache | null = null;
    function getTrekData(): TrekCache {
      if (trekCache) return trekCache;
      const peakFar = new Float32Array(PW);
      const peakMid = new Float32Array(PW);
      const ridgePine = new Float32Array(PW);
      const groundY = new Float32Array(PW);
      const rng = createRNG(7109);

      for (let x = 0; x < PW; x++) {
        const nx = x / PW;
        const p1 =
          (Math.abs(Math.sin(nx * 5.2 + 0.4)) * 22 + Math.abs(Math.cos(nx * 11.7)) * 9) * SY;
        const p2 = sampleTex(TEX_BARK, x * 1.6, 12) * 8 * SY;
        peakFar[x] = PH * 0.46 - p1 - p2;

        const m1 =
          (Math.abs(Math.sin(nx * 4.1 + 2.1)) * 16 + Math.abs(Math.sin(nx * 9.3)) * 7) * SY;
        peakMid[x] = PH * 0.58 - m1 - sampleTex(TEX_DAPPLE, x * 2.0, 30) * 5 * SY;

        const pineSpike = Math.pow(sampleTex(TEX_SPARKLE, x * 5.2, 5), 1.4) * 6.5 * SY;
        ridgePine[x] = PH * 0.66 - Math.sin(nx * 3.1) * 5 * SY - pineSpike;
        groundY[x] = PH * 0.7 + Math.sin(nx * 3.8 - 0.8) * 3.5 * SY;
      }

      const embers = Array.from({ length: Math.round(34 * particleScale) }, (_, i) => ({
        x: PW * 0.58,
        y: PH * 0.82,
        vx: 0,
        vy: -5 - rng() * 9,
        life: rng(),
        isSmoke: i > Math.round(21 * particleScale),
      }));
      const weather = Array.from({ length: Math.round(80 * particleScale) }, () => ({
        x: rng() * PW,
        y: rng() * PH,
        depth: rng(),
        phase: rng() * 6.28,
      }));
      trekCache = { peakFar, peakMid, ridgePine, groundY, embers, weather };
      return trekCache;
    }

    type ForestCache = {
      trees: Array<{ x: number; w: number; depth: number; lean: number }>;
      particles: Array<{ x: number; y: number; phase: number; speed: number; depth: number }>;
    };
    let forestCache: ForestCache | null = null;
    function getForestData(): ForestCache {
      if (forestCache) return forestCache;
      const rng = createRNG(9012);
      const trees = Array.from({ length: 22 }, (_, i) => {
        const depth = i < 11 ? 0 : i < 17 ? 1 : 2;
        return {
          x: rng() * PW,
          w:
            (depth === 0
              ? 1.5 + rng() * 1.4
              : depth === 1
                ? 3.0 + rng() * 2.2
                : 5.2 + rng() * 3.2) * SX,
          depth,
          lean: (rng() - 0.5) * 0.08,
        };
      }).sort((a, b) => a.depth - b.depth);

      const particles = Array.from({ length: Math.round(85 * particleScale) }, () => ({
        x: rng() * PW,
        y: rng() * PH,
        phase: rng() * 6.28,
        speed: 0.6 + rng() * 1.4,
        depth: rng(),
      }));
      forestCache = { trees, particles };
      return forestCache;
    }

    type HomeCache = {
      rain: Array<{ x: number; y: number; speed: number }>;
      steam: Array<{ x: number; y: number; phase: number; speed: number }>;
      motes: Array<{ x: number; y: number; phase: number }>;
    };
    let homeCache: HomeCache | null = null;
    function getHomeData(): HomeCache {
      if (homeCache) return homeCache;
      const rng = createRNG(3304);
      const rain = Array.from({ length: Math.round(38 * particleScale) }, () => ({
        x: rng(),
        y: rng(),
        speed: 0.7 + rng() * 0.8,
      }));
      const steam = Array.from({ length: Math.round(28 * particleScale) }, () => ({
        x: rng() * 4 - 2,
        y: rng() * 12,
        phase: rng() * 6.28,
        speed: 4 + rng() * 5,
      }));
      const motes = Array.from({ length: Math.round(24 * particleScale) }, () => ({
        x: rng() * PW,
        y: rng() * PH,
        phase: rng() * 6.28,
      }));
      homeCache = { rain, steam, motes };
      return homeCache;
    }

    type LakeCache = {
      FAR_Y: number;
      shoreY: Float32Array;
      farTreeY: Float32Array;
      woodMask: Float32Array;
      woodShade: Float32Array;
      branchY: Float32Array;
      foliageEnv: Float32Array;
      parts: Array<{ x: number; y: number; phase: number; depth: number }>;
    };
    let lakeCache: LakeCache | null = null;
    function getLakeData(): LakeCache {
      if (lakeCache) return lakeCache;
      const FAR_Y = Math.round(PH * 0.45);
      const SHORE_BASE = Math.round(PH * 0.66);
      const shoreY = new Float32Array(PW);
      const farTreeY = new Float32Array(PW);
      const woodMask = new Float32Array(NPIX);
      const woodShade = new Float32Array(NPIX);
      const branchY = new Float32Array(PW);
      const foliageEnv = new Float32Array(NPIX);

      for (let x = 0; x < PW; x++) {
        const nx = x / PW;
        shoreY[x] =
          SHORE_BASE +
          (Math.sin(nx * 5.2 + 0.5) * 1.4 - smoothstep(0.75, 0.95, nx) * 4.2) * SY;
        const gap = Math.exp(-Math.pow((nx - 0.45) / 0.22, 2)) * 5.0 * SY;
        farTreeY[x] =
          FAR_Y - 4.0 * SY - sampleTex(TEX_FOLIAGE, x * 2.8, 52) * 5.0 * SY + gap * 0.7;
      }

      function paintBranch(
        pts: Array<[number, number]>,
        r0: number,
        r1: number,
        recordArch: boolean,
      ) {
        for (let s = 0; s <= 100; s++) {
          const u = s / 100;
          const iu = 1 - u;
          const cx = iu * iu * pts[0][0] + 2 * iu * u * pts[1][0] + u * u * pts[2][0];
          const cy = iu * iu * pts[0][1] + 2 * iu * u * pts[1][1] + u * u * pts[2][1];
          if (recordArch) {
            const ix = Math.round(cx);
            if (ix >= 0 && ix < PW) branchY[ix] = Math.max(branchY[ix], cy);
          }
          const rad = lerp(r0, r1, u) * SX;
          const pad = Math.ceil(rad + 1);
          for (
            let y = Math.max(0, Math.floor(cy - pad));
            y <= Math.min(PH - 1, Math.ceil(cy + pad));
            y++
          ) {
            for (
              let x = Math.max(0, Math.floor(cx - pad));
              x <= Math.min(PW - 1, Math.ceil(cx + pad));
              x++
            ) {
              const d = Math.hypot(x - cx, y - cy);
              if (d < rad + 0.7) {
                const a = smoothstep(rad + 0.7, rad - 0.6, d);
                const idx = y * PW + x;
                if (a > woodMask[idx]) {
                  woodMask[idx] = a;
                  woodShade[idx] =
                    clamp01((-(x - cx) / Math.max(0.5, rad)) * 0.4 + 0.45) *
                    (0.6 + 0.4 * sampleTex(TEX_BARK, x * 1.8, y * 0.8));
                }
              }
            }
          }
        }
      }

      paintBranch([[PW * 0.94, PH * 1.02], [PW * 0.96, PH * 0.52], [PW * 0.95, 0]], 9.5, 5.8, false);
      paintBranch([[PW * 0.92, PH * 0.28], [PW * 0.56, PH * 0.08], [PW * 0.02, PH * 0.24]], 4.6, 1.1, true);
      paintBranch([[PW * 0.78, PH * 0.14], [PW * 0.64, PH * 0.05], [PW * 0.5, -2]], 2.2, 0.8, false);

      for (let y = 0; y < Math.floor(PH * 0.48); y++) {
        const ny = y / PH;
        for (let x = 0; x < PW; x++) {
          const nx = x / PW;
          const win = smoothstep(
            0.65,
            1.15,
            Math.pow((nx - 0.48) / 0.28, 2) + Math.pow((ny - 0.28) / 0.18, 2),
          );
          foliageEnv[y * PW + x] = clamp01((1 - ny * 2.2) * (0.3 + 0.7 * win));
        }
      }

      const rng = createRNG(5511);
      const parts = Array.from({ length: Math.round(70 * particleScale) }, () => ({
        x: rng() * PW,
        y: rng() * PH,
        phase: rng() * 6.28,
        depth: rng(),
      }));
      lakeCache = { FAR_Y, shoreY, farTreeY, woodMask, woodShade, branchY, foliageEnv, parts };
      return lakeCache;
    }

    // --- SCENARIO RENDERERS (ALL SCALED TO 96x54) ---
    function renderSpace(dt: number) {
      const spaceData = getSpaceData();
      const st = stateRef.current;
      const t = st.time;
      const [wOpt, wIR, wXR] = st.w;
      const drift = t * (0.65 + st.intensity * 1.15);

      st.parallaxX += (st.targetParX - st.parallaxX) * Math.min(1, dt * 4);
      st.parallaxY += (st.targetParY - st.parallaxY) * Math.min(1, dt * 4);
      const px = st.parallaxX;
      const py = st.parallaxY;

      if (spaceData.comets.length < 1 && Math.random() < dt * 0.28) {
        spawnComet();
      }

      const coreX = PW * 0.27 + px * 2.0;
      const coreY = PH * 0.64 + py * 1.5;
      const planX = PW * 0.72 + px * 3.5;
      const planY = PH * 0.34 + py * 2.5;
      const planR = PW * 0.13;
      const ringTilt = 0.36;
      const cosR = Math.cos(ringTilt);
      const sinR = Math.sin(ringTilt);

      for (let y = 0; y < PH; y++) {
        for (let x = 0; x < PW; x++) {
          const idx = y * PW + x;
          const ux = x / SX;
          const uy = y / SY;
          const warpX = sampleTex(TEX_CLOUDS, ux * 0.55 + drift * 0.4, uy * 0.55) * 18.0;
          const warpY = sampleTex(TEX_DAPPLE, ux * 0.55, uy * 0.55 - drift * 0.3) * 18.0;
          const neb1 = sampleTex(TEX_CLOUDS, ux * 0.7 + warpX + drift * 0.25, uy * 0.7 + warpY);
          const neb2 = sampleTex(TEX_FOLIAGE, ux * 1.1 - warpY * 0.6, uy * 1.1 + warpX * 0.6);
          const nebDensity = clamp01(neb1 * 0.68 + neb2 * 0.42 - 0.22);

          const cdx = ((x - coreX) / SX) * 0.95;
          const cdy = ((y - coreY) / SY) * 1.35;
          const cDist = Math.hypot(cdx, cdy);
          const cAngle = Math.atan2(cdy, cdx);
          const spiral = Math.sin(cAngle * 2.0 + cDist * 0.28 - t * 0.85) * 0.5 + 0.5;
          const coreGlow = Math.exp((-cDist * cDist) / 380.0) * (0.55 + 0.45 * spiral);
          const coreCenter = Math.exp((-cDist * cDist) / 26.0);

          const jetAxis = Math.abs(cdx * 0.62 + cdy * 0.78);
          const jetLen = Math.exp(-cDist / 48.0);
          const jet = Math.exp((-jetAxis * jetAxis) / 4.2) * jetLen * wXR;

          const oR = 0.02 + nebDensity * nebDensity * 0.52 + coreGlow * 0.42 + coreCenter * 0.75;
          const oG =
            0.03 +
            nebDensity * 0.16 +
            neb2 * nebDensity * 0.28 +
            coreGlow * 0.36 +
            coreCenter * 0.85;
          const oB = 0.08 + nebDensity * 0.56 + coreGlow * 0.72 + coreCenter * 1.0;

          const irFil = Math.pow(clamp01(nebDensity * 1.25), 1.35);
          const iR = 0.03 + irFil * 0.98 + coreGlow * 0.95 + coreCenter * 1.0;
          const iG = 0.07 + irFil * irFil * 0.68 + coreGlow * 0.45 + coreCenter * 0.88;
          const iB = 0.1 + (1.0 - irFil) * 0.14 + coreCenter * 0.35;

          const xrArc = Math.pow(nebDensity, 2.2) * 0.75;
          const xR = 0.01 + xrArc * 0.38 + coreGlow * 0.42 + jet * 0.65 + coreCenter * 0.95;
          const xG = 0.02 + xrArc * 0.72 + coreGlow * 0.88 + jet * 0.95 + coreCenter * 1.0;
          const xB = 0.04 + xrArc * 1.0 + coreGlow * 1.0 + jet * 1.0 + coreCenter * 1.0;

          bufR[idx] = clamp01(wOpt * oR + wIR * iR + wXR * xR);
          bufG[idx] = clamp01(wOpt * oG + wIR * iG + wXR * xG);
          bufB[idx] = clamp01(wOpt * oB + wIR * iB + wXR * xB);
          bufBoost[idx] = coreCenter * 0.45 + jet * 0.4;
        }
      }

      for (let i = 0; i < spaceData.stars.length; i++) {
        const s = spaceData.stars[i];
        const pScale = (s.layer + 1) * 1.4;
        const sx = Math.round((((s.x + px * pScale + drift * (s.layer * 0.12)) % PW) + PW) % PW);
        const sy = Math.round((((s.y + py * pScale) % PH) + PH) % PH);
        const tw = 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        const br = s.bright * tw;

        const r = lerp(0.75, 1.0, s.tint) * (wOpt + wIR * 1.15 + wXR * 0.75) * br;
        const g = lerp(0.85, 0.92, s.tint) * (wOpt + wIR * 0.78 + wXR * 0.98) * br;
        const b = lerp(1.0, 0.72, s.tint) * (wOpt + wIR * 0.45 + wXR * 1.15) * br;

        addPixel(sx, sy, r, g, b, br * 0.38);

        if (s.layer === 2 && br > 0.78) {
          const flare = (wIR * 0.45 + wXR * 0.55 + wOpt * 0.18) * br;
          addPixel(sx - 1, sy, r * flare * 0.5, g * flare * 0.5, b * flare * 0.5, 0.15);
          addPixel(sx + 1, sy, r * flare * 0.5, g * flare * 0.5, b * flare * 0.5, 0.15);
          addPixel(sx, sy - 1, r * flare * 0.4, g * flare * 0.4, b * flare * 0.4, 0.12);
          addPixel(sx, sy + 1, r * flare * 0.4, g * flare * 0.4, b * flare * 0.4, 0.12);
        }
      }

      const pMinX = Math.max(0, Math.floor(planX - planR * 2.5));
      const pMaxX = Math.min(PW - 1, Math.ceil(planX + planR * 2.5));
      const pMinY = Math.max(0, Math.floor(planY - planR * 1.7));
      const pMaxY = Math.min(PH - 1, Math.ceil(planY + planR * 1.7));

      for (let y = pMinY; y <= pMaxY; y++) {
        for (let x = pMinX; x <= pMaxX; x++) {
          const dx = x - planX;
          const dy = (y - planY) * 1.15;
          const dist = Math.hypot(dx, dy);

          const rx = dx * cosR + dy * sinR;
          const ry = (-dx * sinR + dy * cosR) * 3.1;
          const rDist = Math.hypot(rx, ry);
          const inRing = rDist > planR * 1.24 && rDist < planR * 2.28;
          const ringBehind = -dx * sinR + dy * cosR < 0;

          const drawRingAt = () => {
            if (!inRing) return;
            const band = Math.sin(rDist * 1.9) * 0.5 + 0.5;
            const gap =
              smoothstep(planR * 1.72, planR * 1.78, rDist) *
              smoothstep(planR * 1.86, planR * 1.8, rDist);
            let alpha = (0.35 + 0.48 * band) * (1.0 - gap * 0.85);
            const shadow = rx > 3 && ringBehind ? smoothstep(3, 13, rx) * 0.72 : 0;
            alpha *= 1.0 - shadow * 0.5;
            const lit = 1.0 - shadow;

            const rr = (wOpt * 0.88 + wIR * 1.0 + wXR * 0.45) * lit;
            const rg = (wOpt * 0.76 + wIR * 0.56 + wXR * 0.92) * lit;
            const rb = (wOpt * 0.58 + wIR * 0.28 + wXR * 1.0) * lit;
            blendPixel(x, y, rr, rg, rb, alpha * 0.82, wXR * 0.35);
          };

          if (ringBehind) drawRingAt();

          if (dist <= planR) {
            const nx = dx / planR;
            const ny = dy / planR;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const ndl = clamp01(nx * -0.65 + ny * -0.45 + nz * 0.6);
            const rim = Math.pow(1.0 - nz, 2.6) * clamp01(-nx * 0.7 + 0.4);

            const swirl = sampleTex(TEX_WATER, (nx + 1) * 18 + t * 0.5, (ny + 1) * 18);
            const lat = ny * 7.5 + swirl * 1.6;
            const band = Math.sin(lat) * 0.5 + 0.5;

            const rShadow =
              Math.abs(-dx * sinR + dy * cosR - 1.5) < 1.6 && dx > -planR * 0.6 ? 0.52 : 0.0;
            const shade = clamp01((0.08 + ndl * 0.96) * (1.0 - rShadow));

            const pr = lerp(0.58, 0.94, band) * shade + rim * 0.45;
            const pg = lerp(0.36, 0.74, band) * shade + rim * 0.55;
            const pb = lerp(0.24, 0.46, band) * shade + rim * 0.85;

            const irR = lerp(0.45, 1.0, band) * (0.35 + shade * 0.75) + rim * 0.55;
            const irG = lerp(0.12, 0.58, band) * (0.35 + shade * 0.75) + rim * 0.25;
            const irB = lerp(0.18, 0.22, band) * (0.35 + shade * 0.75);

            const xrEdge = Math.pow(1.0 - nz, 1.8);
            const xrR = xrEdge * 0.35 + rim * 0.6;
            const xrG = xrEdge * 0.85 + band * 0.18 + rim * 0.95;
            const xrB = xrEdge * 1.0 + band * 0.28 + rim * 1.0;

            const fr = clamp01(wOpt * pr + wIR * irR + wXR * xrR);
            const fg = clamp01(wOpt * pg + wIR * irG + wXR * xrG);
            const fb = clamp01(wOpt * pb + wIR * irB + wXR * xrB);
            const edgeAA = smoothstep(planR, planR - 1.0, dist);
            blendPixel(x, y, fr, fg, fb, edgeAA, rim * 0.45 + wXR * xrEdge * 0.35);
          }

          if (!ringBehind) drawRingAt();
        }
      }

      let activeCount = spaceData.stars.length;
      for (let i = 0; i < spaceData.dust.length; i++) {
        const d = spaceData.dust[i];
        d.x = (d.x + d.vx * (0.5 + st.intensity) * dt + PW) % PW;
        d.y = (d.y + d.vy * (0.5 + st.intensity) * dt + PH) % PH;
        addPixel(
          Math.round(d.x),
          Math.round(d.y),
          d.bright * 0.35,
          d.bright * 0.42,
          d.bright * 0.58,
          0.08,
        );
        activeCount++;
      }

      let topCometV = 0;
      for (let i = spaceData.comets.length - 1; i >= 0; i--) {
        const c = spaceData.comets[i];
        c.trail.unshift({ x: c.x, y: c.y });
        if (c.trail.length > 14) c.trail.pop();
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.life -= dt * 0.42;
        const speed = Math.hypot(c.vx / SX, c.vy / SY);
        if (speed > topCometV) topCometV = speed;

        for (let j = 0; j < c.trail.length; j++) {
          const tp = c.trail[j];
          const frac = (1 - j / c.trail.length) * clamp01(c.life);
          const cr = (wOpt * 0.72 + wIR * 1.0 + wXR * 0.55) * frac;
          const cg = (wOpt * 0.92 + wIR * 0.7 + wXR * 0.98) * frac;
          const cb = (wOpt * 1.0 + wIR * 0.3 + wXR * 1.0) * frac;
          addPixel(Math.round(tp.x), Math.round(tp.y), cr, cg, cb, frac * 0.55);
        }
        drawRadialGlow(c.x, c.y, 3.2, 0.85, 0.96, 1.0, clamp01(c.life) * 0.9, 0.45);
        activeCount += 2;

        if (c.life <= 0 || c.x < -12 || c.x > PW + 12 || c.y > PH + 12) {
          spaceData.comets.splice(i, 1);
        }
      }

      st.partCount = activeCount;
      st.metricStr = `${topCometV.toFixed(1)} km/s`;
    }

    function renderTrekking(dt: number) {
      const trekData = getTrekData();
      const st = stateRef.current;
      const t = st.time;
      const w = st.w;
      const [wSum, wAut, wWin] = w;
      const wind = st.intensity;
      const snowCov = smoothstep(0.15, 0.85, wWin);

      st.fireBoost = Math.max(0, st.fireBoost - dt * 1.35);

      const fireX = PW * 0.59;
      const fireY = PH * 0.825;
      const tentX = PW * 0.34;
      const tentY = PH * 0.785;

      const cSkyTop = blend3(w, [0.16, 0.48, 0.86], [0.24, 0.22, 0.42], [0.14, 0.22, 0.34], [0, 0, 0]);
      const cSkyBot = blend3(w, [0.68, 0.86, 0.96], [0.95, 0.56, 0.26], [0.46, 0.56, 0.7], [0, 0, 0]);
      const cPeakFar = blend3(w, [0.34, 0.44, 0.58], [0.44, 0.34, 0.42], [0.42, 0.5, 0.62], [0, 0, 0]);
      const cPeakMid = blend3(w, [0.18, 0.34, 0.26], [0.56, 0.3, 0.16], [0.32, 0.42, 0.56], [0, 0, 0]);
      const cGround = blend3(w, [0.24, 0.46, 0.18], [0.54, 0.34, 0.14], [0.76, 0.84, 0.94], [0, 0, 0]);

      const cloudDrift = t * (0.8 + wind * 1.4);

      for (let y = 0; y < PH; y++) {
        for (let x = 0; x < PW; x++) {
          const idx = y * PW + x;
          let r: number, g: number, b: number;

          if (y < trekData.peakFar[x]) {
            const sv = clamp01(y / (PH * 0.55));
            r = lerp(cSkyTop[0], cSkyBot[0], sv);
            g = lerp(cSkyTop[1], cSkyBot[1], sv);
            b = lerp(cSkyTop[2], cSkyBot[2], sv);

            const cn = sampleTex(TEX_CLOUDS, x * 0.85 + cloudDrift, y * 1.9);
            const ca = smoothstep(0.5, 0.84, cn) * (1 - sv * 0.4) * 0.65;
            r = lerp(r, lerp(0.95, 0.98, wAut), ca);
            g = lerp(g, lerp(0.96, 0.8, wAut), ca);
            b = lerp(b, lerp(0.99, 0.68, wAut), ca);
          } else if (y < trekData.peakMid[x]) {
            const slope =
              (trekData.peakFar[Math.min(PW - 1, x + 1)] - trekData.peakFar[Math.max(0, x - 1)]) *
              0.65;
            const lit = smoothstep(-2.0, 2.0, -slope) * 0.55 + 0.45;
            const tex = sampleTex(TEX_BARK, x * 1.9, y * 2.1);
            const snowLine = lerp(PH * 0.25, PH * 0.52, snowCov);
            const isSnow = smoothstep(snowLine + 4, snowLine - 4, y + (tex - 0.5) * 6);

            r = lerp(cPeakFar[0] * lit, 0.92 * lit + 0.08, isSnow);
            g = lerp(cPeakFar[1] * lit, 0.95 * lit + 0.05, isSnow);
            b = lerp(cPeakFar[2] * lit, 1.0 * lit + 0.04, isSnow);
          } else if (y < trekData.ridgePine[x]) {
            const tex = sampleTex(TEX_FOLIAGE, x * 2.3, y * 2.4);
            const lit = 0.65 + 0.45 * tex;
            r = lerp(cPeakMid[0] * lit, 0.82 * lit, snowCov * 0.85);
            g = lerp(cPeakMid[1] * lit, 0.88 * lit, snowCov * 0.85);
            b = lerp(cPeakMid[2] * lit, 0.96 * lit, snowCov * 0.85);
          } else if (y < trekData.groundY[x]) {
            const pTex = sampleTex(TEX_FOLIAGE, x * 3.5, y * 3.0);
            r = lerp(0.08, 0.16, wWin) + pTex * 0.08;
            g = lerp(0.18, 0.24, wWin) + pTex * 0.1;
            b = lerp(0.12, 0.34, wWin) + pTex * 0.1;
          } else {
            const gTex = sampleTex(TEX_DAPPLE, x * 2.0, y * 2.6);
            const pathCenter = PW * 0.48 + Math.sin((y - PH * 0.68) * 0.24) * 10.0;
            const pathHalfW = 2.6 + (y - PH * 0.68) * 0.25;
            const onPath = smoothstep(pathHalfW + 1.2, pathHalfW - 1.0, Math.abs(x - pathCenter));

            const grR = cGround[0] * (0.78 + 0.34 * gTex);
            const grG = cGround[1] * (0.78 + 0.34 * gTex);
            const grB = cGround[2] * (0.78 + 0.34 * gTex);

            const pathR = lerp(0.46, 0.66, snowCov) * (0.75 + 0.35 * gTex);
            const pathG = lerp(0.41, 0.72, snowCov) * (0.75 + 0.35 * gTex);
            const pathB = lerp(0.35, 0.82, snowCov) * (0.75 + 0.35 * gTex);

            r = lerp(grR, pathR, onPath);
            g = lerp(grG, pathG, onPath);
            b = lerp(grB, pathB, onPath);

            if (wSum > 0.25 && onPath < 0.3 && sampleTex(TEX_SPARKLE, x * 3.8, y * 3.8) > 0.86) {
              r = lerp(r, 0.96, wSum * 0.7);
              g = lerp(g, 0.82, wSum * 0.7);
              b = lerp(b, 0.35, wSum * 0.7);
            }
          }

          bufR[idx] = clamp01(r);
          bufG[idx] = clamp01(g);
          bufB[idx] = clamp01(b);
          bufBoost[idx] = 0;
        }
      }

      const tentH = Math.round(13 * SY);
      const tentW = Math.round(12 * SX);
      for (let dy = -tentH; dy <= 1; dy++) {
        const frac = (dy + tentH) / (tentH + 1);
        const halfW = frac * tentW;
        const py = Math.round(tentY + dy);
        for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
          const px = Math.round(tentX + dx);
          const insideDoor = Math.abs(dx) < halfW * 0.36 && dy > -tentH * 0.45;
          if (insideDoor) {
            const glow = 0.82 + 0.12 * Math.sin(t * 5.2);
            blendPixel(px, py, 1.0 * glow, 0.74 * glow, 0.3 * glow, 0.96, 0.28);
          } else {
            const shade = dx < 0 ? 0.75 : 1.05;
            let tr = 0.86 * shade;
            let tg = 0.34 * shade;
            let tb = 0.14 * shade;
            if (snowCov > 0.15 && Math.abs(dx) > halfW - 1.6) {
              tr = lerp(tr, 0.92, snowCov * 0.85);
              tg = lerp(tg, 0.95, snowCov * 0.85);
              tb = lerp(tb, 1.0, snowCov * 0.85);
            }
            blendPixel(px, py, tr, tg, tb, 0.96, 0.08);
          }
        }
      }

      const flicker =
        0.86 + 0.14 * Math.sin(t * 11.3) + 0.08 * Math.cos(t * 19.7) + st.fireBoost * 0.65;
      const fireRad = (20 + st.fireBoost * 14 + wWin * 5) * SX;
      drawRadialGlow(fireX, fireY, fireRad, 1.0, 0.48, 0.14, 0.42 * flicker, 0.15);

      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        blendPixel(
          Math.round(fireX + Math.cos(ang) * 2.4),
          Math.round(fireY + 1 + Math.sin(ang) * 0.9),
          0.32,
          0.32,
          0.36,
          0.95,
        );
      }

      const flameH = Math.round(3.5 + st.fireBoost * 2.8 + Math.sin(t * 14) * 0.8);
      for (let dy = 0; dy <= flameH; dy++) {
        const u = dy / Math.max(1, flameH);
        const sway = Math.sin(t * 12 + dy * 0.9) * u * (0.9 + wind * 0.6);
        const hw = (1 - u) * 2.0;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const hot = 1 - u * 0.7;
          blendPixel(
            Math.round(fireX + dx + sway),
            Math.round(fireY - dy),
            1.0,
            0.35 + hot * 0.62,
            hot * 0.35,
            0.95,
            0.42,
          );
        }
      }

      let partCount = 0;
      for (let i = 0; i < trekData.embers.length; i++) {
        const e = trekData.embers[i];
        e.life -= dt * (e.isSmoke ? 0.42 : 0.72);
        if (e.life <= 0) {
          e.x = fireX + (Math.random() - 0.5) * 2.5;
          e.y = fireY - 1.5;
          e.vx = (Math.random() - 0.5) * 3;
          e.vy = -(e.isSmoke ? 4 : 7 + st.fireBoost * 8) - Math.random() * 5;
          e.life = 0.7 + Math.random() * 0.5;
        }
        e.x += (e.vx + wind * 4.0 + Math.sin(t * 4 + i) * 2.2) * dt;
        e.y += e.vy * dt;
        const ix = Math.round(e.x),
          iy = Math.round(e.y);
        if (e.isSmoke) {
          blendPixel(ix, iy, 0.65, 0.68, 0.74, clamp01(e.life) * 0.32);
        } else {
          addPixel(ix, iy, 1.0 * e.life, 0.55 * e.life, 0.15 * e.life, 0.35 * e.life);
          partCount++;
        }
      }

      for (let i = 0; i < trekData.weather.length; i++) {
        const p = trekData.weather[i];
        p.x = (p.x - (wind * 7 + 2 + p.depth * 6) * dt + PW) % PW;
        p.y = (p.y + (4 + p.depth * 9) * dt) % PH;
        const ix = Math.round(p.x),
          iy = Math.round(p.y);
        if (wWin > 0.25) {
          const br = (0.45 + p.depth * 0.55) * wWin;
          blendPixel(ix, iy, 0.94, 0.97, 1.0, br, p.depth > 0.6 ? 0.32 : 0.1);
          partCount++;
        } else if (wAut > 0.25 && i < Math.round(40 * particleScale)) {
          blendPixel(ix, iy, 0.96, 0.44, 0.12, wAut * 0.85, 0.2);
          partCount++;
        }
      }

      st.partCount = partCount;
      st.metricStr = `${Math.round(520 + flicker * 240 + st.fireBoost * 280)}°C`;
    }

    function renderForest(dt: number) {
      const forestData = getForestData();
      const st = stateRef.current;
      const t = st.time;
      const w = st.w;
      const [wSum, wAut, wWin] = w;
      const snowCov = smoothstep(0.15, 0.85, wWin);

      st.gustBoost = Math.max(0, st.gustBoost - dt * 1.1);
      const effWind = st.intensity + st.gustBoost * 2.2;

      const cMist = blend3(w, [0.22, 0.42, 0.3], [0.46, 0.34, 0.2], [0.42, 0.52, 0.66], [0, 0, 0]);
      const cRay = blend3(w, [0.95, 0.98, 0.68], [1.0, 0.78, 0.38], [0.8, 0.9, 1.0], [0, 0, 0]);
      const cFloor = blend3(w, [0.16, 0.36, 0.14], [0.56, 0.28, 0.1], [0.76, 0.84, 0.94], [0, 0, 0]);
      const cLeaf = blend3(w, [0.2, 0.56, 0.18], [0.88, 0.34, 0.08], [0.78, 0.86, 0.96], [0, 0, 0]);

      const floorY = PH * 0.68;
      const raySlope = 0.42 + st.rayShift * 0.25;

      for (let y = 0; y < PH; y++) {
        for (let x = 0; x < PW; x++) {
          const idx = y * PW + x;
          let r: number, g: number, b: number;

          if (y < floorY) {
            const mistN = sampleTex(TEX_CLOUDS, x * 0.9 + t * 0.5, y * 1.2);
            const vGrad = clamp01(y / floorY);
            r = cMist[0] * (0.65 + 0.5 * mistN) * (1.15 - vGrad * 0.35);
            g = cMist[1] * (0.65 + 0.5 * mistN) * (1.15 - vGrad * 0.35);
            b = cMist[2] * (0.65 + 0.5 * mistN) * (1.15 - vGrad * 0.35);
          } else {
            const fTex = sampleTex(TEX_FOLIAGE, x * 2.6, y * 2.8);
            const creekCenter = PW * 0.52 + Math.sin((y - floorY) * 0.22) * 11.0;
            const creekW = 3.2 + (y - floorY) * 0.45;
            const inCreek = smoothstep(creekW + 1.2, creekW - 1.0, Math.abs(x - creekCenter));

            r = cFloor[0] * (0.65 + 0.55 * fTex);
            g = cFloor[1] * (0.65 + 0.55 * fTex);
            b = cFloor[2] * (0.65 + 0.55 * fTex);

            if (inCreek > 0.01) {
              const rip = sampleTex(TEX_WATER, x * 1.4 + t * 1.4, y * 3.2 - t * 1.2);
              r = lerp(r, lerp(0.14, 0.55, snowCov) + rip * 0.25, inCreek);
              g = lerp(g, lerp(0.38, 0.68, snowCov) + rip * 0.28, inCreek);
              b = lerp(b, lerp(0.46, 0.84, snowCov) + rip * 0.3, inCreek);
            }
          }

          bufR[idx] = clamp01(r);
          bufG[idx] = clamp01(g);
          bufB[idx] = clamp01(b);
          bufBoost[idx] = 0;
        }
      }

      for (let i = 0; i < forestData.trees.length; i++) {
        const tr = forestData.trees[i];
        const baseBottom = floorY + tr.depth * 5.5 + 1.5;
        const mistFade = tr.depth === 0 ? 0.45 : tr.depth === 1 ? 0.78 : 0.98;

        for (let y = 0; y < Math.min(PH, baseBottom); y++) {
          const cx = tr.x + (y - PH * 0.5) * tr.lean;
          const halfW = tr.w * (0.85 + 0.25 * (y / PH));
          const xMin = Math.max(0, Math.floor(cx - halfW));
          const xMax = Math.min(PW - 1, Math.ceil(cx + halfW));

          for (let x = xMin; x <= xMax; x++) {
            const nx = (x - cx) / Math.max(0.5, halfW);
            const bark = sampleTex(TEX_BARK, x * 2.4, y * 1.1);
            const rimLit = clamp01(-nx * 0.6 + 0.35);
            const br =
              lerp(0.08, 0.28, rimLit * bark) * (1 - tr.depth * 0.18) + (1 - mistFade) * cMist[0];
            const bg =
              lerp(0.06, 0.2, rimLit * bark) * (1 - tr.depth * 0.18) + (1 - mistFade) * cMist[1];
            const bb =
              lerp(0.05, 0.16, rimLit * bark) * (1 - tr.depth * 0.18) + (1 - mistFade) * cMist[2];
            blendPixel(x, y, br, bg, bb, mistFade);
          }
        }
      }

      const sway = Math.sin(t * 1.4) * (0.8 + effWind * 1.4);
      for (let y = 0; y < Math.floor(PH * 0.36); y++) {
        const v = y / (PH * 0.36);
        for (let x = 0; x < PW; x++) {
          const f = sampleTex(TEX_FOLIAGE, x * 2.0 + sway, y * 2.2);
          const cov = (1.0 - v * 0.92) * (0.65 + 0.55 * f);
          const thresh = lerp(0.42, 0.68, snowCov);
          if (cov > thresh) {
            const a = smoothstep(thresh, thresh + 0.16, cov);
            const lit = 0.55 + 0.55 * f;
            blendPixel(x, y, cLeaf[0] * lit, cLeaf[1] * lit, cLeaf[2] * lit, a * 0.92);
          }
        }
      }

      for (let y = 0; y < PH; y++) {
        for (let x = 0; x < PW; x++) {
          const beamCoord = x / SX - (y / SY) * raySlope;
          const shaft = Math.sin(beamCoord * 0.16) * 0.5 + 0.5;
          const shaft2 = Math.sin(beamCoord * 0.31 + 1.4) * 0.5 + 0.5;
          const ray = Math.pow(shaft * 0.65 + shaft2 * 0.35, 3.2) * (1.0 - (y / PH) * 0.42);
          if (ray > 0.04) {
            const str = ray * (0.48 - wWin * 0.14);
            addPixel(x, y, cRay[0] * str, cRay[1] * str, cRay[2] * str, str * 0.35);
          }
        }
      }

      let partCount = 0;
      for (let i = 0; i < forestData.particles.length; i++) {
        const p = forestData.particles[i];
        if (wSum >= wAut && wSum >= wWin) {
          const mx = (p.x + Math.sin(t * p.speed + p.phase) * 5 + effWind * t * 1.5) % PW;
          const my = (p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 3 + PH) % PH;
          const pulse = 0.4 + 0.6 * (Math.sin(t * 3.0 + p.phase * 2) * 0.5 + 0.5);
          addPixel(
            Math.round((mx + PW) % PW),
            Math.round(my),
            0.95 * pulse,
            1.0 * pulse,
            0.45 * pulse,
            0.45 * pulse,
          );
          partCount++;
        } else if (wAut >= wWin) {
          p.x = (p.x + (Math.sin(t * 2.2 + p.phase) * 4 - effWind * 8) * dt + PW) % PW;
          p.y = (p.y + (5 + p.depth * 7) * dt) % PH;
          blendPixel(
            Math.round(p.x),
            Math.round(p.y),
            0.96,
            0.38 + p.depth * 0.35,
            0.1,
            0.9,
            0.25,
          );
          partCount++;
        } else {
          p.x = (p.x + (Math.sin(t * 1.5 + p.phase) * 3 - effWind * 6) * dt + PW) % PW;
          p.y = (p.y + (4 + p.depth * 8) * dt) % PH;
          blendPixel(Math.round(p.x), Math.round(p.y), 0.94, 0.97, 1.0, 0.55 + p.depth * 0.45, 0.3);
          partCount++;
        }
      }

      st.partCount = partCount;
      st.metricStr = `${Math.round((Math.atan(raySlope) * 180) / Math.PI)}°`;
    }

    function renderHome(dt: number) {
      const homeData = getHomeData();
      const st = stateRef.current;
      const t = st.time;
      const amb = st.intensity;

      if (st.mode === "auto") {
        st.homeAutoTimer += dt;
        st.homeRoomIdx = Math.floor(st.homeAutoTimer / 9.0) % 4;
      }

      const lightLvl = st.homeLighting;
      const dayMix = lightLvl === 2 ? 1.0 : lightLvl === 1 ? 0.35 : 0.0;
      const lampBoost = lightLvl === 2 ? 0.45 : lightLvl === 1 ? 0.72 : 1.05;

      const wallR = lerp(0.11, 0.46, dayMix);
      const wallG = lerp(0.1, 0.44, dayMix);
      const wallB = lerp(0.13, 0.42, dayMix);
      const floorLine = Math.round(PH * 0.72);

      for (let y = 0; y < PH; y++) {
        for (let x = 0; x < PW; x++) {
          const idx = y * PW + x;
          if (y < floorLine) {
            const subtle = sampleTex(TEX_CLOUDS, x * 1.4, y * 1.4) * 0.05;
            bufR[idx] = wallR + subtle;
            bufG[idx] = wallG + subtle;
            bufB[idx] = wallB + subtle;
          } else {
            const plank = (y - floorLine) % 3 === 0 ? 0.72 : 1.0;
            const grain = 0.85 + 0.25 * sampleTex(TEX_BARK, x * 1.0, y * 2.8);
            bufR[idx] = lerp(0.16, 0.38, dayMix) * plank * grain;
            bufG[idx] = lerp(0.11, 0.26, dayMix) * plank * grain;
            bufB[idx] = lerp(0.08, 0.18, dayMix) * plank * grain;
          }
          bufBoost[idx] = 0;
        }
      }
      drawRect(0, floorLine - 1, PW - 1, floorLine, 0.24, 0.19, 0.15, 0.95);

      const drawRectH = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        r: number,
        g: number,
        b: number,
        a = 1,
        boost = 0,
      ) => drawRect(x0 * SX, y0 * SY, x1 * SX, y1 * SY, r, g, b, a, boost);

      const drawLineH = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        rad: number,
        r: number,
        g: number,
        b: number,
        a = 1,
        boost = 0,
      ) => drawLine(x0 * SX, y0 * SY, x1 * SX, y1 * SY, rad * SX, r, g, b, a, boost);

      const drawGlowH = (
        cx: number,
        cy: number,
        rad: number,
        r: number,
        g: number,
        b: number,
        val: number,
        boost = 0,
      ) => drawRadialGlow(cx * SX, cy * SY, rad * SX, r, g, b, val, boost);

      let partCount = 0;
      const room = st.homeRoomIdx;

      const drawWindow = (
        wx0: number,
        wy0: number,
        wx1: number,
        wy1: number,
        hasRain: boolean,
        hasMoon: boolean,
        morningGarden: boolean,
      ) => {
        const ax0 = Math.round(wx0 * SX);
        const ay0 = Math.round(wy0 * SY);
        const ax1 = Math.round(wx1 * SX);
        const ay1 = Math.round(wy1 * SY);
        drawRect(ax0 - 1, ay0 - 1, ax1 + 1, ay1 + 1, 0.28, 0.22, 0.18, 1);
        for (let y = ay0; y <= ay1; y++) {
          const v = (y - ay0) / Math.max(1, ay1 - ay0);
          for (let x = ax0; x <= ax1; x++) {
            let sr: number, sg: number, sb: number;
            if (morningGarden || dayMix > 0.5) {
              sr = lerp(0.45, 0.95, v);
              sg = lerp(0.76, 0.84, v);
              sb = lerp(0.95, 0.56, v);
              if (v > 0.72) {
                sr = 0.22;
                sg = 0.52;
                sb = 0.2;
              }
            } else {
              sr = lerp(0.04, 0.11, v);
              sg = lerp(0.07, 0.16, v);
              sb = lerp(0.18, 0.32, v);
            }
            blendPixel(x, y, sr, sg, sb, 1);
          }
        }
        if (hasMoon && dayMix < 0.6) {
          const mx = ax0 + (ax1 - ax0) * 0.68;
          const my = ay0 + (ay1 - ay0) * 0.28;
          drawRadialGlow(mx, my, 5, 0.88, 0.94, 1.0, 0.65, 0.3);
          drawRect(mx - 1, my - 1, mx + 1, my + 1, 0.98, 0.98, 0.9, 1, 0.4);
        }
        if (hasRain && dayMix < 0.7) {
          for (let i = 0; i < homeData.rain.length; i++) {
            const rn = homeData.rain[i];
            rn.y = (rn.y + rn.speed * (0.4 + amb * 0.7) * dt) % 1;
            const rx = Math.round(ax0 + rn.x * (ax1 - ax0));
            const ry = Math.round(ay0 + rn.y * (ay1 - ay0));
            addPixel(rx, ry, 0.45, 0.62, 0.85, 0.25);
            addPixel(rx, Math.min(ay1, ry + 1), 0.3, 0.45, 0.68, 0.15);
            partCount++;
          }
        }
        const midX = Math.round((ax0 + ax1) * 0.5);
        const midY = Math.round((ay0 + ay1) * 0.5);
        drawRect(midX, ay0, midX, ay1, 0.24, 0.19, 0.15, 0.95);
        drawRect(ax0, midY, ax1, midY, 0.24, 0.19, 0.15, 0.95);
      };

      if (room === 0) {
        drawWindow(94, 14, 126, 58, true, true, false);
        drawRectH(5, 16, 26, 69, 0.26, 0.17, 0.11, 1);
        const bookCols = [
          [0.78, 0.22, 0.2],
          [0.22, 0.52, 0.74],
          [0.86, 0.68, 0.22],
          [0.26, 0.62, 0.36],
          [0.64, 0.34, 0.72],
        ];
        for (let sh = 0; sh < 4; sh++) {
          const sy = 22 + sh * 11;
          drawRectH(7, sy + 6, 24, sy + 7, 0.18, 0.11, 0.07, 1);
          for (let bx = 8; bx < 23; bx += 3) {
            const bc = bookCols[(bx + sh) % bookCols.length];
            drawRectH(bx, sy, bx + 1, sy + 5, bc[0], bc[1], bc[2], 0.92);
          }
        }
        drawRectH(34, 34, 66, 69, 0.32, 0.31, 0.33, 1);
        drawRectH(31, 32, 69, 35, 0.38, 0.24, 0.14, 1);
        drawRectH(40, 12, 60, 27, 0.42, 0.3, 0.18, 1);
        drawRectH(42, 14, 58, 25, 0.22, 0.45, 0.62, 1);
        drawRectH(42, 21, 58, 25, 0.28, 0.48, 0.24, 1);

        drawRectH(41, 46, 59, 69, 0.05, 0.04, 0.04, 1);
        const flick =
          0.85 + 0.15 * Math.sin(t * 10.5 * (0.6 + amb * 0.4)) + 0.08 * Math.cos(t * 18.2);
        drawGlowH(50, 62, 46, 1.0, 0.5, 0.16, 0.46 * flick * lampBoost, 0.12);
        for (let fy = Math.round(52 * SY); fy < floorLine; fy++) {
          const u = (floorLine - fy) / (18 * SY);
          const hw = (1 - u) * 7.5 * SX;
          const sway = Math.sin(t * 11 + fy) * u * 1.6;
          for (
            let fx = Math.round(50 * SX - hw + sway);
            fx <= Math.round(50 * SX + hw + sway);
            fx++
          ) {
            blendPixel(fx, fy, 1.0, 0.28 + (1 - u) * 0.68, (1 - u) * 0.32, 0.95, 0.45);
          }
        }

        drawRectH(38, 75, 98, 90, 0.52, 0.22, 0.18, 0.82);
        drawRectH(74, 54, 114, 71, 0.28, 0.36, 0.44, 1);
        drawRectH(72, 62, 116, 73, 0.36, 0.44, 0.54, 1);
        drawLineH(72, 26, 72, 69, 0.6, 0.45, 0.38, 0.26, 1);
        drawRectH(68, 21, 76, 27, 0.95, 0.82, 0.48, 0.96, 0.35);
        drawGlowH(72, 26, 26, 1.0, 0.82, 0.42, 0.42 * lampBoost, 0.15);
      } else if (room === 1) {
        drawWindow(44, 12, 92, 52, false, true, false);
        const cSway = Math.sin(t * 1.4 * (0.5 + amb)) * 2.5;
        drawRectH(40, 10, 48 + cSway, 62, 0.58, 0.62, 0.72, 0.68);
        drawRectH(88 + cSway * 0.7, 10, 96, 62, 0.58, 0.62, 0.72, 0.68);
        drawGlowH(68, 34, 34, 0.45, 0.62, 0.95, 0.24 * (1 - dayMix * 0.5));

        drawRectH(24, 54, 86, 77, 0.32, 0.22, 0.16, 1);
        drawRectH(28, 56, 44, 62, 0.88, 0.88, 0.92, 1);
        drawRectH(26, 61, 84, 75, 0.28, 0.44, 0.62, 1);
        drawRectH(44, 61, 84, 75, 0.38, 0.54, 0.72, 0.85);

        drawRectH(90, 56, 108, 71, 0.3, 0.2, 0.13, 1);
        drawRectH(96, 45, 102, 51, 0.98, 0.76, 0.36, 0.98, 0.4);
        drawLineH(99, 51, 99, 56, 0.6, 0.5, 0.42, 0.3, 1);
        drawGlowH(99, 48, 34, 1.0, 0.7, 0.28, 0.55 * lampBoost, 0.18);
        drawRectH(92, 53, 96, 55, 0.12, 0.92, 0.62, 1, 0.35);
        drawRectH(20, 79, 108, 91, 0.44, 0.36, 0.48, 0.75);
      } else if (room === 2) {
        for (let y = Math.round(32 * SY); y < Math.round(56 * SY); y++) {
          for (let x = Math.round(6 * SX); x < Math.round(130 * SX); x++) {
            const grout = x % 4 === 0 || y % 3 === 0 ? 0.78 : 1.0;
            blendPixel(x, y, 0.54 * grout, 0.56 * grout, 0.58 * grout, 0.55);
          }
        }
        drawWindow(48, 12, 88, 44, false, false, true);

        for (const lx of [30, 106]) {
          drawLineH(lx, 0, lx, 20, 0.5, 0.35, 0.35, 0.38, 1);
          drawRectH(lx - 4, 19, lx + 4, 23, 0.95, 0.8, 0.45, 0.98, 0.35);
          drawGlowH(lx, 28, 30, 1.0, 0.82, 0.48, 0.45 * lampBoost, 0.12);
        }

        drawRectH(4, 54, 132, 57, 0.48, 0.32, 0.18, 1);
        drawRectH(4, 57, 132, 73, 0.24, 0.28, 0.34, 1);
        drawRectH(18, 52, 44, 54, 0.18, 0.18, 0.2, 1);
        drawRectH(24, 45, 38, 52, 0.72, 0.24, 0.18, 1);
        drawRectH(98, 49, 104, 53, 0.9, 0.86, 0.78, 1);

        for (let i = 0; i < homeData.steam.length; i++) {
          const stm = homeData.steam[i];
          stm.y = (stm.y + stm.speed * (0.5 + amb * 0.6) * dt) % 14;
          const originX = (i < 18 ? 31 : 101) * SX;
          const sx = Math.round(originX + stm.x + Math.sin(t * 3.5 + stm.phase + stm.y * 0.4) * 1.5);
          const sy = Math.round(45 * SY - stm.y);
          blendPixel(sx, sy, 0.9, 0.94, 0.98, (1 - stm.y / 14) * 0.55, 0.18);
          partCount++;
        }
      } else {
        drawWindow(10, 12, 52, 52, true, true, false);
        drawRectH(98, 8, 130, 69, 0.24, 0.16, 0.1, 1);
        for (let sh = 0; sh < 5; sh++) {
          const sy = 14 + sh * 11;
          drawRectH(100, sy + 6, 128, sy + 7, 0.16, 0.1, 0.06, 1);
          for (let bx = 101; bx < 127; bx += 3) {
            drawRectH(
              bx,
              sy,
              bx + 1,
              sy + 5,
              0.35 + ((bx * 7) % 5) * 0.12,
              0.28 + ((sh * 3) % 4) * 0.12,
              0.25 + (bx % 3) * 0.18,
              0.9,
            );
          }
        }

        drawRectH(68, 14, 80, 34, 0.34, 0.22, 0.12, 1);
        drawRectH(71, 17, 77, 23, 0.92, 0.88, 0.78, 1);
        const pendX = 74 + Math.sin(t * 2.6) * 2.4;
        drawLineH(74, 24, pendX, 32, 0.5, 0.92, 0.76, 0.32, 1, 0.25);

        drawRectH(22, 56, 92, 59, 0.4, 0.26, 0.15, 1);
        drawRectH(26, 59, 30, 73, 0.32, 0.2, 0.12, 1);
        drawRectH(84, 59, 88, 73, 0.32, 0.2, 0.12, 1);

        drawRectH(44, 38, 70, 55, 0.18, 0.2, 0.24, 1);
        drawRectH(46, 40, 68, 53, 0.04, 0.08, 0.09, 1);
        for (let cy = Math.round(42 * SY); cy <= Math.round(51 * SY); cy += 2) {
          const lineW = 4 + ((cy * 5 + Math.floor(t * 2)) % 10);
          drawRect(48 * SX, cy, Math.min(66 * SX, 48 * SX + lineW), cy, 0.24, 0.92, 0.65, 0.9, 0.3);
        }
        drawGlowH(57, 47, 20, 0.2, 0.85, 0.65, 0.28, 0.1);

        drawLineH(32, 46, 32, 55, 0.6, 0.82, 0.68, 0.28, 1);
        drawRectH(28, 42, 36, 46, 0.14, 0.68, 0.34, 1, 0.32);
        drawGlowH(32, 49, 28, 0.95, 0.88, 0.45, 0.5 * lampBoost, 0.16);
      }

      for (let i = 0; i < homeData.motes.length; i++) {
        const m = homeData.motes[i];
        const mx = Math.round(((m.x + Math.sin(t * 0.6 + m.phase) * 3) % PW + PW) % PW);
        const my = Math.round(((m.y + Math.cos(t * 0.5 + m.phase) * 2) % PH + PH) % PH);
        addPixel(mx, my, 0.32, 0.28, 0.2, 0.12);
        partCount++;
      }

      st.partCount = partCount;
      st.metricStr = `${Math.round(lerp(42, 380, dayMix) + lampBoost * 45)} lx`;
    }

    function renderLakeside(dt: number) {
      const lakeData = getLakeData();
      const st = stateRef.current;
      const t = st.time;
      const w = st.w;
      const [wSum, wAut, wWin] = w;
      const wind = st.intensity;
      const snowCov = smoothstep(0.15, 0.85, wWin);
      const leafDens = clamp01(1 - smoothstep(0.15, 0.92, wWin));

      const gust = (Math.sin(t * 0.75) * 0.55 + Math.sin(t * 1.7) * 0.3) * wind * 0.15;
      st.swingOmega += (-3.1 * Math.sin(st.swingTheta) - 0.58 * st.swingOmega + gust) * dt;
      st.swingTheta = Math.max(-0.5, Math.min(0.5, st.swingTheta + st.swingOmega * dt));

      const cSkyTop = blend3(w, [0.26, 0.56, 0.86], [0.5, 0.67, 0.76], [0.46, 0.55, 0.67], [0, 0, 0]);
      const cSkyBot = blend3(w, [0.76, 0.9, 0.92], [0.95, 0.84, 0.64], [0.76, 0.83, 0.91], [0, 0, 0]);
      const cWater = blend3(w, [0.12, 0.42, 0.56], [0.12, 0.4, 0.5], [0.22, 0.3, 0.42], [0, 0, 0]);
      const cGrass = blend3(w, [0.46, 0.74, 0.22], [0.86, 0.68, 0.2], [0.84, 0.9, 0.97], [0, 0, 0]);
      const cLeaf = blend3(w, [0.24, 0.6, 0.2], [0.92, 0.38, 0.1], [0.78, 0.86, 0.96], [0, 0, 0]);

      const FAR_Y = lakeData.FAR_Y;

      for (let y = 0; y < PH; y++) {
        for (let x = 0; x < PW; x++) {
          const idx = y * PW + x;
          let r: number, g: number, b: number;
          bufBoost[idx] = 0;

          if (y < FAR_Y) {
            const v = y / FAR_Y;
            r = lerp(cSkyTop[0], cSkyBot[0], v);
            g = lerp(cSkyTop[1], cSkyBot[1], v);
            b = lerp(cSkyTop[2], cSkyBot[2], v);
            if (y >= lakeData.farTreeY[x]) {
              const tt = sampleTex(TEX_FOLIAGE, x * 2.8, y * 2.4);
              r = lerp(0.14, 0.34, wWin) + tt * 0.14;
              g = lerp(0.24, 0.38, wWin) + tt * 0.14;
              b = lerp(0.14, 0.48, wWin) + tt * 0.14;
            }
          } else if (y < lakeData.shoreY[x]) {
            const rip = sampleTex(TEX_WATER, x * 0.95 + t * (0.8 + wind), y * 2.8 - t * 0.7);
            r = cWater[0] * (0.75 + 0.45 * rip);
            g = cWater[1] * (0.75 + 0.45 * rip);
            b = cWater[2] * (0.75 + 0.45 * rip);
            const sp = sampleTex(TEX_SPARKLE, x * 2.4 + t * 0.9, y * 3.8 - t * 1.1);
            if (sp > 0.82 && Math.sin(t * 4.5 + x * 1.7 + y * 3.1) > 0.3) {
              r = 0.98;
              g = 0.96;
              b = 0.88;
              bufBoost[idx] = 0.42;
            }
          } else {
            const dap = sampleTex(TEX_DAPPLE, x * 1.15 + t * (0.5 + wind * 0.8), y * 2.6);
            const nx = x / PW;
            const ny = y / PH;
            const shDist = Math.hypot((nx - 0.54) / 0.24, (ny - 0.84) / 0.11);
            const sh = smoothstep(1.05, 0.62, shDist) * lerp(0.84, 0.26, snowCov);
            const lit = (0.68 + 0.42 * dap) * (1 - sh * 0.78);
            r = cGrass[0] * lit;
            g = cGrass[1] * lit;
            b = cGrass[2] * lit;
          }
          bufR[idx] = clamp01(r);
          bufG[idx] = clamp01(g);
          bufB[idx] = clamp01(b);
        }
      }

      const ax1 = PW * 0.48;
      const ax2 = PW * 0.65;
      const ay1 = lakeData.branchY[Math.round(ax1)] || PH * 0.15;
      const ay2 = lakeData.branchY[Math.round(ax2)] || PH * 0.15;
      const len = PH * 0.61 - ay1;
      const sx1 = ax1 + len * Math.sin(st.swingTheta);
      const sy1 = ay1 + len * Math.cos(st.swingTheta);
      const sx2 = ax2 + len * Math.sin(st.swingTheta);
      const sy2 = ay2 + len * Math.cos(st.swingTheta);

      drawLine(ax1, ay1, sx1, sy1, 0.42, 0.84, 0.72, 0.48, 0.92, 0.25);
      drawLine(ax2, ay2, sx2, sy2, 0.42, 0.84, 0.72, 0.48, 0.92, 0.25);
      drawLine(
        sx1 - 1.8,
        sy1,
        sx2 + 1.8,
        sy2,
        0.68,
        lerp(0.56, 0.92, snowCov),
        lerp(0.36, 0.95, snowCov),
        lerp(0.2, 1.0, snowCov),
        0.98,
        0.28,
      );

      for (let i = 0; i < NPIX; i++) {
        if (lakeData.woodMask[i] > 0.02) {
          const sh = lakeData.woodShade[i];
          blendPixel(
            i % PW,
            (i / PW) | 0,
            0.14 + sh * 0.28,
            0.09 + sh * 0.16,
            0.06 + sh * 0.1,
            lakeData.woodMask[i],
          );
        }
      }
      if (leafDens > 0.02) {
        const sw = Math.sin(t * 1.2) * (0.7 + wind);
        for (let y = 0; y < Math.floor(PH * 0.48); y++) {
          for (let x = 0; x < PW; x++) {
            const idx = y * PW + x;
            const env = lakeData.foliageEnv[idx];
            if (env <= 0.02) continue;
            const f = sampleTex(TEX_FOLIAGE, x * 1.9 + sw, y * 2.1);
            const th = lerp(0.92, 0.38, leafDens);
            if (env * (0.6 + 0.6 * f) > th) {
              const lit = 0.55 + 0.55 * f;
              blendPixel(x, y, cLeaf[0] * lit, cLeaf[1] * lit, cLeaf[2] * lit, 0.92);
            }
          }
        }
      }

      let pCount = 0;
      for (let i = 0; i < lakeData.parts.length; i++) {
        const p = lakeData.parts[i];
        p.x = (p.x + (Math.sin(t * 2 + p.phase) * 3.5 - wind * 5) * dt + PW) % PW;
        p.y = (p.y + (5 + p.depth * 7) * dt) % PH;
        const ix = Math.round(p.x),
          iy = Math.round(p.y);
        if (wWin >= wAut && wWin >= wSum) {
          blendPixel(ix, iy, 0.94, 0.97, 1.0, 0.5 + p.depth * 0.5, 0.3);
        } else if (wAut >= wSum) {
          blendPixel(ix, iy, 0.96, 0.42 + p.depth * 0.3, 0.1, 0.9, 0.22);
        } else {
          addPixel(ix, iy, 0.8, 0.9, 0.4, 0.3);
        }
        pCount++;
      }

      st.partCount = pCount;
      const deg = (st.swingTheta * 180) / Math.PI;
      st.metricStr = `${deg >= 0 ? "+" : ""}${deg.toFixed(1)}°`;
    }

    // --- GLYPH ATLAS + LUT BLITTER ---
    const glyphMasks = new Array<Uint8Array>(RAMP_LEN);
    const cellBgMask = new Float32Array(CELL_W * CELL_H);

    function buildGlyphAtlas() {
      const off = document.createElement("canvas");
      off.width = CELL_W;
      off.height = CELL_H;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      for (let gy = 0; gy < CELL_H; gy++) {
        for (let gx = 0; gx < CELL_W; gx++) {
          const border = gx === 0 || gy === 0 || gx === CELL_W - 1 || gy === CELL_H - 1;
          cellBgMask[gy * CELL_W + gx] = border ? CELL_BORDER : CELL_INNER;
        }
      }

      for (let i = 0; i < RAMP_LEN; i++) {
        octx.clearRect(0, 0, CELL_W, CELL_H);
        octx.fillStyle = "#ffffff";
        octx.font = `700 ${FONT_PX}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillText(RAMP[i], CELL_W * 0.5, CELL_H * 0.54);

        const data = octx.getImageData(0, 0, CELL_W, CELL_H).data;
        const mask = new Uint8Array(CELL_W * CELL_H);
        for (let p = 0; p < CELL_W * CELL_H; p++) {
          const a = data[p * 4 + 3];
          mask[p] = a > 22 ? Math.min(255, Math.round(a * 1.18)) : 0;
        }
        glyphMasks[i] = mask;
      }
    }

    function blitAsciiGrid() {
      const baseBgR = 7,
        baseBgG = 9,
        baseBgB = 13;

      for (let cy = 0; cy < PH; cy++) {
        const rowOff = cy * PW;
        const pyBase = cy * CELL_H;

        for (let cx = 0; cx < PW; cx++) {
          const idx = rowOff + cx;
          const r = bufR[idx];
          const g = bufG[idx];
          const b = bufB[idx];

          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const lutIdx = Math.min(255, Math.max(0, (lum * 255) | 0));
          const shaped = GAMMA_LUT[lutIdx] + bufBoost[idx];
          let rampIdx = Math.floor(shaped * (RAMP_LEN - 0.01));
          if (rampIdx < 1 && lum > 0.03) rampIdx = 1;
          if (rampIdx < 0) rampIdx = 0;
          if (rampIdx >= RAMP_LEN) rampIdx = RAMP_LEN - 1;

          const mask = glyphMasks[rampIdx];
          if (!mask) continue;

          const fgR = Math.min(255, Math.round(r * 295 + 10));
          const fgG = Math.min(255, Math.round(g * 295 + 10));
          const fgB = Math.min(255, Math.round(b * 295 + 10));

          const cr255 = r * 255,
            cg255 = g * 255,
            cb255 = b * 255;
          const pxBase = cx * CELL_W;

          for (let gy = 0; gy < CELL_H; gy++) {
            const destRow = (pyBase + gy) * CANVAS_W + pxBase;
            const maskRow = gy * CELL_W;

            for (let gx = 0; gx < CELL_W; gx++) {
              const mi = maskRow + gx;
              const a = mask[mi];
              const bgW = cellBgMask[mi];

              const bgR = baseBgR + cr255 * bgW;
              const bgG = baseBgG + cg255 * bgW;
              const bgB = baseBgB + cb255 * bgW;

              let outR: number, outG: number, outB: number;
              if (a === 0) {
                outR = bgR | 0;
                outG = bgG | 0;
                outB = bgB | 0;
              } else if (a === 255) {
                outR = fgR;
                outG = fgG;
                outB = fgB;
              } else {
                const tA = a / 255;
                outR = (bgR + (fgR - bgR) * tA) | 0;
                outG = (bgG + (fgG - bgG) * tA) | 0;
                outB = (bgB + (fgB - bgB) * tA) | 0;
              }

              pixel32[destRow + gx] = isLittleEndian
                ? 0xff000000 | (outB << 16) | (outG << 8) | outR
                : (outR << 24) | (outG << 16) | (outB << 8) | 0xff;
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    function updateWeights(dt: number) {
      const st = stateRef.current;
      if (st.scene === "home") return;
      if (st.mode === "auto") {
        st.autoClock = (st.autoClock + dt) % 36.0;
        const p = st.autoClock;
        let a = 0,
          b = 0,
          c = 0;
        if (p < 9) a = 1;
        else if (p < 12) {
          const u = smoothstep(9, 12, p);
          a = 1 - u;
          b = u;
        } else if (p < 21) b = 1;
        else if (p < 24) {
          const u = smoothstep(21, 24, p);
          b = 1 - u;
          c = u;
        } else if (p < 33) c = 1;
        else {
          const u = smoothstep(33, 36, p);
          c = 1 - u;
          a = u;
        }
        st.w[0] = a;
        st.w[1] = b;
        st.w[2] = c;
      } else {
        const k = Math.min(1, dt * 2.8);
        st.w[0] += (st.targetW[0] - st.w[0]) * k;
        st.w[1] += (st.targetW[1] - st.w[1]) * k;
        st.w[2] += (st.targetW[2] - st.w[2]) * k;
        const sum = st.w[0] + st.w[1] + st.w[2] || 1;
        st.w[0] /= sum;
        st.w[1] /= sum;
        st.w[2] /= sum;
      }
    }

    actionFnRef.current = () => {
      const st = stateRef.current;
      setShowHint(false);
      if (st.scene === "space") {
        spawnComet();
      } else if (st.scene === "trekking") {
        st.fireBoost = Math.min(1.5, st.fireBoost + 0.95);
      } else if (st.scene === "forest") {
        st.gustBoost = 1.25;
        st.rayShift = (Math.random() - 0.5) * 1.4;
      } else if (st.scene === "home") {
        st.homeLighting = (st.homeLighting + 1) % 3;
      } else if (st.scene === "lakeside") {
        const dir = st.swingOmega >= 0 ? 1 : -1;
        st.swingOmega = Math.max(-1.3, Math.min(1.3, st.swingOmega + dir * 0.55));
      }
    };

    // Visibility + IntersectionObserver + Reduced Motion loop control
    let rafId = 0;
    let lastRenderNow = 0;
    let fpsAcc = 0;
    let fpsCount = 0;
    let lastHud = 0;
    let cancelled = false;
    let isVisible = true;
    let isTabActive = document.visibilityState !== "hidden";
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const renderSingleStep = (now: number, dt: number) => {
      const st = stateRef.current;
      st.time += dt;
      updateWeights(dt);

      if (st.scene === "space") renderSpace(dt);
      else if (st.scene === "trekking") renderTrekking(dt);
      else if (st.scene === "forest") renderForest(dt);
      else if (st.scene === "home") renderHome(dt);
      else renderLakeside(dt);

      blitAsciiGrid();

      if (now - lastHud >= 220) {
        lastHud = now;
        const rNames = ["living", "bedroom", "kitchen", "study"];
        const modeLabel =
          st.scene === "home"
            ? st.mode === "auto"
              ? `auto (${rNames[st.homeRoomIdx]})`
              : rNames[st.homeRoomIdx]
            : st.mode;

        setHud({
          time: st.time.toFixed(1),
          modeLabel,
          partCount: st.partCount,
          metricStr: st.metricStr,
          fps: Math.round(st.fps),
          w0: st.w[0].toFixed(2),
          w1: st.w[1].toFixed(2),
          w2: st.w[2].toFixed(2),
          parallaxX: st.parallaxX.toFixed(1),
          fireBoost: st.fireBoost.toFixed(2),
          gustBoost: st.gustBoost.toFixed(2),
          swingOmega: st.swingOmega.toFixed(2),
          homeRoomIdx: st.homeRoomIdx,
          homeLighting: st.homeLighting,
        });
      }
    };

    const animate = (now: number) => {
      if (cancelled) return;
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }

      if (!lastRenderNow) {
        lastRenderNow = now;
        renderSingleStep(now, 0.016);
        if (!reducedMotion) {
          rafId = requestAnimationFrame(animate);
        }
        return;
      }

      const elapsedMs = now - lastRenderNow;
      const cap = stateRef.current.fpsCap;
      // 0.92 tolerance prevents dropping vsync frames on 60Hz/120Hz displays
      const targetInterval = (1000 / cap) * 0.92;

      if (elapsedMs >= targetInterval) {
        const rawDt = elapsedMs / 1000;
        lastRenderNow = now;

        fpsAcc += rawDt;
        fpsCount++;
        if (fpsAcc >= 0.4) {
          stateRef.current.fps = fpsCount / fpsAcc;
          fpsAcc = 0;
          fpsCount = 0;
        }

        const dt = Math.min(0.05, Math.max(0.001, rawDt));
        renderSingleStep(now, dt);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const syncLoopState = () => {
      const active = isVisible && isTabActive;
      setIsPaused(!active);
      if (active && !rafId && !cancelled && !reducedMotion) {
        lastRenderNow = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        syncLoopState();
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabActive = document.visibilityState !== "hidden";
      syncLoopState();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const start = () => {
      if (cancelled) return;
      buildGlyphAtlas();
      rafId = requestAnimationFrame(animate);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start).catch(start);
    } else {
      start();
    }

    // Pointer interaction on canvas
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = false;

    const onDown = (cx: number, cy: number) => {
      dragging = true;
      lastX = cx;
      lastY = cy;
      moved = false;
      setShowHint(false);
    };

    const onMove = (cx: number, cy: number) => {
      if (!dragging) return;
      const dx = cx - lastX;
      const dy = cy - lastY;
      if (Math.hypot(dx, dy) > 4) moved = true;
      lastX = cx;
      lastY = cy;

      const st = stateRef.current;
      if (st.scene === "space") {
        st.targetParX = Math.max(-5, Math.min(5, st.targetParX + dx * 0.035));
        st.targetParY = Math.max(-3.5, Math.min(3.5, st.targetParY + dy * 0.035));
      } else if (st.scene === "lakeside") {
        st.swingOmega = Math.max(-1.4, Math.min(1.4, st.swingOmega + dx * 0.008));
      } else if (st.scene === "forest") {
        st.rayShift = Math.max(-1.2, Math.min(1.2, st.rayShift + dx * 0.005));
        st.gustBoost = Math.min(1.2, st.gustBoost + Math.abs(dx) * 0.01);
      } else if (st.scene === "trekking") {
        st.fireBoost = Math.min(1.4, st.fireBoost + Math.abs(dx) * 0.008);
      }
    };

    const onUp = (cx: number, cy: number) => {
      if (!dragging) return;
      dragging = false;
      if (!moved) {
        if (stateRef.current.scene === "space") {
          const rect = canvas.getBoundingClientRect();
          const gx = ((cx - rect.left) / rect.width) * PW;
          const gy = ((cy - rect.top) / rect.height) * PH;
          spawnComet(gx, gy, (24 + Math.random() * 22) * SX, (6 + Math.random() * 14) * SY);
        } else {
          actionFnRef.current();
        }
      }
    };

    const onMouseDown = (e: MouseEvent) => onDown(e.clientX, e.clientY);
    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const onMouseUp = (e: MouseEvent) => onUp(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t0 = e.changedTouches[0];
      onUp(t0 ? t0.clientX : lastX, t0 ? t0.clientY : lastY);
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onTouchEnd);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, [activeTier]);

  const cfg = SCENARIOS[scene];
  const rNames = ["living", "bedroom", "kitchen", "study"];
  const lNames = ["cozy_night", "warm_dim", "bright_day"];

  return (
    <div
      ref={containerRef}
      className="w-full min-w-0 border border-[#222a38] bg-[#0a0d13] shadow-brutal divide-y divide-[#1a2130] overflow-hidden"
    >
      {/* Band 1: Unified IDE Window Bar + Quality/FPS/Code Controls (fits cleanly in 1 row) */}
      <div className="bg-[#0e121a] px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-[#e2e8f0]">
          <span className="hidden sm:flex gap-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]/85" />
            <span className="w-2 h-2 rounded-full bg-[#f59e0b]/85" />
            <span className="w-2 h-2 rounded-full bg-[#10b981]/85" />
          </span>
          <span>ascii_studio.py</span>
          <span className="text-[9.5px] px-1.5 py-0.5 bg-[#38bdf8]/12 text-[#7dd3fc] border border-[#38bdf8]/25">
            {tierCfg.pw}×{tierCfg.ph}
            {renderMode === "auto" ? ` · ${tierCfg.label}` : ""}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto font-mono text-[10px]">
          <div
            className="inline-flex items-center border border-[#252e3f] bg-[#090c11]"
            role="group"
            aria-label="Render quality preset"
          >
            {RENDER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRenderMode(opt.id)}
                title={
                  opt.id === "auto"
                    ? `Auto device mode (currently ${tierCfg.label})`
                    : `${RENDER_TIERS[opt.id].pw}x${RENDER_TIERS[opt.id].ph} (${opt.label})`
                }
                className={`px-1.5 py-0.5 transition-colors ${
                  renderMode === opt.id
                    ? "bg-[#a78bfa]/20 text-[#d8b4fe] font-semibold"
                    : "text-[#8b98ad] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center border border-[#252e3f] bg-[#090c11]"
            role="group"
            aria-label="FPS cap"
          >
            {FPS_OPTIONS.map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => handleFpsCap(cap)}
                title={`Cap frame rate at ${cap} FPS`}
                className={`px-1.5 py-0.5 transition-colors ${
                  fpsCap === cap
                    ? "bg-[#34d399]/20 text-[#34d399] font-semibold"
                    : "text-[#8b98ad] hover:text-white"
                }`}
              >
                {cap}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-expanded={codeVisible}
            onClick={() => setCodeVisible((v) => !v)}
            title="Toggle live shader parameters"
            className={`px-1.5 py-0.5 border transition-colors ${
              codeVisible
                ? "bg-[#38bdf8]/20 border-[#38bdf8]/55 text-[#7dd3fc] font-semibold"
                : "bg-[#121722] border-[#252e3f] text-[#9aa8bc] hover:text-white"
            }`}
          >
            &lt;/&gt;
          </button>
        </div>
      </div>

      {/* Band 2: Clean Scenario Tabs Row */}
      <div
        className="bg-[#0b0e15] px-2 py-1 flex items-center gap-1 overflow-x-auto"
        role="tablist"
        aria-label="Procedural ASCII Scenarios"
      >
        {SCENARIO_LIST.map((sc) => {
          const active = scene === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectScene(sc.id)}
              className={`shrink-0 px-2 py-0.5 font-mono text-[10.5px] font-medium border inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? "bg-[#161d2b] text-white border-[#334158]"
                  : "bg-transparent text-[#7b889c] border-transparent hover:bg-[#121824] hover:text-[#e2e8f0]"
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: sc.dotColor }}
              />
              {sc.label}
            </button>
          );
        })}
      </div>

      {/* Band 3: Procedural ASCII Viewport + Compact Telemetry Bar */}
      <section className="bg-[#07090d]">
        <AsciiViewport
          canvasRef={canvasRef}
          hint={cfg.hint}
          showHint={showHint}
          timeStr={hud.time}
        />

        <div className="bg-[#0d1118] border-t border-[#1a2130] px-2.5 py-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] sm:text-[10.5px]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold text-[#e2e8f0]">{cfg.file}</span>
            <span className="text-[#38bdf8] font-semibold">{hud.modeLabel}</span>
            <span className="text-[#7b889c]">
              {cfg.partLabel} <strong className="text-[#dbe4f0] font-medium">{hud.partCount}</strong>
            </span>
            <span className="text-[#7b889c]">
              {cfg.metricLabel} <strong className="text-[#dbe4f0] font-medium">{hud.metricStr}</strong>
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[#34d399]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPaused ? "bg-[#f59e0b]" : "bg-[#34d399] animate-pulse"
              }`}
            />
            <span>{isPaused ? "paused" : `${hud.fps}/${fpsCap} fps`}</span>
          </div>
        </div>
      </section>

      {/* Band 4: Dedicated Scene Mode & Interaction Strip (single compact row on desktop) */}
      <section className="bg-[#101520] px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Scenario sub-modes">
          {cfg.modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMode(m.id)}
              className={`font-mono text-[10.5px] font-medium px-1.5 py-0.5 border transition-colors ${
                mode === m.id
                  ? "bg-[#38bdf8]/15 border-[#38bdf8]/55 text-[#7dd3fc]"
                  : "bg-[#151b27] border-[#293245] text-[#9aa8bc] hover:bg-[#1c2434] hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto sm:ml-auto">
          <label className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#8b98ad]">
            <span>{cfg.sliderLabel}</span>
            <input
              type="range"
              min="0"
              max="2.5"
              step="0.05"
              value={intensity}
              onChange={(e) => handleIntensity(parseFloat(e.target.value))}
              className="studio-slider w-14 sm:w-16"
              aria-label={cfg.sliderLabel}
            />
            <span className="text-[#e2e8f0] w-6 text-right">{intensity.toFixed(1)}</span>
          </label>

          <button
            type="button"
            onClick={() => actionFnRef.current()}
            className="shrink-0 font-mono text-[10.5px] font-semibold px-2 py-0.5 border border-[#f59e0b]/55 bg-[#f59e0b]/18 text-[#fcd34d] hover:bg-[#f59e0b]/28 transition-colors"
          >
            {cfg.actionLabel}
          </button>
        </div>
      </section>

      {/* Collapsible Live Procedural Code Pane */}
      {codeVisible && (
        <section className="bg-[#080a0f] overflow-hidden">
          <div className="bg-[#0d1118] border-b border-[#1a2130] px-3 py-1.5 flex items-center justify-between font-mono text-[11px] text-[#7b889c]">
            <div>
              <strong className="text-[#e2e8f0]">{cfg.file}</strong> — shader parameters
            </div>
            <div className="text-[#34d399]">● {fpsCap} fps · {tierCfg.label}</div>
          </div>

          <div className="p-3 overflow-x-auto max-h-[168px] overflow-y-auto font-mono text-[11px] leading-[1.58] text-[#9aa8bc]">
            {scene === "space" && (
              <pre className="m-0 whitespace-pre">
                <span className="ln">1</span>
                <span className="cm"># space.py — domain-warped nebula, ringed gas giant &amp; spectral filters</span>
                {"\n"}
                <span className="ln">2</span>
                <span className="kw">def</span> <span className="fn">render_cosmos</span>(x, y, t, drift=<span className="live-val">{intensity.toFixed(2)}</span>):
                {"\n"}
                <span className="ln">3</span>    w <span className="op">=</span> [<span className="live-val">{hud.w0}</span>, <span className="live-val">{hud.w1}</span>, <span className="live-val">{hud.w2}</span>]  <span className="cm"># [optical, infrared, xray]</span>
                {"\n"}
                <span className="ln">4</span>    neb <span className="op">=</span> <span className="fn">fbm_warp</span>(x <span className="op">*</span> <span className="num">0.7</span>, y <span className="op">*</span> <span className="num">0.7</span>, t <span className="op">*</span> drift)
                {"\n"}
                <span className="ln">5</span>    ring <span className="op">=</span> <span className="fn">saturn_sdf</span>(x, y, tilt=<span className="num">0.36</span>, parallax=<span className="live-val">{hud.parallaxX}</span>)
                {"\n"}
                <span className="ln">6</span>    <span className="kw">return</span> <span className="fn">quantize_ascii</span>(<span className="fn">spectral_mix</span>(w, neb, ring), ramp=<span className="str">&quot; .,:;+*xX#%@&quot;</span>)
              </pre>
            )}
            {scene === "trekking" && (
              <pre className="m-0 whitespace-pre">
                <span className="ln">1</span>
                <span className="cm"># trekking.py — alpine ridge SDF, expedition tent &amp; flickering campfire</span>
                {"\n"}
                <span className="ln">2</span>
                <span className="kw">def</span> <span className="fn">render_alpine</span>(x, y, t, wind=<span className="live-val">{intensity.toFixed(2)}</span>):
                {"\n"}
                <span className="ln">3</span>    season <span className="op">=</span> [<span className="live-val">{hud.w0}</span>, <span className="live-val">{hud.w1}</span>, <span className="live-val">{hud.w2}</span>]  <span className="cm"># [summer, autumn, winter]</span>
                {"\n"}
                <span className="ln">4</span>    peaks <span className="op">=</span> <span className="fn">ridge_noise</span>(x, snow_line=<span className="live-val">{lerp(24, 50, Number(hud.w2)).toFixed(1)}</span>)
                {"\n"}
                <span className="ln">5</span>    glow <span className="op">=</span> <span className="fn">campfire_radial</span>(x, y, stoke=<span className="live-val">{hud.fireBoost}</span>, temp=<span className="live-val">{hud.metricStr}</span>)
                {"\n"}
                <span className="ln">6</span>    <span className="kw">return</span> <span className="fn">quantize_ascii</span>(peaks <span className="op">+</span> glow, particles=<span className="live-val">{hud.partCount}</span>)
              </pre>
            )}
            {scene === "forest" && (
              <pre className="m-0 whitespace-pre">
                <span className="ln">1</span>
                <span className="cm"># forest.py — multi-plane woodland trunks &amp; volumetric god rays</span>
                {"\n"}
                <span className="ln">2</span>
                <span className="kw">def</span> <span className="fn">render_woodland</span>(x, y, t, wind=<span className="live-val">{intensity.toFixed(2)}</span>):
                {"\n"}
                <span className="ln">3</span>    season <span className="op">=</span> [<span className="live-val">{hud.w0}</span>, <span className="live-val">{hud.w1}</span>, <span className="live-val">{hud.w2}</span>]  <span className="cm"># [summer, autumn, winter]</span>
                {"\n"}
                <span className="ln">4</span>    rays <span className="op">=</span> <span className="fn">god_rays</span>(x, y, angle=<span className="live-val">{hud.metricStr}</span>, mist=<span className="num">0.48</span>)
                {"\n"}
                <span className="ln">5</span>    creek <span className="op">=</span> <span className="fn">water_ripple</span>(x, y, t, gust=<span className="live-val">{hud.gustBoost}</span>)
                {"\n"}
                <span className="ln">6</span>    <span className="kw">return</span> <span className="fn">quantize_ascii</span>(<span className="fn">trunks</span>(x, y) <span className="op">+</span> rays <span className="op">+</span> creek)
              </pre>
            )}
            {scene === "home" && (
              <pre className="m-0 whitespace-pre">
                <span className="ln">1</span>
                <span className="cm"># home.py — procedural architectural interiors &amp; dynamic room lighting</span>
                {"\n"}
                <span className="ln">2</span>
                <span className="kw">def</span> <span className="fn">render_interior</span>(x, y, t, ambiance=<span className="live-val">{intensity.toFixed(2)}</span>):
                {"\n"}
                <span className="ln">3</span>    room <span className="op">=</span> <span className="str">&quot;<span className="live-val">{rNames[hud.homeRoomIdx]}</span>&quot;</span>  <span className="cm"># lighting: <span className="live-val">{lNames[hud.homeLighting]}</span></span>
                {"\n"}
                <span className="ln">4</span>    lux <span className="op">=</span> <span className="fn">radial_lamps</span>(x, y, room, target=<span className="live-val">{hud.metricStr}</span>)
                {"\n"}
                <span className="ln">5</span>    fx <span className="op">=</span> <span className="fn">window_weather</span>(t, ambiance) <span className="op">+</span> <span className="fn">steam_or_fire</span>(t)
                {"\n"}
                <span className="ln">6</span>    <span className="kw">return</span> <span className="fn">quantize_ascii</span>(<span className="fn">architecture</span>(room) <span className="op">*</span> lux <span className="op">+</span> fx)
              </pre>
            )}
            {scene === "lakeside" && (
              <pre className="m-0 whitespace-pre">
                <span className="ln">1</span>
                <span className="cm"># lakeside.py — overhanging tree, dappled meadow &amp; damped pendulum swing</span>
                {"\n"}
                <span className="ln">2</span>
                <span className="kw">def</span> <span className="fn">render_lakeside</span>(x, y, t, wind=<span className="live-val">{intensity.toFixed(2)}</span>):
                {"\n"}
                <span className="ln">3</span>    season <span className="op">=</span> [<span className="live-val">{hud.w0}</span>, <span className="live-val">{hud.w1}</span>, <span className="live-val">{hud.w2}</span>]  <span className="cm"># [summer, autumn, winter]</span>
                {"\n"}
                <span className="ln">4</span>    theta <span className="op">=</span> <span className="fn">pendulum_step</span>(omega=<span className="live-val">{hud.swingOmega}</span>, deg=<span className="live-val">{hud.metricStr}</span>)
                {"\n"}
                <span className="ln">5</span>    lake <span className="op">=</span> <span className="fn">water_sparkles</span>(x, y, t) <span className="op">+</span> <span className="fn">dappled_meadow</span>(x, y, t)
                {"\n"}
                <span className="ln">6</span>    <span className="kw">return</span> <span className="fn">quantize_ascii</span>(lake <span className="op">+</span> <span className="fn">hero_tree</span>(season) <span className="op">+</span> <span className="fn">swing</span>(theta))
              </pre>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
