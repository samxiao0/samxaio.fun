import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import Nav from "@/components/Nav";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ProjectCategory, ProjectItem } from "@/data/projects";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { useUiStyle } from "@/components/UiStyleProvider";

type FilterOption = "All" | ProjectCategory;

const FILTERS: FilterOption[] = ["All", "AI & ML", "Full-Stack", "Web"];

const Projects = () => {
  const { uiStyle } = useUiStyle();
  const isAscii = uiStyle === "ascii";
  const isBrutal = uiStyle === "neobrutalist";
  const { content } = usePortfolioData();
  const { projects } = content;
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeFilter, setActiveFilter] = useState<FilterOption>("All");
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get("q") || "");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) {
      setSearchQuery(qParam);
    }

    const projectId = searchParams.get("project");
    if (projectId) {
      const match = projects.find((p) => p.id === projectId);
      if (match) setSelectedProject(match);
    }
  }, [searchParams, projects]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    const matchesCategory = activeFilter === "All" || project.category === activeFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      project.title.toLowerCase().includes(normalizedQuery) ||
      project.description.toLowerCase().includes(normalizedQuery) ||
      project.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
    );
  });

  const handleCloseModal = () => {
    setSelectedProject(null);
    if (searchParams.has("project")) {
      const next = new URLSearchParams(searchParams);
      next.delete("project");
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <div className="min-h-screen">
      <Nav />

      <main id="main-content" className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-[72px] sm:pt-28 pb-16 sm:pb-24">
        <section className="animate-fade-in">
          <div className="mb-5 sm:mb-8 term-window p-4 sm:p-8">
            <p className="font-mono text-xs text-primary font-bold mb-1.5 sm:mb-2 uppercase">
              {isAscii ? "$ ls -la ~/projects" : "Portfolio Showcase"}
            </p>
            <h1
              className={`text-2xl sm:text-5xl font-bold tracking-tight mb-2 sm:mb-3 text-foreground ${
                isBrutal || isAscii ? "uppercase" : ""
              }`}
            >
              Projects
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">
              Applications and experiments built across AI &amp; computer vision, full-stack
              web apps, and student tools. Click any card for full details.
            </p>
          </div>

          {/* Search + Category Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map((filter) => {
                const count =
                  filter === "All"
                    ? projects.length
                    : projects.filter((p) => p.category === filter).length;
                const isActive = activeFilter === filter;

                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition-all ${
                      isAscii || isBrutal ? "font-mono font-bold uppercase tracking-wider" : "rounded-md"
                    } ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-brutal-sm"
                        : "border-border bg-card text-foreground hover:border-primary hover:text-primary"
                    }`}
                  >
                    {isAscii ? `[${filter}] (${count})` : `${filter} (${count})`}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAscii ? "grep -i title or tech..." : "Search projects or tech..."}
                aria-label="Search projects"
                className={`pl-9 pr-9 ${isAscii ? "font-mono text-xs" : "text-sm"}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 hover:text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Projects Grid or Empty State */}
          {filteredProjects.length === 0 ? (
            <div className="term-window p-10 text-center">
              <p className="font-mono text-sm font-bold uppercase mb-3">
                0 matches for “{searchQuery}”
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setActiveFilter("All");
                  setSearchQuery("");
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  {...project}
                  onSelect={(item) => setSelectedProject(item)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <ProjectDetailModal project={selectedProject} onClose={handleCloseModal} />
    </div>
  );
};

export default Projects;
