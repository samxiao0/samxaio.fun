import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, Layers, Sparkles, Terminal, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { type UiStyle, useUiStyle } from "@/components/UiStyleProvider";

const PERSONAS: Array<{
  style: UiStyle;
  audience: string;
  vibe: string;
  quote: string;
  cta: string;
  accentClass: string;
  icon: typeof Sparkles;
}> = [
  {
    style: "minimal",
    audience: "General Visitor / Recruiter",
    vibe: "Minimal UI",
    quote: "“I have 15 seconds. Show me clean projects, zero chaos, and let me breathe.”",
    cta: "Open Minimal",
    accentClass: "border-border hover:border-primary/70",
    icon: Sparkles,
  },
  {
    style: "neobrutalist",
    audience: "Creative / Chaos Enjoyer",
    vibe: "Neo-Brutalist UI",
    quote: "“Give me bold blocks, loud colors, thick ink borders, and main-character energy.”",
    cta: "Go Brutal",
    accentClass: "border-border hover:border-term-amber/80",
    icon: Layers,
  },
  {
    style: "ascii",
    audience: "Developer / Terminal Gremlin",
    vibe: "Clean Dark ASCII",
    quote: "“I exit Vim on the first try, miss CRT glow, and judge sites by live FPS telemetry.”",
    cta: "Boot Terminal",
    accentClass: "border-border hover:border-term-green/80",
    icon: Terminal,
  },
];

export default function UiWelcomePrompt() {
  const { needsUiPick, pickInitialUi, dismissUiPrompt } = useUiStyle();
  const { setTheme } = useTheme();
  const { pathname } = useLocation();

  // Only show onboarding chooser on the home page
  const isActive = needsUiPick && pathname === "/";

  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissUiPrompt();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isActive, dismissUiPrompt]);

  if (!isActive) return null;

  const handleChoose = (style: UiStyle) => {
    if (style === "ascii") {
      setTheme("dark");
    }
    pickInitialUi(style);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ui-welcome-heading"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card text-foreground shadow-2xl p-4 sm:p-8 relative">
        <button
          type="button"
          onClick={dismissUiPrompt}
          aria-label="Skip and keep Minimal UI"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-1.5 rounded-md border border-border bg-muted/60 text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-4 sm:mb-6 pr-8">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-primary/12 text-primary text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider mb-2 sm:mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            First-Visit Check
          </div>
          <h2
            id="ui-welcome-heading"
            className="text-lg sm:text-3xl font-bold tracking-tight text-foreground mb-1.5 sm:mb-2"
          >
            Hold up — who’s visiting today?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            This portfolio ships with 3 completely different interfaces. Pick the one that matches
            your vibe right now (you can flip between all three anytime in the top bar).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-4 mb-4 sm:mb-6">
          {PERSONAS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.style}
                type="button"
                onClick={() => handleChoose(item.style)}
                className={`group text-left p-3 sm:p-5 rounded-lg border bg-background/70 hover:bg-muted/40 transition-all flex flex-col justify-between gap-2.5 sm:gap-4 ${item.accentClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="p-2 rounded-md bg-muted border border-border text-primary">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {item.vibe}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground mb-1.5 group-hover:text-primary transition-colors">
                    {item.audience}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.quote}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary pt-2 border-t border-border/70">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border text-xs text-muted-foreground">
          <span>Defaulting to Minimal if skipped. Press Esc anytime.</span>
          <button
            type="button"
            onClick={dismissUiPrompt}
            className="font-semibold text-foreground hover:text-primary underline underline-offset-4 transition-colors"
          >
            Skip → Keep Minimal
          </button>
        </div>
      </div>
    </div>
  );
}
