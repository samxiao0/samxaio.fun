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
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import type { ProjectItem } from "@/data/projects";

const FOCUS_ICONS = [Brain, Code2, Server];
const CONFETTI_COLORS = ["bg-nb-yellow", "bg-nb-cyan", "bg-nb-lime", "bg-nb-pink", "bg-primary"];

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
  const { content } = usePortfolioData();
  const { profile, projects } = content;
  const featuredProjects = projects.filter((project) => project.featured);

  const [vibeIndex, setVibeIndex] = useState(0);
  const [bursts, setBursts] = useState<ConfettiBurst[]>([]);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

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

  const nameParts = profile.fullName.trim().split(" ");
  const lastName = nameParts.length > 1 ? nameParts.pop() : "";
  const firstNames = nameParts.join(" ");

  return (
    <div className="min-h-screen">
      <Nav />

      <main id="main-content" className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-20 sm:pb-24 overflow-x-hidden">
        {/* Neo-Brutalist Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pb-8 sm:pb-10 animate-fade-in">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 order-2 lg:order-1">
            <div className="inline-block px-3 py-1 bg-nb-yellow text-black border-2 border-foreground shadow-brutal-pop-sm font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider">
              {profile.heroBadge}
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-foreground leading-[1.02] mb-3 break-words">
                {firstNames}{" "}
                {lastName && (
                  <span className="inline-block bg-primary text-primary-foreground px-2 sm:px-2.5 py-0.5 border-2 border-foreground shadow-brutal-sm">
                    {lastName}
                  </span>
                )}
              </h1>
              <p className="font-mono text-xs sm:text-base font-bold uppercase tracking-wider text-muted-foreground">
                {profile.roleTitle}
              </p>
            </div>

            <p className="text-sm sm:text-lg leading-relaxed text-foreground/90 max-w-xl border-l-4 border-nb-cyan pl-3.5 sm:pl-4">
              {profile.heroBio}
            </p>

            {/* Primary CTAs */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <Button asChild size="lg" className="col-span-2 sm:col-span-1">
                <Link to="/projects">
                  Explore Projects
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

            {/* Social Links + Copy Email + Fun Vibe Button */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Links:
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-card text-foreground font-mono text-xs font-bold uppercase nb-interactive hover:bg-nb-yellow hover:text-black"
                aria-label="Copy email address"
                title={`Copy ${profile.email}`}
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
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
                className="p-2.5 bg-card text-foreground nb-interactive hover:bg-nb-lime hover:text-black"
                aria-label="GitHub"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-card text-foreground nb-interactive hover:bg-nb-cyan hover:text-black"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <div className="relative">
                <button
                  type="button"
                  onClick={triggerVibe}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-nb-pink text-black font-mono text-xs font-bold uppercase tracking-wider nb-interactive"
                >
                  <Zap className="w-3.5 h-3.5" />
                  {currentVibe}
                </button>
                {bursts.map((piece) => (
                  <span
                    key={piece.id}
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-2.5 border border-black nb-confetti-piece ${piece.color}`}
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

          {/* Framed Portrait Block */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end order-1 lg:order-2">
            <div className="w-full max-w-[260px] sm:max-w-xs lg:max-w-sm border-[3px] border-foreground bg-card shadow-brutal-lg p-3">
              <div className="flex items-center justify-between px-2.5 py-1.5 mb-3 bg-nb-yellow text-black border-2 border-foreground font-mono text-xs font-bold uppercase">
                <span>{profile.handle}</span>
                <span>SAMXIAO.IN</span>
              </div>
              <div className="border-2 border-foreground overflow-hidden bg-muted aspect-square">
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.fullName} (SAMXIAO)`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] font-bold uppercase">
                <div className="p-2 border-2 border-foreground bg-muted text-foreground text-center">
                  {profile.collegeShort}
                </div>
                <div className="p-2 border-2 border-foreground bg-nb-lime text-black text-center">
                  {profile.leadershipShort}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Bento Stats Strip */}
        <section
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pb-8 sm:pb-10 animate-fade-in"
          aria-label="Quick status"
        >
          <div className="p-3 sm:p-4 border-2 border-foreground bg-card shadow-brutal-sm">
            <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              <span>Local Time</span>
              <Clock className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="font-display text-base sm:text-xl font-bold text-foreground">
              {istTime} IST
            </div>
          </div>
          <div className="p-3 sm:p-4 border-2 border-foreground bg-card shadow-brutal-sm">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              Shipped Projects
            </div>
            <div className="font-display text-base sm:text-xl font-bold text-foreground">
              {String(projects.length).padStart(2, "0")} Built
            </div>
          </div>
          <div className="p-3 sm:p-4 border-2 border-foreground bg-card shadow-brutal-sm">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase text-muted-foreground mb-1">
              Focus
            </div>
            <div className="font-display text-base sm:text-xl font-bold text-foreground">
              AI &amp; Web Apps
            </div>
          </div>
          <div className="p-3 sm:p-4 border-2 border-foreground bg-nb-lime text-black shadow-brutal-sm">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold uppercase mb-1">
              Availability
            </div>
            <div className="font-display text-base sm:text-xl font-bold">
              Open for Roles
            </div>
          </div>
        </section>

        {/* Marquee Ticker Strip */}
        <div className="my-4 border-y-[3px] border-foreground bg-nb-yellow text-black overflow-hidden py-2.5 shadow-brutal-pop-sm hover-pause">
          <div className="flex w-max animate-marquee font-mono text-xs font-bold uppercase tracking-widest">
            {[...profile.tickerItems, ...profile.tickerItems].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="mx-5 flex items-center gap-4 whitespace-nowrap"
              >
                <span className="hover:underline underline-offset-4">{item}</span>
                <span className="inline-block w-2 h-2 bg-black" />
              </span>
            ))}
          </div>
        </div>

        {/* Core Focus Areas */}
        <section className="py-14 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-2.5 py-0.5 mb-2 font-mono text-xs font-bold uppercase bg-nb-cyan text-black border-2 border-foreground shadow-brutal-sm">
                Capabilities
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-foreground">
                What I Build
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Blending AI workflows with responsive frontend engineering and reliable backends.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {profile.focusAreas.map(({ tag, headerBg, title, description, stack }, idx) => {
              const Icon = FOCUS_ICONS[idx % FOCUS_ICONS.length];
              return (
                <div
                  key={title}
                  className="group nb-card-hover flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div
                      className={`px-4 py-2.5 border-b-2 border-foreground font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-between ${headerBg}`}
                    >
                      <span>{tag}</span>
                      <Icon className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110" />
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex flex-wrap gap-1.5">
                    {stack.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 font-mono text-[11px] font-bold uppercase bg-muted text-foreground border border-foreground"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Work Section */}
        <section className="py-12 border-t-[3px] border-foreground animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-2.5 py-0.5 mb-2 font-mono text-xs font-bold uppercase bg-nb-lime text-black border-2 border-foreground shadow-brutal-sm">
                Selected Work
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-foreground">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
          <div className="border-[3px] border-foreground bg-primary text-primary-foreground shadow-brutal-lg p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="inline-block px-2.5 py-0.5 mb-3 bg-nb-yellow text-black border-2 border-black font-mono text-xs font-bold uppercase">
                Open to Opportunities
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight mb-2">
                {profile.ctaHeadline}
              </h2>
              <p className="text-sm sm:text-base font-semibold max-w-lg">
                {profile.ctaDescription}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button type="button" variant="secondary" size="lg" onClick={handleCopyEmail}>
                {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedEmail ? "Email Copied!" : "Copy Email"}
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
