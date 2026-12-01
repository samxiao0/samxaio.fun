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

type FilterOption = "All" | ProjectCategory;

const FILTERS: FilterOption[] = ["All", "AI & ML", "Full-Stack", "Web"];

const Projects = () => {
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

      <main id="main-content" className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-20 sm:pb-24">
        <section className="animate-fade-in">
          <div className="mb-6 sm:mb-8 border-[3px] border-foreground bg-card shadow-brutal p-5 sm:p-8">
            <span className="inline-block px-3 py-1 mb-3 bg-nb-yellow text-black border-2 border-foreground shadow-brutal-pop-sm font-mono text-xs font-bold uppercase tracking-wider">
              Project Archive
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mb-3 text-foreground">
              Projects
            </h1>
            <p className="text-muted-foreground text-sm sm:text-lg max-w-2xl">
              Applications and experiments built across AI &amp; computer vision, full-stack
              web apps, and student tools. Click any card for full details.
            </p>
          </div>

          {/* Search + Category Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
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
                    className={`px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider border-2 border-foreground transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-brutal-sm -translate-x-0.5 -translate-y-0.5"
                        : "bg-card text-foreground shadow-brutal-sm hover:bg-nb-yellow hover:text-black"
                    }`}
                  >
                    {filter} [{count}]
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or tech..."
                aria-label="Search projects"
                className="pl-9 pr-9 font-mono text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-muted border border-transparent hover:border-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Projects Grid or Empty State */}
          {filteredProjects.length === 0 ? (
            <div className="border-[3px] border-foreground bg-card shadow-brutal p-10 text-center">
              <p className="font-mono text-sm font-bold uppercase mb-3">
                No projects match “{searchQuery}”
              </p>
              <Button
                type="button"
                variant="secondary"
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
