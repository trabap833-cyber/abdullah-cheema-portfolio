import { ArrowRight } from 'lucide-react';
import { ProfileSettings } from '../../types/portfolio';
import { Reveal } from '../Reveal';

interface SkillsPageProps {
  profile: ProfileSettings;
  onNavigate: (path: string) => void;
}

export function SkillsPage({ profile, onNavigate }: SkillsPageProps) {
  return (
    <article className="pt-28 pb-20 sm:pt-32 sm:pb-28 min-h-[82vh]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
        <header className="max-w-3xl space-y-4">
          <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
            Skills &amp; Capabilities
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] [text-wrap:balance]">
            Core areas of practical development
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Presented straightforwardly without inflated proficiency percentages or
            placeholder certifications—focused on building reliable, clean products.
          </p>
        </header>

        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-slate-200 dark:border-white/10">
            {profile.skills.map((skill, idx) => (
              <div
                key={skill}
                className="py-6 px-3 sm:px-5 border-b border-slate-200 dark:border-white/10 flex items-baseline justify-between gap-4 hover:bg-slate-100/60 dark:hover:bg-white/[0.03] transition-colors"
              >
                <span className="font-display text-xl font-medium text-slate-900 dark:text-slate-100">
                  {skill}
                </span>
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <section className="glass-panel rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                See these skills applied across real builds
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Browse active projects, prototypes, and detailed overviews on the
                Projects page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/projects')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Projects
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </section>
        </Reveal>
      </div>
    </article>
  );
}
