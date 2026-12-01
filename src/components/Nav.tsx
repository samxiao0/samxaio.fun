import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { useTreasureHunt } from "@/components/TreasureHuntContext";
import { openCommandPalette } from "@/components/CommandPalette";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/projects", label: "Projects" },
  { to: "/resume", label: "Resume" },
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
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-nb-yellow focus:text-black focus:border-2 focus:border-foreground focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:shadow-brutal-sm"
      >
        Skip to content
      </a>

      <nav className="fixed top-0 inset-x-0 z-50 bg-background border-b-[3px] border-foreground transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            onClick={registerNavTap}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-nb-yellow text-black border-2 border-foreground shadow-brutal-pop-sm font-display font-bold text-sm tracking-tight hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-pop active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            <span className="inline-block w-2.5 h-2.5 bg-black" />
            SAMXIAO
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-2">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider border-2 transition-all ${
                    active
                      ? "bg-primary text-primary-foreground border-foreground shadow-brutal-sm"
                      : "border-transparent text-foreground hover:border-foreground hover:bg-card hover:shadow-brutal-sm"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open command menu (Ctrl+K)"
              className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-card text-foreground border-2 border-foreground shadow-brutal-sm font-mono text-[11px] font-bold uppercase hover:bg-nb-yellow hover:text-black hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              <Search className="w-3.5 h-3.5" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
              className="p-2 bg-card text-foreground border-2 border-foreground shadow-brutal-sm hover:bg-nb-cyan hover:text-black hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open quick search"
              className="p-2 bg-card text-foreground border-2 border-foreground shadow-brutal-sm"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
              className="p-2 bg-card text-foreground border-2 border-foreground shadow-brutal-sm"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="p-2 bg-nb-yellow text-black border-2 border-foreground shadow-brutal-sm"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {open && (
          <div className="md:hidden bg-background border-t-2 border-foreground">
            <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={`px-3.5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider border-2 border-foreground transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground shadow-brutal-sm"
                        : "bg-card text-foreground hover:bg-nb-yellow hover:text-black"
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
