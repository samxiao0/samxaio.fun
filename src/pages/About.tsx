import Nav from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, Cpu, GraduationCap, Server, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "@/hooks/usePortfolioData";

const JOURNEY_STEPS = [
  {
    year: "2020",
    tag: "FOUNDATION",
    color: "bg-nb-cyan",
    title: "Secondary School (CBSE)",
    detail: "Montesorrie Indus School, Kurnool — built early curiosity in tech and problem solving.",
  },
  {
    year: "2022",
    tag: "STEM",
    color: "bg-nb-yellow",
    title: "Senior Secondary — PCMB",
    detail: "Kendriya Vidyalaya, Kadapa — strengthened math, physics, and analytical fundamentals.",
  },
  {
    year: "2023 – 2027",
    tag: "B.TECH CSE (AI & ML)",
    color: "bg-nb-lime",
    title: "AITS Kadapa",
    detail:
      "Building practical AI, computer vision, and full-stack web applications alongside coursework.",
  },
  {
    year: "PRESENT",
    tag: "LEADERSHIP & SHIPPING",
    color: "bg-nb-pink",
    title: "ThinkBotz President & Builder",
    detail:
      "Leading student technical events, shipping apps like BunkMaar & Civic Eye, and tuning self-hosted servers.",
  },
];

export default function About() {
  const { content } = usePortfolioData();
  const { profile } = content;

  return (
    <div className="min-h-screen">
      <Nav />
      <main id="main-content" className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-20 sm:pb-24">
        <div className="mb-8 sm:mb-10 border-[3px] border-foreground bg-card shadow-brutal p-5 sm:p-8 animate-fade-in">
          <span className="inline-block px-3 py-1 mb-4 bg-nb-yellow text-black border-2 border-foreground shadow-brutal-pop-sm font-mono text-xs font-bold uppercase tracking-wider">
            About Me
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-foreground mb-4">
            {profile.aboutHeadline}
          </h1>
          <p className="text-sm sm:text-lg text-muted-foreground leading-relaxed">
            {profile.aboutIntro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 animate-fade-in">
          <div className="group nb-card-hover overflow-hidden">
            <div className="px-5 py-2.5 bg-nb-yellow text-black border-b-2 border-foreground font-mono text-xs font-bold uppercase flex items-center justify-between">
              <span>01 // Craft</span>
              <Cpu className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" />
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold mb-2 uppercase">{profile.aboutCraftTitle}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {profile.aboutCraftBody}
              </p>
            </div>
          </div>

          <div className="group nb-card-hover overflow-hidden">
            <div className="px-5 py-2.5 bg-nb-cyan text-black border-b-2 border-foreground font-mono text-xs font-bold uppercase flex items-center justify-between">
              <span>02 // Systems</span>
              <Server className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" />
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold mb-2 uppercase">{profile.aboutSystemsTitle}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {profile.aboutSystemsBody}
              </p>
            </div>
          </div>
        </div>

        {/* Journey Timeline */}
        <div className="nb-card p-6 sm:p-8 mb-10 animate-fade-in">
          <div className="flex items-center gap-2.5 mb-6 pb-3 border-b-2 border-foreground">
            <div className="p-1.5 bg-nb-yellow text-black border-2 border-foreground">
              <Calendar className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-extrabold uppercase tracking-tight">Journey</h2>
          </div>

          <div className="space-y-4">
            {JOURNEY_STEPS.map((step) => (
              <div
                key={step.year}
                className="p-4 border-2 border-foreground bg-background shadow-brutal-sm flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-5 transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <div className="shrink-0">
                  <span
                    className={`inline-block px-2.5 py-1 ${step.color} text-black border-2 border-foreground font-mono text-xs font-bold uppercase`}
                  >
                    {step.year}
                  </span>
                </div>
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                    {step.tag}
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Facts */}
        <div className="nb-card p-6 sm:p-8 mb-10 animate-fade-in">
          <div className="flex items-center gap-2.5 mb-6 pb-3 border-b-2 border-foreground">
            <div className="p-1.5 bg-nb-lime text-black border-2 border-foreground">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-extrabold uppercase tracking-tight">Quick Facts</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.quickFacts.map((fact) => (
              <div
                key={fact.label}
                className="p-4 border-2 border-foreground bg-background shadow-brutal-sm transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <span
                  className={`inline-block px-2 py-0.5 mb-2 ${fact.accent} text-black border border-foreground font-mono text-[11px] font-bold uppercase tracking-wider`}
                >
                  {fact.label}
                </span>
                <div className="text-sm font-bold text-foreground">{fact.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-[3px] border-foreground bg-primary text-primary-foreground shadow-brutal p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 mb-2 bg-nb-yellow text-black border border-black font-mono text-xs font-bold uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Always up for a chat
            </div>
            <p className="text-sm font-semibold">
              Want to collaborate on AI, web apps, or new product ideas?
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="secondary">
              <Link to="/projects">
                See Projects
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/resume">View Resume</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
