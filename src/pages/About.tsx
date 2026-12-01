import Nav from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, Cpu, GraduationCap, Server, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { useUiStyle } from "@/components/UiStyleProvider";

const JOURNEY_STEPS = [
  {
    year: "2020",
    tag: "FOUNDATION",
    title: "Secondary School (CBSE)",
    detail: "Montesorrie Indus School, Kurnool — built early curiosity in tech and problem solving.",
  },
  {
    year: "2022",
    tag: "STEM",
    title: "Senior Secondary — PCMB",
    detail: "Kendriya Vidyalaya, Kadapa — strengthened math, physics, and analytical fundamentals.",
  },
  {
    year: "2023 – 2027",
    tag: "B.TECH CSE (AI & ML)",
    title: "AITS Kadapa",
    detail:
      "Building practical AI, computer vision, and full-stack web applications alongside coursework.",
  },
  {
    year: "PRESENT",
    tag: "LEADERSHIP & SHIPPING",
    title: "ThinkBotz President & Builder",
    detail:
      "Leading student technical events, shipping apps like BunkMaar & Civic Eye, and tuning self-hosted servers.",
  },
];

export default function About() {
  const { uiStyle } = useUiStyle();
  const isAscii = uiStyle === "ascii";
  const isBrutal = uiStyle === "neobrutalist";
  const { content } = usePortfolioData();
  const { profile } = content;

  return (
    <div className="min-h-screen">
      <Nav />
      <main id="main-content" className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-[72px] sm:pt-28 pb-16 sm:pb-24">
        <div className="mb-6 sm:mb-8 term-window p-4 sm:p-8 animate-fade-in">
          <p className="font-mono text-xs text-primary font-bold mb-1.5 sm:mb-2 uppercase">
            {isAscii ? "$ cat ~/about.md" : "About Me"}
          </p>
          <h1
            className={`text-xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-3 sm:mb-4 ${isBrutal || isAscii ? "uppercase" : ""
              }`}
          >
            {profile.aboutHeadline}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {profile.aboutIntro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8 animate-fade-in">
          <div className="group term-window-hover overflow-hidden">
            <div className="px-4 py-2 bg-muted/80 text-primary border-b border-border font-mono text-xs font-bold uppercase flex items-center justify-between">
              <span>{isAscii ? "[01] ./craft" : "01 // Craft"}</span>
              <Cpu className="w-4 h-4" />
            </div>
            <div className="p-5 sm:p-6">
              <h2 className="text-lg font-bold mb-2 uppercase">{profile.aboutCraftTitle}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {profile.aboutCraftBody}
              </p>
            </div>
          </div>

          <div className="group term-window-hover overflow-hidden">
            <div className="px-4 py-2 bg-muted/80 text-primary border-b border-border font-mono text-xs font-bold uppercase flex items-center justify-between">
              <span>{isAscii ? "[02] ./systems" : "02 // Systems"}</span>
              <Server className="w-4 h-4" />
            </div>
            <div className="p-5 sm:p-6">
              <h2 className="text-lg font-bold mb-2 uppercase">{profile.aboutSystemsTitle}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {profile.aboutSystemsBody}
              </p>
            </div>
          </div>
        </div>

        {/* Journey Timeline */}
        <div className="term-window p-5 sm:p-8 mb-8 animate-fade-in">
          <div className="flex items-center gap-2.5 mb-6 pb-3 border-b border-border">
            <Calendar className="w-4 h-4 text-primary" />
            <h2 className="text-xl font-bold uppercase tracking-tight">
              {isAscii ? "git log --journey" : "Journey"}
            </h2>
          </div>

          <div className="space-y-4">
            {JOURNEY_STEPS.map((step) => (
              <div
                key={step.year}
                className="p-4 border border-border bg-background flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-5 hover:border-primary transition-colors"
              >
                <div className="shrink-0">
                  <span className="inline-block px-2.5 py-1 bg-primary/15 text-primary border border-primary font-mono text-xs font-bold uppercase">
                    {step.year}
                  </span>
                </div>
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                    // {step.tag}
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-1">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Facts */}
        <div className="term-window p-5 sm:p-8 mb-8 animate-fade-in">
          <div className="flex items-center gap-2.5 mb-6 pb-3 border-b border-border">
            <GraduationCap className="w-4 h-4 text-primary" />
            <h2 className="text-xl font-bold uppercase tracking-tight">
              {isAscii ? "env.facts" : "Quick Facts"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {profile.quickFacts.map((fact) => (
              <div
                key={fact.label}
                className="p-4 border border-border bg-background hover:border-primary transition-colors"
              >
                <span className="inline-block px-2 py-0.5 mb-2 bg-muted text-primary border border-border font-mono text-[10px] font-bold uppercase tracking-wider">
                  {fact.label}
                </span>
                <div className="text-sm font-bold text-foreground">{fact.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-primary bg-card shadow-brutal p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-primary mb-1">
              <Terminal className="w-3.5 h-3.5" />
              Always up for a chat
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Want to collaborate on AI, web apps, or new product ideas?
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/projects">
                {isAscii ? "./projects" : "View Projects"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/resume">{isAscii ? "./resume" : "View Resume"}</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
