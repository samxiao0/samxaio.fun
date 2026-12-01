import { useEffect, useState, type CSSProperties } from "react";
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
import { AsciiLakesideCanvas } from "@/components/AsciiLakesideCanvas";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import type { ProjectItem } from "@/data/projects";

const FOCUS_ICONS = [Brain, Code2, Server];
const CONFETTI_COLORS = ["bg-term-green", "bg-term-amber", "bg-term-cyan", "bg-term-rose", "bg-primary"];

interface ConfettiBurst {
  id: number;
  tx: string;
  ty: string;
  rot: string;
  color: string;
}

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

const Index = () => {
  const navigate = useNavigate();
  const { content } = usePortfolioData();
  const { profile, projects } = content;
  const featuredProjects = projects.filter((project) => project.featured);

  const [vibeIndex, setVibeIndex] = useState(0);
  const [bursts, setBursts] = useState<ConfettiBurst[]>([]);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Interactive Mini Terminal State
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
      output = [
        "commands: whoami | ls projects | about | resume | email | clear",
      ];
    } else if (cmd === "whoami") {
      output = [
        `${profile.fullName} (${profile.handle}) — ${profile.roleTitle}`,
      ];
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

  return (
    <div className="min-h-screen">
      <Nav />

      <main
        id="main-content"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-20 sm:pb-24 overflow-x-hidden"
      >
        {/* Terminal Hero + Interactive Shell + Procedural ASCII Studio */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start pb-6 sm:pb-8 animate-fade-in">
          {/* Hero Identity (Row 1 Left on desktop, First on mobile) */}
          <div className="lg:col-span-6 lg:col-start-1 min-w-0 space-y-4 order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-card border border-border font-mono text-[11px] sm:text-xs font-bold uppercase text-primary">
              <span className="w-2 h-2 bg-primary inline-block" />
              {profile.heroBadge}
            </div>

            <div>
              <p className="font-mono text-xs text-muted-foreground mb-1">
                $ cat ./identity.txt
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-foreground leading-[1.05] mb-2 break-words">
                {profile.fullName}
              </h1>
              <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-primary">
                {profile.roleTitle}
              </p>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-xl border-l-2 border-primary pl-3.5 sm:pl-4">
              {profile.heroBio}
            </p>

            {/* Primary CTAs */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 pt-1">
              <Button asChild size="lg" className="col-span-2 sm:col-span-1">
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

            {/* Social Links + Copy Email + Vibe */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-card text-foreground font-mono text-xs font-bold uppercase term-btn hover:text-primary"
                aria-label="Copy email address"
                title={`Copy ${profile.email}`}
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
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-card text-foreground term-btn hover:text-primary"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <div className="relative">
                <button
                  type="button"
                  onClick={triggerVibe}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-muted text-foreground font-mono text-xs font-bold uppercase tracking-wider term-btn hover:text-primary"
                >
                  <Zap className="w-3.5 h-3.5 text-term-amber" />
                  {currentVibe}
                </button>
                {bursts.map((piece) => (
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
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Mini Terminal Shell (Tucked under Hero on desktop, Third on mobile) */}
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
                  placeholder="type command (e.g. help, ls projects, whoami)..."
                  aria-label="Interactive terminal input"
                  className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/60 focus:outline-none text-xs"
                />
              </form>
            </div>
          </div>

          {/* Right Column: Unified Procedural ASCII Studio (Spans both hero rows flush at top on desktop, Second on mobile) */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 min-w-0 order-2 lg:order-3">
            <AsciiLakesideCanvas />
          </div>
        </section>

        {/* Live Telemetry Bento Strip */}
        <section
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pb-8 animate-fade-in"
          aria-label="Quick status"
        >
          <div className="p-3 sm:p-4 term-window">
            <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              <span>SYS.TIME</span>
              <Clock className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="text-base sm:text-lg font-bold text-foreground">{istTime} IST</div>
          </div>
          <div className="p-3 sm:p-4 term-window">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              PROJECTS
            </div>
            <div className="text-base sm:text-lg font-bold text-foreground">
              {String(projects.length).padStart(2, "0")} Shipped
            </div>
          </div>
          <div className="p-3 sm:p-4 term-window">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              FOCUS
            </div>
            <div className="text-base sm:text-lg font-bold text-foreground">AI &amp; Web Apps</div>
          </div>
          <div className="p-3 sm:p-4 border border-primary/45 bg-primary/10">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase text-primary mb-1">
              STATUS
            </div>
            <div className="text-base sm:text-lg font-bold text-primary">Open for Roles</div>
          </div>
        </section>

        {/* Tech Ticker Strip */}
        <div className="my-4 border-y border-border bg-card overflow-hidden py-2.5 hover-pause">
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

        {/* Core Focus Areas */}
        <section className="py-12 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs text-primary font-bold mb-1">
                +---[ CAPABILITIES ]---+
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground">
                What I Build
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md">
              Blending AI workflows with responsive frontend engineering and reliable backends.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {profile.focusAreas.map(({ tag, title, description, stack }, idx) => {
              const Icon = FOCUS_ICONS[idx % FOCUS_ICONS.length];
              return (
                <div
                  key={title}
                  className="group term-window-hover flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="px-4 py-2 border-b border-border bg-muted/70 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-between text-primary">
                      <span>{tag}</span>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex flex-wrap gap-1.5">
                    {stack.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-muted text-foreground border border-border"
                      >
                        [{item}]
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Work Section */}
        <section className="py-10 border-t border-border animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs text-primary font-bold mb-1">
                $ ls -la ./projects --featured
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground">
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
        <section className="pt-8 animate-fade-in">
          <div className="border border-primary/50 bg-card shadow-brutal p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="inline-block px-2 py-0.5 mb-2 border border-primary/50 bg-primary/15 text-primary font-mono text-[11px] font-bold uppercase">
                STATUS: AVAILABLE
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-2">
                {profile.ctaHeadline}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-lg">
                {profile.ctaDescription}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button type="button" size="lg" onClick={handleCopyEmail}>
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
