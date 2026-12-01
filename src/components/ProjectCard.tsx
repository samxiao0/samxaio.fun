import { ArrowUpRight, ExternalLink, Github, Terminal } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { useUiStyle } from "@/components/UiStyleProvider";

interface ProjectCardProps extends ProjectItem {
  onSelect?: (project: ProjectItem) => void;
}

export const ProjectCard = ({
  id,
  title,
  description,
  image,
  category,
  status,
  featured,
  tags,
  liveUrl,
  githubUrl,
  onSelect,
}: ProjectCardProps) => {
  const { uiStyle } = useUiStyle();
  const isAscii = uiStyle === "ascii";
  const isBrutal = uiStyle === "neobrutalist";

  const projectData: ProjectItem = {
    id,
    title,
    description,
    image,
    category,
    status,
    featured,
    tags,
    liveUrl,
    githubUrl,
  };

  return (
    <article
      onClick={() => onSelect?.(projectData)}
      className={`group flex flex-col h-full term-window-hover overflow-hidden animate-pop-in ${onSelect ? "cursor-pointer" : ""
        }`}
    >
      {(isAscii || isBrutal) && (
        <div
          className={`px-3 py-2 border-b bg-muted/70 flex items-center justify-between gap-2 font-mono text-[11px] ${isBrutal ? "border-b-2 border-border" : "border-border"
            }`}
        >
          <span className="font-bold text-muted-foreground uppercase truncate">
            {isAscii ? `./${id || "project"}` : category}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {isAscii && (
              <span className="px-1.5 py-0.5 bg-background border border-border text-[10px] font-bold uppercase text-foreground">
                {category}
              </span>
            )}
            {status && (
              <span
                className={`px-1.5 py-0.5 text-[10px] font-bold uppercase border ${status === "Live"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-term-amber bg-term-amber/15 text-term-amber"
                  }`}
              >
                {status}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Preview Image / Procedural Fallback */}
      <div
        className={`relative h-36 sm:h-44 overflow-hidden bg-[#070a0f] ${isBrutal ? "border-b-2 border-border" : "border-b border-border"
          }`}
      >
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover opacity-95 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full p-4 font-mono text-[11px] leading-tight text-term-green flex flex-col justify-between bg-[#070a0f] select-none">
            <pre className="opacity-85 overflow-hidden">{`+------------------------+
|  proc://${(id || "app").slice(0, 14).padEnd(14, " ")} |
|  .:;*+*#@@#*+;:..      |
|  ..::;*+%@%+;::..      |
+------------------------+`}</pre>
            <div className="flex items-center gap-1.5 text-term-cyan text-[10px] uppercase">
              <Terminal className="w-3.5 h-3.5" />
              <span>{category} module</span>
            </div>
          </div>
        )}

        {!isAscii && !isBrutal && (
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span className="px-2 py-0.5 rounded-full bg-background/85 backdrop-blur-sm border border-border text-[10px] font-semibold text-foreground">
              {category}
            </span>
            {status && (
              <span
                className={`px-2 py-0.5 rounded-full backdrop-blur-sm border text-[10px] font-semibold ${status === "Live"
                    ? "bg-primary/90 border-primary text-primary-foreground"
                    : "bg-background/85 border-border text-foreground"
                  }`}
              >
                {status}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Project Content */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          {onSelect && (
            <ArrowUpRight className="w-4 h-4 shrink-0 mt-1 text-muted-foreground group-hover:text-primary transition-colors" />
          )}
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mb-4 leading-relaxed flex-grow">
          {description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tags.map((tag) => (
            <span
              key={tag}
              className={`px-2 py-0.5 text-[10px] font-semibold bg-muted text-foreground border border-border ${isAscii
                  ? "font-mono uppercase"
                  : isBrutal
                    ? "font-mono font-bold uppercase"
                    : "rounded-md"
                }`}
            >
              {isAscii ? `[${tag}]` : tag}
            </span>
          ))}
        </div>

        {/* Links */}
        {(liveUrl || githubUrl) && (
          <div
            className="flex flex-wrap items-center gap-2 pt-3.5 border-t border-border mt-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold bg-primary text-primary-foreground term-btn ${isAscii || isBrutal ? "font-mono uppercase" : "rounded-md"
                  }`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold bg-background text-foreground term-btn hover:text-primary ${isAscii || isBrutal ? "font-mono uppercase" : "rounded-md"
                  }`}
              >
                <Github className="w-3.5 h-3.5" />
                Code
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
