import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string, sectionId?: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <section className="min-h-[80vh] flex items-center justify-center px-5 sm:px-8 pt-24 pb-20">
      <div className="max-w-lg text-center space-y-6">
        <p className="font-mono text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa] tabular-nums">
          Error 404
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white">
          Page not found
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          The page or project link you visited does not exist or may have been
          moved. Let&apos;s get you back to the portfolio.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/', 'projects')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-white text-sm font-semibold border border-slate-300/80 dark:border-white/14 hover:border-[#7c3aed]/60 transition-colors cursor-pointer"
          >
            Browse Projects
          </button>
        </div>
      </div>
    </section>
  );
}
