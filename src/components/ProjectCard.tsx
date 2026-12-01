import { ArrowUpRight, ExternalLink, Github, Terminal } from "lucide-react";
import type { ProjectItem } from "@/data/projects";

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
      className={`group flex flex-col h-full nb-card-hover overflow-hidden animate-pop-in ${
        onSelect ? "cursor-pointer" : ""
      }`}
    >
      {/* Project Preview */}
      <div className="relative h-48 overflow-hidden bg-muted border-b-2 border-foreground">
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-nb-cyan text-black text-center">
            <div className="w-12 h-12 border-2 border-black bg-nb-yellow text-black shadow-[3px_3px_0px_#0d0d0d] flex items-center justify-center mb-3 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110">
              <Terminal className="w-6 h-6" />
            </div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest">
              {category}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider bg-card text-foreground border-2 border-foreground shadow-brutal-sm">
            {category}
          </span>
          {status && (
            <span
              className={`px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_#0d0d0d] text-black transition-transform duration-200 group-hover:-rotate-2 ${status === "Live" ? "bg-nb-lime" : "bg-nb-yellow"
                }`}
            >
              {status}
            </span>
          )}
        </div>
      </div>

      {/* Project Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          {onSelect && (
            <ArrowUpRight className="w-4 h-4 shrink-0 mt-1 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          )}
        </div>
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-grow">
          {description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 font-mono text-[11px] font-bold uppercase bg-muted text-foreground border border-foreground transition-transform duration-150 hover:-translate-y-0.5"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Links */}
        {(liveUrl || githubUrl) && (
          <div
            className="flex flex-wrap items-center gap-2.5 pt-4 border-t-2 border-foreground/25 mt-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-bold uppercase bg-primary text-primary-foreground nb-interactive"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Demo
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-bold uppercase bg-card text-foreground nb-interactive hover:bg-nb-yellow hover:text-black"
              >
                <Github className="w-3.5 h-3.5" />
                Source
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
