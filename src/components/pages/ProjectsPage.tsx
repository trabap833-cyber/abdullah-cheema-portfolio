import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ExternalLink, Search } from 'lucide-react';
import { ProjectItem, ProjectStatus } from '../../types/portfolio';
import { sanitizeSafeUrl } from '../../lib/utils';
import { ProjectVisual } from '../ProjectVisual';
import { Reveal } from '../Reveal';

interface ProjectsPageProps {
  projects: ProjectItem[];
  onNavigate: (path: string) => void;
}

export function ProjectsPage({ projects, onNavigate }: ProjectsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [queryText, setQueryText] = useState('');

  const availableStatuses = useMemo(() => {
    const set = new Set<ProjectStatus>();
    projects.forEach((p) => set.add(p.status));
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [projects, statusFilter, queryText]);

  return (
    <article className="pt-28 pb-20 sm:pt-32 sm:pb-28 min-h-[82vh]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        <header className="space-y-4 max-w-3xl">
          <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
            My Projects
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] [text-wrap:balance]">
            Selected work &amp; active builds
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Every project shows its honest current status. Live website links and
            technology stacks are published only when verified.
          </p>
        </header>

        {/* Controls: search + status segmented buttons */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
          {availableStatuses.length > 1 && (
            <div
              role="group"
              aria-label="Filter projects by status"
              className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] self-start"
            >
              {(['All', ...availableStatuses] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white dark:bg-[#14192d] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white placeholder:text-slate-400 border border-slate-200 dark:border-white/12 focus:border-[#7c3aed] focus:outline-none"
            />
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              No projects match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setQueryText('');
              }}
              className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project, idx) => {
              const safeLiveUrl = sanitizeSafeUrl(project.liveUrl, 500, false);
              return (
                <Reveal key={project.id} delayMs={Math.min(idx * 40, 200)}>
                  <article className="group h-full glass-panel rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#7c3aed]/50 dark:hover:border-[#a78bfa]/45">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/projects/${project.slug}`)}
                      className="block w-full text-left cursor-pointer focus-visible:outline-offset-[-2px]"
                      aria-label={`Open ${project.title} details`}
                    >
                      <ProjectVisual
                        project={project}
                        aspectClass="aspect-[4/3]"
                        imageClassName="group-hover:scale-105"
                      />
                    </button>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                            {project.status}
                          </span>
                          {(() => {
                            const totalPhotos = Array.from(
                              new Set([project.thumbnailUrl, ...project.gallery].filter(Boolean))
                            ).length;
                            return totalPhotos > 1 ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{totalPhotos} photos</span>
                              </>
                            ) : null;
                          })()}
                        </div>

                        <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white leading-snug">
                          {project.title}
                        </h2>

                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {project.shortDescription}
                        </p>

                        {project.technologies.length > 0 && (
                          <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                            {project.technologies.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-200/80 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/projects/${project.slug}`)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#6d28d9] dark:bg-[#7c3aed] text-white hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Project Details
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        {safeLiveUrl ? (
                          <a
                            href={safeLiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/[0.07] hover:bg-slate-200 dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            Live Preview
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onNavigate(`/projects/${project.slug}`)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-white/[0.04] hover:text-slate-800 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Preview Pending
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
