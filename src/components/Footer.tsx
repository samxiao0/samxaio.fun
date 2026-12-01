import { Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useTreasureHunt } from "@/components/TreasureHuntContext";
import { useUiStyle } from "@/components/UiStyleProvider";

const Footer = () => {
  const { registerFooterTap } = useTreasureHunt();
  const { uiStyle } = useUiStyle();
  const isAscii = uiStyle === "ascii";
  const isBrutal = uiStyle === "neobrutalist";

  return (
    <footer
      className={`w-full bg-card ${
        isBrutal ? "border-t-[3px] border-border" : "border-t border-border"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-24 sm:pb-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div
          className={`text-xs text-muted-foreground text-center sm:text-left ${
            isAscii || isBrutal ? "font-mono" : ""
          }`}
        >
          {isAscii && <span className="text-primary font-bold">$ </span>}©{" "}
          {new Date().getFullYear()}{" "}
          <span className="font-bold text-foreground">SYED MOHAMMAD SAMEER</span>
          <button
            type="button"
            onClick={registerFooterTap}
            className={`ml-2 px-2 py-0.5 font-mono font-bold cursor-default select-none transition-colors ${
              isBrutal
                ? "bg-term-amber text-black border border-border"
                : isAscii
                  ? "bg-muted text-primary border border-border hover:border-primary"
                  : "rounded-md bg-muted text-foreground border border-border hover:border-primary"
            }`}
          >
            {isAscii ? "[SAMXIAO]" : "SAMXIAO"}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <nav
            className={`flex items-center gap-3 text-xs font-semibold ${
              isAscii || isBrutal ? "font-mono" : ""
            }`}
          >
            <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
              {isAscii ? "~/home" : "Home"}
            </Link>
            <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">
              {isAscii ? "~/about" : "About"}
            </Link>
            <Link to="/projects" className="text-muted-foreground hover:text-primary transition-colors">
              {isAscii ? "~/projects" : "Projects"}
            </Link>
            <Link to="/resume" className="text-muted-foreground hover:text-primary transition-colors">
              {isAscii ? "~/resume" : "Resume"}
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
