import { ArrowRight } from 'lucide-react';
import { ServiceItem } from '../../types/portfolio';
import { ServiceIcon } from '../ServiceIcon';
import { Reveal } from '../Reveal';

interface ServicesPageProps {
  services: ServiceItem[];
  onNavigate: (path: string) => void;
}

export function ServicesPage({ services, onNavigate }: ServicesPageProps) {
  return (
    <article className="pt-28 pb-20 sm:pt-32 sm:pb-28 min-h-[82vh]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Header */}
        <header className="max-w-3xl space-y-4">
          <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
            My Services
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] [text-wrap:balance]">
            Digital solutions built for speed, clarity, and real use
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Whether you need a business website, an Android app concept turned into a
            working build, or a structured admin dashboard, every project is tailored
            to your requirements.
          </p>
        </header>

        {/* Full Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map((service, idx) => (
            <Reveal key={service.id} delayMs={Math.min(idx * 40, 220)}>
              <div className="group h-full glass-panel rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#7c3aed]/45 dark:hover:border-[#a78bfa]/45 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#7c3aed]/10 dark:bg-[#7c3aed]/20 text-[#6d28d9] dark:text-[#c4b5fd] flex items-center justify-center transition-colors group-hover:bg-[#6d28d9] group-hover:text-white">
                    <ServiceIcon iconKey={service.iconKey} className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h2 className="mt-5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {service.title}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {service.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Simple workflow */}
        <Reveal>
          <section className="pt-12 border-t border-slate-200 dark:border-white/10 space-y-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              Working Process
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Understand the Idea',
                  desc: 'Clarify goals, users, pages, and essential features before building.',
                },
                {
                  step: '02',
                  title: 'Design & Structure',
                  desc: 'Create clean layouts, responsive flows, and intuitive navigation.',
                },
                {
                  step: '03',
                  title: 'Build & Iterate',
                  desc: 'Develop functional components, connect databases when needed, and refine.',
                },
                {
                  step: '04',
                  title: 'Review & Deploy',
                  desc: 'Verify responsiveness, polish interactions, and prepare for launch.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="pb-5 border-b border-slate-200 dark:border-white/10 space-y-2"
                >
                  <span className="font-mono text-xs text-[#6d28d9] dark:text-[#a78bfa] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* CTA strip */}
        <Reveal>
          <section className="glass-panel rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                Have a project in mind?
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                Share your idea and we can outline the right structure and next steps.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="btn-electric inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact Me
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </section>
        </Reveal>
      </div>
    </article>
  );
}
