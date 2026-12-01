import { Layers, Menu, Moon, Search, Sparkles, Sun, Terminal, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { UI_STYLE_META, useUiStyle } from "@/components/UiStyleProvider";
import { useTreasureHunt } from "@/components/TreasureHuntContext";
import { openCommandPalette } from "@/components/CommandPalette";

const NAV_LINKS = [
  { to: "/", label: "Home", asciiLabel: "~/home" },
  { to: "/about", label: "About", asciiLabel: "~/about" },
  { to: "/projects", label: "Projects", asciiLabel: "~/projects" },
  { to: "/resume", label: "Resume", asciiLabel: "~/resume" },
];

const Nav = () => {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { uiStyle, cycleUiStyle } = useUiStyle();
  const { pathname } = useLocation();
  const { registerNavTap } = useTreasureHunt();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const uiMeta = UI_STYLE_META[uiStyle];
  const UiIcon = uiStyle === "ascii" ? Terminal : uiStyle === "neobrutalist" ? Layers : Sparkles;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:border focus:border-border focus:font-mono focus:text-xs focus:font-bold focus:uppercase"
      >
        Skip to content
      </a>

      <nav
        className={`fixed top-0 inset-x-0 z-50 transition-colors ${
          uiStyle === "neobrutalist"
            ? "bg-background border-b-[3px] border-border"
            : uiStyle === "ascii"
              ? "bg-background/95 backdrop-blur-sm border-b border-border"
              : "bg-background/85 backdrop-blur-md border-b border-border"
        }`}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Logo (triggers step 2 of treasure hunt on 3x tap across all 3 UIs) */}
          <Link
            to="/"
            onClick={registerNavTap}
            className={
              uiStyle === "neobrutalist"
                ? "inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-nb-yellow text-black border-2 border-border shadow-brutal-pop-sm font-display font-bold text-xs sm:text-sm tracking-tight hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
                : uiStyle === "ascii"
                  ? "inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-card text-foreground border border-border font-mono font-bold text-xs sm:text-sm tracking-tight hover:border-primary/70 hover:text-primary transition-colors"
                  : "inline-flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg text-foreground font-semibold text-sm sm:text-base tracking-tight hover:text-primary transition-colors"
            }
          >
            {uiStyle === "ascii" ? (
              <>
                <Terminal className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>
                  samxiao<span className="hidden sm:inline">@root</span>:~$
                </span>
                <span className="inline-block w-1.5 sm:w-2 h-3.5 bg-primary animate-blink" aria-hidden="true" />
              </>
            ) : uiStyle === "neobrutalist" ? (
              <>
                <span className="inline-block w-2.5 h-2.5 bg-black" />
                <span>SAMXIAO</span>
              </>
            ) : (
              <>
                <span className="inline-block w-2 h-2 rounded-full bg-primary" />
                <span>samxiao</span>
              </>
            )}
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-1.5">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.to;
              const label = uiStyle === "ascii" ? link.asciiLabel : link.label;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={
                    uiStyle === "neobrutalist"
                      ? `px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider border-2 transition-all ${
                          active
                            ? "bg-primary text-primary-foreground border-border shadow-brutal-sm"
                            : "border-transparent text-foreground hover:border-border hover:bg-card hover:shadow-brutal-sm"
                        }`
                      : uiStyle === "ascii"
                        ? `px-3 py-1.5 font-mono text-xs font-bold border transition-colors ${
                            active
                              ? "bg-primary/15 text-primary border-primary/55"
                              : "border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-card"
                          }`
                        : `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                            active
                              ? "bg-primary/12 text-primary font-semibold"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                          }`
                  }
                >
                  {uiStyle === "ascii" && active ? `[${label}]` : label}
                </Link>
              );
            })}

            {/* Single UI Mode Toggle Button: Minimal -> Brutal -> ASCII */}
            <button
              type="button"
              onClick={cycleUiStyle}
              title={`UI Style: ${uiMeta.label} (${uiMeta.description}) — click to switch`}
              aria-label={`Current UI style ${uiMeta.label}. Click to switch UI style`}
              className={
                uiStyle === "neobrutalist"
                  ? "ml-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-nb-cyan text-black border-2 border-border shadow-brutal-sm font-mono text-[11px] font-bold uppercase hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
                  : uiStyle === "ascii"
                    ? "ml-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-primary/15 text-primary border border-primary/50 font-mono text-[11px] font-bold uppercase hover:bg-primary hover:text-primary-foreground transition-colors"
                    : "ml-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-muted/70 text-foreground border border-border text-xs font-medium hover:border-primary/60 hover:text-primary transition-colors"
              }
            >
              <UiIcon className="w-3.5 h-3.5" />
              <span>UI: {uiMeta.label}</span>
            </button>

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open command menu (Ctrl+K)"
              className={
                uiStyle === "neobrutalist"
                  ? "inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-card text-foreground border-2 border-border shadow-brutal-sm font-mono text-[11px] font-bold uppercase hover:bg-nb-yellow hover:text-black transition-all"
                  : uiStyle === "ascii"
                    ? "inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-card text-foreground border border-border font-mono text-[11px] font-bold uppercase hover:border-primary/70 hover:text-primary transition-colors"
                    : "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-card text-muted-foreground border border-border text-xs font-medium hover:text-foreground hover:border-primary/50 transition-colors"
              }
            >
              <Search className="w-3.5 h-3.5" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
              className={
                uiStyle === "neobrutalist"
                  ? "p-2 bg-card text-foreground border-2 border-border shadow-brutal-sm hover:bg-nb-yellow hover:text-black transition-all"
                  : uiStyle === "ascii"
                    ? "p-2 bg-card text-foreground border border-border hover:border-primary/70 hover:text-primary transition-colors"
                    : "p-2 rounded-md bg-card text-foreground border border-border hover:border-primary/50 hover:text-primary transition-colors"
              }
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center gap-1">
            <button
              type="button"
              onClick={cycleUiStyle}
              aria-label={`Current UI style ${uiMeta.label}. Tap to switch`}
              className={
                uiStyle === "neobrutalist"
                  ? "inline-flex items-center gap-1 px-2 py-1 bg-nb-cyan text-black border-2 border-border shadow-brutal-sm font-mono text-[10px] font-bold uppercase"
                  : uiStyle === "ascii"
                    ? "inline-flex items-center gap-1 px-2 py-1 bg-primary/15 text-primary border border-primary/50 font-mono text-[10px] font-bold uppercase"
                    : "inline-flex items-center gap-1 px-2 py-1 rounded-md bg-muted/70 text-foreground border border-border text-[11px] font-medium"
              }
            >
              <UiIcon className="w-3 h-3" />
              <span>{uiMeta.shortLabel}</span>
            </button>

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open quick search"
              className="p-1.5 rounded-md bg-card text-foreground border border-border"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
              className="p-1.5 rounded-md bg-card text-foreground border border-border"
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className={
                uiStyle === "ascii"
                  ? "p-1.5 bg-primary/15 text-primary border border-primary/60"
                  : "p-1.5 rounded-md bg-primary text-primary-foreground border border-primary"
              }
            >
              {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {open && (
          <div className="md:hidden bg-background border-t border-border">
            <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.to;
                const label = uiStyle === "ascii" ? link.asciiLabel : link.label;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={`px-3.5 py-2.5 rounded-md text-xs font-bold border transition-colors ${
                      uiStyle === "ascii" ? "font-mono" : ""
                    } ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-foreground border-border hover:border-primary"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Nav;
