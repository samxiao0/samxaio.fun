import { ExternalLink, Github, Terminal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProjectItem } from "@/data/projects";

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  return (
    <Dialog open={Boolean(project)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-[3px] border-foreground shadow-brutal-lg bg-card">
        {project && (
          <div>
            {/* Preview Banner */}
            <div className="relative h-56 sm:h-64 border-b-2 border-foreground bg-muted overflow-hidden">
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-nb-cyan text-black p-6">
                  <div className="w-14 h-14 border-2 border-black bg-nb-yellow shadow-[4px_4px_0px_#0d0d0d] flex items-center justify-center mb-3">
                    <Terminal className="w-7 h-7" />
                  </div>
                  <span className="font-mono text-xs font-bold uppercase tracking-widest">
                    {project.category}
                  </span>
                </div>
              )}

              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2.5 py-0.5 font-mono text-xs font-bold uppercase bg-card text-foreground border-2 border-foreground shadow-brutal-sm">
                  {project.category}
                </span>
                {project.status && (
                  <span
                    className={`px-2.5 py-0.5 font-mono text-xs font-bold uppercase border-2 border-black shadow-[3px_3px_0px_#0d0d0d] text-black ${
                      project.status === "Live" ? "bg-nb-lime" : "bg-nb-yellow"
                    }`}
                  >
                    {project.status}
                  </span>
                )}
              </div>
            </div>

            <div className="p-6 space-y-5">
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
                  {project.title}
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground leading-relaxed pt-2">
                  {project.description}
                </DialogDescription>
              </DialogHeader>

              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Tech Stack
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 font-mono text-xs font-bold uppercase bg-muted text-foreground border border-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {(project.liveUrl || project.githubUrl) && (
                <div className="flex flex-wrap gap-3 pt-4 border-t-2 border-foreground/20">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-bold uppercase bg-primary text-primary-foreground nb-interactive"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Live Demo
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-bold uppercase bg-nb-yellow text-black nb-interactive"
                    >
                      <Github className="w-4 h-4" />
                      View Source Code
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
