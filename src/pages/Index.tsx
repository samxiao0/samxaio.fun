import { Suspense, lazy, useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Brain,
  Check,
  Clock,
  Code2,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Server,
  Terminal,
  Zap,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Nav from "@/components/Nav";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { useUiStyle } from "@/components/UiStyleProvider";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import type { ProjectItem } from "@/data/projects";

const LazyAsciiStudio = lazy(() =>
  import("@/components/AsciiLakesideCanvas").then((mod) => ({
    default: mod.AsciiLakesideCanvas,
  })),
);

const FOCUS_ICONS = [Brain, Code2, Server];
const CONFETTI_COLORS = [
  "bg-term-green",
  "bg-term-amber",
  "bg-term-cyan",
  "bg-term-rose",
  "bg-primary",
];

function formatISTTime(): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return "IST";
  }
}

interface ConfettiBurst {
  id: number;
  tx: string;
  ty: string;
  rot: string;
  color: string;
}

const Index = () => {
  const navigate = useNavigate();
  const { uiStyle } = useUiStyle();
  const isMinimal = uiStyle === "minimal";
  const isBrutal = uiStyle === "neobrutalist";
  const isAscii = uiStyle === "ascii";

  const { content } = usePortfolioData();
  const { profile, projects } = content;
  const featuredProjects = projects.filter((project) => project.featured);

  const [vibeIndex, setVibeIndex] = useState(0);
  const [bursts, setBursts] = useState<ConfettiBurst[]>([]);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Interactive Mini Terminal State (used in ASCII UI)
  const [cmdInput, setCmdInput] = useState("");
  const [cmdLog, setCmdLog] = useState<string[]>([
    "type 'help' or click a command below.",
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => setIstTime(formatISTTime()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const vibes = profile.vibeModes.length ? profile.vibeModes : ["⚡ SHIPPING AI APPS"];
  const currentVibe = vibes[vibeIndex % vibes.length];

  const triggerVibe = () => {
    setVibeIndex((prev) => (prev + 1) % vibes.length);
    const seed = Date.now();
    const pieces: ConfettiBurst[] = Array.from({ length: 12 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 12 + (Math.random() - 0.5) * 0.4;
      const dist = 48 + Math.random() * 54;
      return {
        id: seed + idx,
        tx: `${Math.round(Math.cos(angle) * dist)}px`,
        ty: `${Math.round(Math.sin(angle) * dist - 20)}px`,
        rot: `${Math.round((Math.random() - 0.5) * 320)}deg`,
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      };
    });
    setBursts(pieces);
    window.setTimeout(() => {
      setBursts((curr) => curr.filter((piece) => piece.id < seed));
    }, 800);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setCmdLog([]);
      setCmdInput("");
      return;
    }

    let output: string[] = [];
    if (cmd === "help") {
      output = ["commands: whoami | ls projects | about | resume | email | clear"];
    } else if (cmd === "whoami") {
      output = [`${profile.fullName} (${profile.handle}) — ${profile.roleTitle}`];
    } else if (cmd === "ls" || cmd === "ls projects" || cmd === "projects") {
      output = projects.map((p) => `  [${p.status || "LIVE"}] ${p.title}`);
    } else if (cmd === "about") {
      navigate("/about");
      return;
    } else if (cmd === "resume") {
      navigate("/resume");
      return;
    } else if (cmd === "email") {
      handleCopyEmail();
      output = [`copied ${profile.email} to clipboard.`];
    } else {
      output = [`zsh: command not found: ${cmd}. try 'help'`];
    }

    setCmdLog((prev) => [...prev.slice(-4), `$ ${cmd}`, ...output]);
    setCmdInput("");
  };

  const nameParts = profile.fullName.trim().split(" ");
  const lastName = nameParts.length > 1 ? nameParts.pop() : "";
  const firstNames = nameParts.join(" ");

  const renderConfetti = () =>
    bursts.map((piece) => (
      <span
        key={piece.id}
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-2.5 border border-border nb-confetti-piece ${piece.color}`}
        style={
          {
            "--tx": piece.tx,
            "--ty": piece.ty,
            "--rot": piece.rot,
          } as CSSProperties
        }
      />
    ));

  return (
    <div className="min-h-screen">
      <Nav />

      <main
        id="main-content"
        className={`max-w-6xl mx-auto px-3.5 sm:px-6 pb-16 sm:pb-24 overflow-x-hidden ${
          isAscii ? "pt-[72px] sm:pt-20" : "pt-[76px] sm:pt-28"
        }`}
      >
        {/* =====================================================
            HERO VARIANT 1: MINIMAL (Default Clean Modern Hero)
           ===================================================== */}
        {isMinimal && (
          <section className="max-w-3xl mx-auto text-center pb-8 sm:pb-14 animate-fade-in">
            <div className="mb-4 sm:mb-5">
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-full mx-auto object-cover border-2 border-border shadow-md"
              />
            </div>

            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 mb-3 sm:mb-4 rounded-full bg-muted/70 border border-border text-[11px] sm:text-xs font-medium text-muted-foreground">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary" />
              {profile.heroBadge}
            </div>

            <h1 className="text-2xl sm:text-5xl font-bold tracking-tight text-foreground mb-1.5 sm:mb-2">
              {profile.fullName}
            </h1>
            <p className="text-xs sm:text-base font-medium text-primary mb-3.5 sm:mb-5">
              {profile.roleTitle}
            </p>

            <p className="text-xs sm:text-base leading-relaxed text-muted-foreground max-w-2xl mx-auto mb-5 sm:mb-7">
              {profile.heroBio}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-5">
              <Button asChild size="lg">
                <Link to="/projects">
                  View Projects
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/about">About Me</Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to="/resume">
                  <FileText className="w-4 h-4" />
                  Resume
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-card text-foreground border border-border text-xs font-medium hover:border-primary/60 hover:text-primary transition-colors"
                aria-label="Copy email address"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-primary" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Email
                  </>
                )}
              </button>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md bg-card text-muted-foreground border border-border hover:text-foreground hover:border-primary/50 transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md bg-card text-muted-foreground border border-border hover:text-foreground hover:border-primary/50 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <div className="relative">
                <button
                  type="button"
                  onClick={triggerVibe}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-muted/70 text-foreground border border-border text-xs font-medium hover:border-primary/50 transition-colors"
                >
                  <Zap className="w-3.5 h-3.5 text-primary" />
                  {currentVibe}
                </button>
                {renderConfetti()}
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            HERO VARIANT 2: NEO-BRUTALIST V2
           ===================================================== */}
        {isBrutal && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center pb-6 sm:pb-10 animate-fade-in">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 order-1">
              <div className="inline-block px-2.5 sm:px-3 py-1 bg-term-amber text-black border-2 border-border shadow-brutal-pop-sm font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                {profile.heroBadge}
              </div>

              <div>
                <h1 className="text-2xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-foreground leading-[1.06] mb-2 sm:mb-3 break-words">
                  {firstNames}{" "}
                  {lastName && (
                    <span className="inline-block bg-primary text-primary-foreground px-2 sm:px-2.5 py-0.5 border-2 border-border shadow-brutal-sm">
                      {lastName}
                    </span>
                  )}
                </h1>
                <p className="font-mono text-xs sm:text-base font-bold uppercase tracking-wider text-muted-foreground">
                  {profile.roleTitle}
                </p>
              </div>

              <p className="text-xs sm:text-lg leading-relaxed text-foreground/90 max-w-xl border-l-4 border-term-cyan pl-3 sm:pl-4">
                {profile.heroBio}
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                <Button asChild size="lg">
                  <Link to="/projects">
                    View Projects
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/about">About Me</Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link to="/resume">
                    <FileText className="w-4 h-4" />
                    Resume
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-card text-foreground font-mono text-[11px] sm:text-xs font-bold uppercase term-btn hover:bg-term-amber hover:text-black"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedEmail ? "Copied!" : "Copy Email"}
                </button>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 sm:p-2.5 bg-card text-foreground term-btn hover:bg-term-green hover:text-black"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 sm:p-2.5 bg-card text-foreground term-btn hover:bg-term-cyan hover:text-black"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <div className="relative">
                  <button
                    type="button"
                    onClick={triggerVibe}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-term-rose text-black font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider term-btn"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    {currentVibe}
                  </button>
                  {renderConfetti()}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end order-2">
              <div className="w-full max-w-[196px] sm:max-w-xs lg:max-w-sm border-[3px] border-border bg-card shadow-brutal-lg p-2 sm:p-3">
                <div className="flex items-center justify-between px-2.5 py-1.5 mb-3 bg-term-amber text-black border-2 border-border font-mono text-xs font-bold uppercase">
                  <span>{profile.handle}</span>
                  <span>SAMXIAO.IN</span>
                </div>
                <div className="border-2 border-border overflow-hidden bg-muted aspect-square">
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-3 pt-2.5 border-t-2 border-border flex items-center justify-between font-mono text-[11px] font-bold uppercase text-muted-foreground">
                  <span>{profile.collegeShort}</span>
                  <span className="text-primary">{profile.leadershipShort}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            HERO VARIANT 3: CLEAN DARK ASCII TUI
           ===================================================== */}
        {isAscii && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-7 items-start pb-6 sm:pb-8 animate-fade-in">
            <div className="lg:col-span-6 lg:col-start-1 min-w-0 space-y-3 sm:space-y-4 order-1">
              <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-card border border-border font-mono text-[10px] sm:text-xs font-bold uppercase text-primary">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary inline-block" />
                {profile.heroBadge}
              </div>

              <div>
                <p className="font-mono text-[11px] sm:text-xs text-muted-foreground mb-1">
                  $ cat ./identity.txt
                </p>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-foreground leading-[1.06] mb-1.5 sm:mb-2 break-words">
                  {profile.fullName}
                </h1>
                <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-primary">
                  {profile.roleTitle}
                </p>
              </div>

              <p className="text-xs sm:text-base leading-relaxed text-muted-foreground max-w-xl border-l-2 border-primary pl-3 sm:pl-4">
                {profile.heroBio}
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                <Button asChild size="lg">
                  <Link to="/projects">
                    ./projects
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/about">./about</Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link to="/resume">
                    <FileText className="w-4 h-4" />
                    ./resume
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-card text-foreground font-mono text-[11px] sm:text-xs font-bold uppercase term-btn hover:text-primary"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-primary" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Email
                    </>
                  )}
                </button>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-card text-foreground term-btn hover:text-primary"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-card text-foreground term-btn hover:text-primary"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>

                <div className="relative">
                  <button
                    type="button"
                    onClick={triggerVibe}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-muted text-foreground font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider term-btn hover:text-primary"
                  >
                    <Zap className="w-3.5 h-3.5 text-term-amber" />
                    {currentVibe}
                  </button>
                  {renderConfetti()}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-1 min-w-0 order-3 lg:order-2 term-window overflow-hidden">
              <div className="px-3 py-1.5 border-b border-border bg-muted/80 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-primary">
                  <Terminal className="w-3.5 h-3.5" />
                  interactive shell
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {["whoami", "ls projects", "email", "help", "clear"].map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => runTerminalCommand(quick)}
                      className="px-2 py-0.5 bg-background border border-border text-[10px] font-bold text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                    >
                      {quick}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-3 font-mono text-xs space-y-1 bg-background/60">
                {cmdLog.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith("$") ? "text-primary font-bold" : "text-muted-foreground"
                    }
                  >
                    {line}
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runTerminalCommand(cmdInput);
                  }}
                  className="flex items-center gap-2 pt-1"
                >
                  <span className="text-primary font-bold shrink-0">samxiao:~$</span>
                  <input
                    type="text"
                    value={cmdInput}
                    onChange={(e) => setCmdInput(e.target.value)}
                    placeholder="type 'help' or click quick command..."
                    aria-label="Interactive terminal input"
                    className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/60 focus:outline-none text-xs"
                  />
                </form>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 min-w-0 order-2 lg:order-3">
              <Suspense
                fallback={
                  <div className="w-full aspect-[136/76] border border-border bg-card flex items-center justify-center font-mono text-xs text-primary">
                    $ initializing ascii_studio.py...
                  </div>
                }
              >
                <LazyAsciiStudio />
              </Suspense>
            </div>
          </section>
        )}

        {/* =====================================================
            SHARED V2 FEATURES (Bento Status, Ticker, Capabilities, Featured Projects, Contact CTA)
           ===================================================== */}
        <section
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pb-8 animate-fade-in"
          aria-label="Quick status"
        >
          <div className="p-3 sm:p-4 term-window">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              <span>{isAscii ? "SYS.TIME" : "Local Time"}</span>
              <Clock className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="text-base sm:text-lg font-bold text-foreground">{istTime} IST</div>
          </div>
          <div className="p-3 sm:p-4 term-window">
            <div className="text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              Projects
            </div>
            <div className="text-base sm:text-lg font-bold text-foreground">
              {String(projects.length).padStart(2, "0")} Shipped
            </div>
          </div>
          <div className="p-3 sm:p-4 term-window">
            <div className="text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              Focus
            </div>
            <div className="text-base sm:text-lg font-bold text-foreground">AI &amp; Web Apps</div>
          </div>
          <div
            className={`p-3 sm:p-4 ${
              isBrutal
                ? "border-2 border-border bg-term-amber text-black shadow-brutal-sm"
                : isAscii
                  ? "border border-primary/45 bg-primary/10"
                  : "rounded-lg border border-primary/35 bg-primary/10"
            }`}
          >
            <div
              className={`text-[10px] sm:text-[11px] font-bold uppercase mb-1 ${
                isBrutal ? "text-black/80" : "text-primary"
              }`}
            >
              Status
            </div>
            <div
              className={`text-base sm:text-lg font-bold ${
                isBrutal ? "text-black" : "text-primary"
              }`}
            >
              Open for Roles
            </div>
          </div>
        </section>

        {/* Tech Ticker Strip (in Brutal and ASCII styles) */}
        {!isMinimal && (
          <div
            className={`my-4 bg-card overflow-hidden py-2.5 hover-pause ${
              isBrutal ? "border-y-[3px] border-border" : "border-y border-border"
            }`}
          >
            <div className="flex w-max animate-marquee font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {[...profile.tickerItems, ...profile.tickerItems].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="mx-5 flex items-center gap-4 whitespace-nowrap"
                >
                  <span className="hover:text-primary transition-colors">{item}</span>
                  <span className="text-primary">*</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Core Focus Areas */}
        <section className="py-7 sm:py-12 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div>
              {isAscii ? (
                <p className="font-mono text-xs text-primary font-bold mb-1">
                  +---[ CAPABILITIES ]---+
                </p>
              ) : isBrutal ? (
                <span className="inline-block px-2.5 py-0.5 mb-2 font-mono text-xs font-bold uppercase bg-term-cyan text-black border-2 border-border shadow-brutal-sm">
                  Capabilities
                </span>
              ) : (
                <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                  Capabilities
                </p>
              )}
              <h2
                className={`text-xl sm:text-3xl font-bold tracking-tight text-foreground ${
                  isBrutal || isAscii ? "uppercase" : ""
                }`}
              >
                What I Build
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md">
              Blending AI workflows with responsive frontend engineering and reliable backends.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {profile.focusAreas.map(({ tag, headerBg, title, description, stack }, idx) => {
              const Icon = FOCUS_ICONS[idx % FOCUS_ICONS.length];
              return (
                <div
                  key={title}
                  className="group term-window-hover flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div
                      className={`px-3.5 py-2 sm:px-4 sm:py-2.5 border-b font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-between ${
                        isBrutal
                          ? `${headerBg} border-b-2 border-border`
                          : "bg-muted/60 text-primary border-border"
                      }`}
                    >
                      <span>{tag}</span>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="p-4 sm:p-5">
                      <h3 className="text-base sm:text-lg font-bold text-foreground mb-1.5 sm:mb-2">{title}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 flex flex-wrap gap-1.5">
                    {stack.map((item) => (
                      <span
                        key={item}
                        className={`px-2 py-0.5 text-[10px] font-semibold bg-muted text-foreground border border-border ${
                          isAscii
                            ? "font-mono uppercase"
                            : isBrutal
                              ? "font-mono font-bold uppercase"
                              : "rounded-md"
                        }`}
                      >
                        {isAscii ? `[${item}]` : item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Work Section */}
        <section
          className={`py-7 sm:py-10 animate-fade-in ${
            isBrutal ? "border-t-[3px] border-border" : "border-t border-border"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div>
              {isAscii ? (
                <p className="font-mono text-xs text-primary font-bold mb-1">
                  $ ls -la ./projects --featured
                </p>
              ) : isBrutal ? (
                <span className="inline-block px-2.5 py-0.5 mb-2 font-mono text-xs font-bold uppercase bg-term-green text-black border-2 border-border shadow-brutal-sm">
                  Selected Work
                </span>
              ) : (
                <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                  Selected Work
                </p>
              )}
              <h2
                className={`text-xl sm:text-3xl font-bold tracking-tight text-foreground ${
                  isBrutal || isAscii ? "uppercase" : ""
                }`}
              >
                Featured Projects
              </h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/projects">
                View All Projects
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                {...project}
                onSelect={(item) => setSelectedProject(item)}
              />
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="pt-4 sm:pt-8 animate-fade-in">
          <div
            className={`p-4 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 ${
              isBrutal
                ? "border-[3px] border-border bg-primary text-primary-foreground dark:bg-card dark:text-foreground dark:border-primary shadow-brutal-lg"
                : isAscii
                  ? "border border-primary/50 bg-card shadow-brutal"
                  : "rounded-xl border border-border bg-card shadow-md"
            }`}
          >
            <div>
              <span
                className={`inline-block px-2.5 py-0.5 mb-2 text-[11px] font-bold uppercase ${
                  isBrutal
                    ? "bg-term-amber text-black border-2 border-black font-mono"
                    : isAscii
                      ? "border border-primary/50 bg-primary/15 text-primary font-mono"
                      : "rounded-full bg-primary/12 text-primary"
                }`}
              >
                {isAscii ? "STATUS: AVAILABLE" : "Open to Opportunities"}
              </span>
              <h2
                className={`text-2xl sm:text-3xl font-bold tracking-tight mb-2 ${
                  isBrutal || isAscii ? "uppercase" : ""
                }`}
              >
                {profile.ctaHeadline}
              </h2>
              <p
                className={`text-xs sm:text-sm max-w-lg ${
                  isBrutal ? "font-semibold dark:text-muted-foreground" : "text-muted-foreground"
                }`}
              >
                {profile.ctaDescription}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button
                type="button"
                variant={isBrutal ? "secondary" : "default"}
                size="lg"
                onClick={handleCopyEmail}
              >
                {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedEmail ? "Copied!" : "Copy Email"}
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href={`mailto:${profile.email}`}>
                  <Mail className="w-4 h-4" />
                  Mail App
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};

export default Index;
