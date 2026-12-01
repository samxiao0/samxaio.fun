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
      <DialogContent className="max-w-2xl p-0 overflow-hidden border border-primary shadow-brutal-lg bg-card">
        {project && (
          <div>
            <div className="px-4 py-2 border-b border-border bg-muted flex items-center justify-between font-mono text-xs pr-10">
              <span className="font-bold text-primary">cat ./projects/{project.id}.md</span>
              <span className="text-muted-foreground uppercase">{project.category}</span>
            </div>

            <div className="relative h-52 sm:h-64 border-b border-border bg-[#070a0f] overflow-hidden">
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 font-mono text-term-green">
                  <Terminal className="w-10 h-10 mb-3" />
                  <span className="text-xs uppercase tracking-widest">{project.category}</span>
                </div>
              )}

              {project.status && (
                <span
                  className={`absolute top-3 left-3 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase border ${
                    project.status === "Live"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-term-amber bg-term-amber text-black"
                  }`}
                >
                  {project.status}
                </span>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <DialogHeader className="text-left">
                <DialogTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                  {project.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground leading-relaxed pt-2">
                  {project.description}
                </DialogDescription>
              </DialogHeader>

              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Stack
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 font-mono text-xs font-bold uppercase bg-muted text-foreground border border-border"
                    >
                      [{tag}]
                    </span>
                  ))}
                </div>
              </div>

              {(project.liveUrl || project.githubUrl) && (
                <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-primary text-primary-foreground term-btn"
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
                      className="inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-background text-foreground term-btn hover:text-primary"
                    >
                      <Github className="w-4 h-4" />
                      View Source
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
