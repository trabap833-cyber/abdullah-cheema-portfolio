import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  X,
} from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { sanitizeSafeUrl } from '../lib/utils';
import { ProjectVisual } from './ProjectVisual';

interface ProjectDetailPageProps {
  project: ProjectItem;
  allProjects: ProjectItem[];
  onNavigate: (path: string, sectionId?: string) => void;
}

export function ProjectDetailPage({
  project,
  allProjects,
  onNavigate,
}: ProjectDetailPageProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const safeLiveUrl = sanitizeSafeUrl(project.liveUrl, 500, false);

  const galleryImages = Array.from(
    new Set(
      [project.thumbnailUrl, ...project.gallery]
        .map((url) => sanitizeSafeUrl(url, 1000, true))
        .filter(Boolean)
    )
  );

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    currentIndex > 0 ? allProjects[currentIndex - 1] : allProjects[allProjects.length - 1];
  const nextProject =
    currentIndex >= 0 && currentIndex < allProjects.length - 1
      ? allProjects[currentIndex + 1]
      : allProjects[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project.id]);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  return (
    <article className="pt-28 pb-20 sm:pt-32 sm:pb-28 min-h-screen">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Back link */}
        <button
          type="button"
          onClick={() => onNavigate('/projects')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Projects
        </button>

        {/* Quiet unboxed metadata + Title */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#6d28d9] dark:text-[#a78bfa]">
              {project.status}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {project.shortDescription}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            {safeLiveUrl ? (
              <a
                href={safeLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] transition-colors"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                Open Live Website
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Live website link not published yet
              </span>
            )}
          </div>
        </header>

        {/* Large featured visual */}
        <div className="mt-10 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
          {project.thumbnailUrl ? (
            <button
              type="button"
              onClick={() => setLightboxImage(project.thumbnailUrl)}
              className="block w-full text-left cursor-zoom-in group"
              aria-label={`View larger screenshot of ${project.title}`}
            >
              <ProjectVisual
                project={project}
                aspectClass="aspect-[16/10]"
                imageClassName="group-hover:scale-[1.02]"
              />
            </button>
          ) : (
            <ProjectVisual project={project} aspectClass="aspect-[16/10]" />
          )}
        </div>

        {/* Overview & Details Grid */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-10">
            <section className="space-y-3">
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                Project Overview
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {project.overview}
              </p>
            </section>

            {project.features.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                  Key Features
                </h2>
                <ul className="space-y-3">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-base text-slate-700 dark:text-slate-300"
                    >
                      <Check
                        className="w-4 h-4 mt-1 text-[#6d28d9] dark:text-[#a78bfa] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="glass-panel rounded-2xl p-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Project Status
                </p>
                <p className="mt-1 text-base font-semibold text-slate-950 dark:text-white">
                  {project.status}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-200/80 dark:border-white/10">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Development Details
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {project.developmentDetails ||
                    'Additional development documentation can be updated anytime via the Admin Dashboard.'}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-200/80 dark:border-white/10">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Verified Technologies
                </p>
                {project.technologies.length > 0 ? (
                  <p className="mt-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {project.technologies.join(' · ')}
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Not listed yet — only verified technologies are displayed here.
                  </p>
                )}
              </div>

              <div className="pt-5 border-t border-slate-200/80 dark:border-white/10">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Live Website Link
                </p>
                {safeLiveUrl ? (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa] hover:underline break-all"
                  >
                    {safeLiveUrl}
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Pending publication
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Gallery Section */}
        <section className="mt-16 pt-10 border-t border-slate-200 dark:border-white/10">
          <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white mb-6">
            Project Gallery
          </h2>
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl.slice(0, 32)}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImage(imgUrl)}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#0b0f1c] border border-slate-200 dark:border-white/10 cursor-zoom-in"
                >
                  <img
                    src={imgUrl}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Additional screenshots have not been uploaded yet. Screenshots can be
              added anytime from the Admin Dashboard.
            </p>
          )}
        </section>

        {/* Next / Previous Navigation */}
        {allProjects.length > 1 && prevProject && nextProject && (
          <nav
            aria-label="More projects"
            className="mt-16 pt-10 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            <button
              type="button"
              onClick={() => onNavigate(`/projects/${prevProject.slug}`)}
              className="group text-left p-5 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-[#7c3aed]/50 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Previous Project
              </span>
              <p className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-white group-hover:text-[#6d28d9] dark:group-hover:text-[#a78bfa] transition-colors">
                {prevProject.title}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`/projects/${nextProject.slug}`)}
              className="group text-left sm:text-right p-5 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-[#7c3aed]/50 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                Next Project
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <p className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-white group-hover:text-[#6d28d9] dark:group-hover:text-[#a78bfa] transition-colors">
                {nextProject.title}
              </p>
            </button>
          </nav>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot viewer"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image viewer"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt={`${project.title} enlarged view`}
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </article>
  );
}
