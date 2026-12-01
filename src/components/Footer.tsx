import { Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useTreasureHunt } from "@/components/TreasureHuntContext";

const Footer = () => {
  const { registerFooterTap } = useTreasureHunt();

  return (
    <footer className="w-full border-t-[3px] border-foreground bg-card">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-24 sm:pb-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground text-center sm:text-left">
          © {new Date().getFullYear()}{" "}
          <span className="font-bold text-foreground">SYED MOHAMMAD SAMEER</span>
          <button
            type="button"
            onClick={registerFooterTap}
            className="ml-2 px-2 py-0.5 bg-nb-yellow text-black border border-foreground font-bold cursor-default select-none"
          >
            SAMXIAO
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <nav className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-wider">
            <Link to="/" className="hover:text-primary underline-offset-4 hover:underline">
              Home
            </Link>
            <Link to="/about" className="hover:text-primary underline-offset-4 hover:underline">
              About
            </Link>
            <Link to="/projects" className="hover:text-primary underline-offset-4 hover:underline">
              Projects
            </Link>
            <Link to="/resume" className="hover:text-primary underline-offset-4 hover:underline">
              Resume
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="mailto:syedsame2244@gmail.com"
              className="p-2 bg-background text-foreground nb-interactive hover:bg-nb-yellow hover:text-black"
              aria-label="Email"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/samxiao0"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-background text-foreground nb-interactive hover:bg-nb-lime hover:text-black"
              aria-label="GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/samxiao0"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-background text-foreground nb-interactive hover:bg-nb-cyan hover:text-black"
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
