import { createContext, useContext, useEffect, useRef, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, Compass, KeyRound, LockOpen, ShieldCheck, X } from "lucide-react";

const VAULT_UNLOCK_KEY = "samxiao_vault_unlocked";
const VAULT_PATH_KEY = "samxiao_vault_path";
const CIPHER_DIGEST =
  (import.meta.env.VITE_VAULT_HASH as string | undefined) ||
  "05edaff204fab146e5e1ead91438758fa91b52737e3cf3334c026bba09e5cd67";

async function verifyCipherCode(code: string): Promise<boolean> {
  const envPin = import.meta.env.VITE_VAULT_PIN as string | undefined;
  if (envPin) {
    return code === envPin.trim();
  }
  const encoded = new TextEncoder().encode(`samxiao-vault:${code}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex === CIPHER_DIGEST;
}

function generateSessionVaultPath(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `/gate-${token}`;
}

const CONFETTI_COLORS = ["bg-term-green", "bg-term-amber", "bg-term-cyan", "bg-term-rose", "bg-primary"];

interface ConfettiPiece {
  id: number;
  tx: string;
  ty: string;
  rot: string;
  color: string;
}

export type HuntStage = 0 | 1 | 2 | 3 | 4;

interface TreasureHuntContextValue {
  stage: HuntStage;
  vaultUnlocked: boolean;
  vaultRoute: string | null;
  registerFooterTap: () => void;
  registerNavTap: (e: React.MouseEvent) => void;
  registerMusicTap: () => void;
  advanceFromCommand: () => void;
  resetHunt: () => void;
}

const TreasureHuntContext = createContext<TreasureHuntContextValue>({
  stage: 0,
  vaultUnlocked: false,
  vaultRoute: null,
  registerFooterTap: () => undefined,
  registerNavTap: () => undefined,
  registerMusicTap: () => undefined,
  advanceFromCommand: () => undefined,
  resetHunt: () => undefined,
});

const CLUE_BY_STAGE: Record<Exclude<HuntStage, 0 | 4>, { title: string; hint: string }> = {
  1: {
    title: "SIGNAL 1/5 // FOOTER STAMP",
    hint: "Next: Tap the top-left SAMXIAO crown 3×.",
  },
  2: {
    title: "SIGNAL 2/5 // HEADER CROWN",
    hint: "Next: Tap the yellow music box (BGM) 2×.",
  },
  3: {
    title: "SIGNAL 3/5 // AUDIO CIPHER",
    hint: "Next: Open ⌘K search & type 'treasure'.",
  },
};

export function TreasureHuntProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [stage, setStage] = useState<HuntStage>(0);
  const [footerTaps, setFooterTaps] = useState(0);
  const [navTaps, setNavTaps] = useState(0);
  const [musicTaps, setMusicTaps] = useState(0);
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [armed, setArmed] = useState(false);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [vaultUnlocked, setVaultUnlocked] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem(VAULT_UNLOCK_KEY) === "true" &&
        Boolean(sessionStorage.getItem(VAULT_PATH_KEY))
      );
    } catch {
      return false;
    }
  });
  const [vaultRoute, setVaultRoute] = useState<string | null>(() => {
    try {
      if (sessionStorage.getItem(VAULT_UNLOCK_KEY) === "true") {
        return sessionStorage.getItem(VAULT_PATH_KEY);
      }
      return null;
    } catch {
      return null;
    }
  });

  const timeoutRef = useRef<number | null>(null);

  const resetHunt = () => {
    setStage(0);
    setFooterTaps(0);
    setNavTaps(0);
    setMusicTaps(0);
    setDigits([0, 0, 0, 0]);
    setArmed(false);
    setWrongAttempt(false);
  };

  const scheduleReset = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      resetHunt();
    }, 35000);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const registerFooterTap = () => {
    scheduleReset();
    setFooterTaps((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        setStage(1);
        setNavTaps(0);
        setMusicTaps(0);
        return 0;
      }
      return next;
    });
  };

  const registerNavTap = (e: React.MouseEvent) => {
    if (stage !== 1) return;
    e.preventDefault();
    scheduleReset();
    setNavTaps((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        setStage(2);
        setMusicTaps(0);
        return 0;
      }
      return next;
    });
  };

  const registerMusicTap = () => {
    if (stage !== 2) return;
    scheduleReset();
    setMusicTaps((prev) => {
      const next = prev + 1;
      if (next >= 2) {
        setStage(3);
        return 0;
      }
      return next;
    });
  };

  const advanceFromCommand = () => {
    if (stage !== 3) return;
    scheduleReset();
    setDigits([0, 0, 0, 0]);
    setArmed(false);
    setStage(4);
  };

  const nudgeDigit = (index: number, delta: 1 | -1) => {
    scheduleReset();
    setDigits((prev) =>
      prev.map((d, idx) => (idx === index ? (d + delta + 10) % 10 : d)),
    );
  };

  const handleDigitInput = (index: number, raw: string) => {
    scheduleReset();
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) return;
    const digit = Number(cleaned[cleaned.length - 1]);
    setDigits((prev) => prev.map((d, idx) => (idx === index ? digit : d)));
  };

  const fireCelebration = () => {
    const seed = Date.now();
    const pieces: ConfettiPiece[] = Array.from({ length: 18 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 18 + (Math.random() - 0.5) * 0.3;
      const dist = 60 + Math.random() * 80;
      return {
        id: seed + idx,
        tx: `${Math.round(Math.cos(angle) * dist)}px`,
        ty: `${Math.round(Math.sin(angle) * dist - 25)}px`,
        rot: `${Math.round((Math.random() - 0.5) * 360)}deg`,
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      };
    });
    setConfetti(pieces);
    window.setTimeout(() => setConfetti([]), 900);
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!armed) {
      setWrongAttempt(true);
      window.setTimeout(() => setWrongAttempt(false), 900);
      return;
    }

    const code = digits.join("");
    const matchesCode = await verifyCipherCode(code);
    if (matchesCode) {
      const nextRoute = vaultRoute || generateSessionVaultPath();
      try {
        sessionStorage.setItem(VAULT_UNLOCK_KEY, "true");
        sessionStorage.setItem(VAULT_PATH_KEY, nextRoute);
      } catch {
        // ignore storage errors
      }
      setVaultRoute(nextRoute);
      setVaultUnlocked(true);
      fireCelebration();
      window.setTimeout(() => {
        resetHunt();
        navigate(nextRoute);
      }, 450);
    } else {
      setWrongAttempt(true);
      window.setTimeout(() => setWrongAttempt(false), 900);
    }
  };

  const activeClue = stage === 1 || stage === 2 || stage === 3 ? CLUE_BY_STAGE[stage] : null;

  return (
    <TreasureHuntContext.Provider
      value={{
        stage,
        vaultUnlocked,
        vaultRoute,
        registerFooterTap,
        registerNavTap,
        registerMusicTap,
        advanceFromCommand,
        resetHunt,
      }}
    >
      {children}

      {/* Stages 1-3: Stealth clue radar (mobile-safe positioning above bottom docks) */}
      {activeClue && (
        <div className="fixed bottom-16 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto sm:w-72 z-50 border border-primary bg-card shadow-brutal p-3.5 animate-pop-in no-print">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-primary">
              <Compass className="w-3.5 h-3.5" />
              {activeClue.title}
            </span>
            <button
              type="button"
              onClick={resetHunt}
              className="p-0.5 border border-border hover:border-primary"
              aria-label="Abort hunt"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* 5-step progress blocks */}
          <div className="grid grid-cols-5 gap-1 mb-2.5">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={`h-2 border border-border ${
                  step <= stage ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>

          <p className="font-mono text-xs font-bold bg-muted text-foreground px-2.5 py-1.5 border border-border">
            {activeClue.hint}
          </p>
        </div>
      )}

      {/* Stage 4: Interactive Terminal 4-Dial Safe + Arm Switch */}
      {stage === 4 && (
        <div className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4 no-print">
          <div className="relative w-full max-w-sm border border-primary bg-card shadow-brutal-lg p-6 animate-pop-in">
            {confetti.map((piece) => (
              <span
                key={piece.id}
                aria-hidden="true"
                className={`pointer-events-none absolute left-1/2 top-1/2 w-3 h-3 border border-border nb-confetti-piece ${piece.color}`}
                style={
                  {
                    "--tx": piece.tx,
                    "--ty": piece.ty,
                    "--rot": piece.rot,
                  } as CSSProperties
                }
              />
            ))}

            <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase bg-primary text-primary-foreground px-2.5 py-1">
                <KeyRound className="w-3.5 h-3.5" />
                Vault Lock (4/5 → 5/5)
              </span>
              <button
                type="button"
                onClick={resetHunt}
                className="p-1 border border-border bg-background hover:border-primary"
                aria-label="Close vault lock"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <p className="font-mono text-xs uppercase text-muted-foreground">
                $ dial 4-digit cipher &amp; arm latch:
              </p>

              {/* 4 Tumbler Dials */}
              <div className="grid grid-cols-4 gap-2.5">
                {digits.map((digit, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center border border-border bg-background"
                  >
                    <button
                      type="button"
                      onClick={() => nudgeDigit(idx, 1)}
                      className="w-full py-1 flex justify-center border-b border-border hover:bg-primary hover:text-primary-foreground transition-colors"
                      aria-label={`Increase digit ${idx + 1}`}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={digit}
                      onChange={(e) => handleDigitInput(idx, e.target.value)}
                      className="w-full py-2 text-center font-mono text-xl font-bold bg-transparent text-primary focus:outline-none"
                      aria-label={`Cipher digit ${idx + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => nudgeDigit(idx, -1)}
                      className="w-full py-1 flex justify-center border-t border-border hover:bg-primary hover:text-primary-foreground transition-colors"
                      aria-label={`Decrease digit ${idx + 1}`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Arm Latch Switch */}
              <button
                type="button"
                onClick={() => {
                  scheduleReset();
                  setArmed((v) => !v);
                }}
                className={`w-full py-2.5 px-3 border font-mono text-xs font-bold uppercase flex items-center justify-between transition-colors ${
                  armed
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-muted text-foreground"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  {armed ? "Latch Armed" : "Arm Security Latch"}
                </span>
                <span className="px-2 py-0.5 bg-background border border-border text-[10px]">
                  {armed ? "ON" : "OFF"}
                </span>
              </button>

              {wrongAttempt && (
                <p className="font-mono text-xs font-bold uppercase text-destructive text-center">
                  ERR: Invalid cipher or latch OFF
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-primary text-primary-foreground font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 term-btn"
              >
                <LockOpen className="w-4 h-4" />
                Open Owner Vault
              </button>
            </form>
          </div>
        </div>
      )}
    </TreasureHuntContext.Provider>
  );
}

export function useTreasureHunt() {
  return useContext(TreasureHuntContext);
}
