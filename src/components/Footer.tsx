import { Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useTreasureHunt } from "@/components/TreasureHuntContext";

const Footer = () => {
  const { registerFooterTap } = useTreasureHunt();

  return (
    <footer className="w-full border-t border-border bg-card">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-24 sm:pb-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="font-mono text-xs text-muted-foreground text-center sm:text-left">
          <span className="text-primary font-bold">$</span> © {new Date().getFullYear()}{" "}
          <span className="font-bold text-foreground">SYED MOHAMMAD SAMEER</span>
          <button
            type="button"
            onClick={registerFooterTap}
            className="ml-2 px-2 py-0.5 bg-muted text-primary border border-border font-bold cursor-default select-none hover:border-primary"
          >
            [SAMXIAO]
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <nav className="flex items-center gap-3 font-mono text-xs font-bold">
            <Link to="/" className="text-muted-foreground hover:text-primary">
              ~/home
            </Link>
            <Link to="/about" className="text-muted-foreground hover:text-primary">
              ~/about
            </Link>
            <Link to="/projects" className="text-muted-foreground hover:text-primary">
              ~/projects
            </Link>
            <Link to="/resume" className="text-muted-foreground hover:text-primary">
              ~/resume
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="mailto:syedsame2244@gmail.com"
              className="p-2 bg-background text-foreground term-btn hover:text-primary"
              aria-label="Email"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/samxiao0"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-background text-foreground term-btn hover:text-primary"
              aria-label="GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/samxiao0"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-background text-foreground term-btn hover:text-primary"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
