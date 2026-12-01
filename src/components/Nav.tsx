import { Menu, Moon, Search, Sun, Terminal, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { useTreasureHunt } from "@/components/TreasureHuntContext";
import { openCommandPalette } from "@/components/CommandPalette";

const NAV_LINKS = [
  { to: "/", label: "~/home" },
  { to: "/about", label: "~/about" },
  { to: "/projects", label: "~/projects" },
  { to: "/resume", label: "~/resume" },
];

const Nav = () => {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const { registerNavTap } = useTreasureHunt();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:border focus:border-border focus:font-mono focus:text-xs focus:font-bold focus:uppercase"
      >
        Skip to content
      </a>

      <nav className="fixed top-0 inset-x-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            onClick={registerNavTap}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-card text-foreground border border-border font-mono font-bold text-xs sm:text-sm tracking-tight hover:border-primary/70 hover:text-primary transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-primary" />
            <span>samxiao@root:~$</span>
            <span className="inline-block w-2 h-3.5 bg-primary animate-blink" aria-hidden="true" />
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-1.5">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 font-mono text-xs font-bold border transition-colors ${
                    active
                      ? "bg-primary/15 text-primary border-primary/55"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-card"
                  }`}
                >
                  {active ? `[${link.label}]` : link.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open command menu (Ctrl+K)"
              className="ml-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-card text-foreground border border-border font-mono text-[11px] font-bold uppercase hover:border-primary hover:text-primary transition-all"
            >
              <Search className="w-3.5 h-3.5" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
              className="p-2 bg-card text-foreground border border-border hover:border-primary hover:text-primary transition-all"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center gap-1.5">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open quick search"
              className="p-2 bg-card text-foreground border border-border"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
              className="p-2 bg-card text-foreground border border-border"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="p-2 bg-primary/15 text-primary border border-primary/60"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {open && (
          <div className="md:hidden bg-background border-t border-border">
            <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={`px-3.5 py-2.5 font-mono text-xs font-bold border transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-foreground border-border hover:border-primary"
                    }`}
                  >
                    {link.label}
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
