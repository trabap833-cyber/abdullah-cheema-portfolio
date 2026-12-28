import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { INITIAL_PORTFOLIO_DATA } from './data/initialPortfolio';
import {
  loadLocalHeroPhoto,
  loadPortfolioData,
  saveLocalHeroPhoto,
  saveProfileInFirestore,
} from './lib/portfolioService';
import {
  auth,
  isAuthorizedAdminUser,
  isFirebaseConfigured,
} from './lib/firebase';
import { PortfolioData } from './types/portfolio';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { Reveal } from './components/Reveal';
import { ServiceIcon } from './components/ServiceIcon';
import { ProjectVisual } from './components/ProjectVisual';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { ContactSection } from './components/ContactSection';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { NotFoundPage } from './components/NotFoundPage';
import { AboutPage } from './components/pages/AboutPage';
import { ServicesPage } from './components/pages/ServicesPage';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { SkillsPage } from './components/pages/SkillsPage';

const THEME_STORAGE_KEY = 'abdullah_portfolio_theme';

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [data, setData] = useState<PortfolioData>(INITIAL_PORTFOLIO_DATA);
  const [dataSource, setDataSource] = useState<'firebase' | 'local-preview' | 'default'>(
    'default'
  );
  const [loading, setLoading] = useState(true);
  const [localPhoto, setLocalPhoto] = useState<string>(() => loadLocalHeroPhoto());

  // Default to Dark Mode as requested, honoring saved preference
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'light');
    }
  }, [isDark]);

  useEffect(() => {
    let active = true;
    loadPortfolioData()
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setDataSource(res.source);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPath: string, sectionId?: string) => {
    const normalized = nextPath || '/';
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
      setPathname(normalized);
    }

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLocalPhotoChange = async (dataUrl: string) => {
    setLocalPhoto(dataUrl);
    saveLocalHeroPhoto(dataUrl);
    if (isFirebaseConfigured && isAuthorizedAdminUser(auth?.currentUser ?? null)) {
      try {
        const nextProfile = { ...data.profile, photoUrl: dataUrl };
        await saveProfileInFirestore(nextProfile);
        setData((prev) => ({ ...prev, profile: nextProfile }));
        setLocalPhoto('');
        saveLocalHeroPhoto('');
      } catch {
        // Keep browser copy if Firestore rules need updating
      }
    }
  };

  // Multi-page client routing
  const routeView = useMemo(() => {
    const clean = pathname.replace(/\/+$/, '') || '/';
    if (clean === '/') return { type: 'home' as const };
    if (clean === '/about') return { type: 'about' as const };
    if (clean === '/services') return { type: 'services' as const };
    if (clean === '/projects') return { type: 'projects' as const };
    if (clean === '/skills') return { type: 'skills' as const };
    if (clean === '/contact') return { type: 'contact' as const };
    if (clean === '/admin') return { type: 'admin' as const };
    const projectMatch = clean.match(/^\/projects\/([a-z0-9-]+)$/i);
    if (projectMatch) {
      const slug = projectMatch[1].toLowerCase();
      const found = data.projects.find((p) => p.slug.toLowerCase() === slug);
      if (found) return { type: 'project' as const, project: found };
      return { type: 'not-found' as const };
    }
    return { type: 'not-found' as const };
  }, [pathname, data.projects]);

  // Dynamic page titles per route for SEO & browser tabs
  useEffect(() => {
    const name = data.profile.name;
    const titles: Record<string, string> = {
      home: `${name} — ${data.profile.title}`,
      about: `About — ${name}`,
      services: `Services — ${name}`,
      projects: `Projects — ${name}`,
      skills: `Skills — ${name}`,
      contact: `Contact — ${name}`,
      admin: `Admin Dashboard — ${name}`,
      'not-found': `Page Not Found — ${name}`,
    };
    document.title =
      routeView.type === 'project'
        ? `${routeView.project.title} — ${name}`
        : titles[routeView.type] || `${name}`;
  }, [routeView, data.profile.name, data.profile.title]);

  const featuredProjects = useMemo(() => data.projects.slice(0, 3), [data.projects]);
  const highlightedServices = useMemo(() => data.services.slice(0, 4), [data.services]);

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-[#0b0f1c] dark:bg-transparent dark:text-[#f5f7ff] transition-colors duration-200 flex flex-col">
      <Navbar
        ownerName={data.profile.name}
        currentPath={pathname}
        whatsappUrl={data.contact.whatsappUrl}
        email={data.contact.email}
        onNavigate={(path) => navigate(path)}
      />

      <main className="flex-1">
        {loading && routeView.type !== 'home' ? (
          <div className="min-h-[75vh] flex items-center justify-center">
            <div
              className="w-7 h-7 rounded-full border-2 border-[#7c3aed]/25 border-t-[#7c3aed] animate-spin"
              aria-label="Loading"
            />
          </div>
        ) : routeView.type === 'about' ? (
          <AboutPage
            profile={data.profile}
            localPhoto={localPhoto}
            onLocalPhotoChange={handleLocalPhotoChange}
            onNavigate={(path) => navigate(path)}
          />
        ) : routeView.type === 'services' ? (
          <ServicesPage
            services={data.services}
            onNavigate={(path) => navigate(path)}
          />
        ) : routeView.type === 'projects' ? (
          <ProjectsPage
            projects={data.projects}
            onNavigate={(path) => navigate(path)}
          />
        ) : routeView.type === 'skills' ? (
          <SkillsPage
            profile={data.profile}
            onNavigate={(path) => navigate(path)}
          />
        ) : routeView.type === 'contact' ? (
          <ContactSection contact={data.contact} isPage />
        ) : routeView.type === 'admin' ? (
          <AdminDashboard
            data={data}
            dataSource={dataSource}
            onDataChange={(next, source) => {
              if (next.profile.photoUrl !== data.profile.photoUrl) {
                setLocalPhoto('');
                saveLocalHeroPhoto('');
              }
              setData(next);
              setDataSource(source);
            }}
            onNavigate={navigate}
          />
        ) : routeView.type === 'project' ? (
          <ProjectDetailPage
            project={routeView.project}
            allProjects={data.projects}
            onNavigate={navigate}
          />
        ) : routeView.type === 'not-found' ? (
          <NotFoundPage onNavigate={navigate} />
        ) : (
          /* Home Page (/): Clean, focused landing view linking to dedicated pages */
          <>
            <HeroSection
              profile={data.profile}
              localPhoto={localPhoto}
              onLocalPhotoChange={handleLocalPhotoChange}
              isDark={isDark}
              onToggleTheme={() => setIsDark((prev) => !prev)}
              onScrollTo={(sectionId) => {
                if (sectionId === 'projects') navigate('/projects');
                else if (sectionId === 'contact') navigate('/contact');
                else navigate(`/${sectionId}`);
              }}
            />

            {/* Focused Featured Projects Preview */}
            <section className="py-20 sm:py-24 border-t border-slate-200/80 dark:border-white/[0.07]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <Reveal>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                        Featured Work
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                        Selected projects
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/projects')}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#6d28d9] dark:text-[#a78bfa] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                    >
                      View all {data.projects.length} projects
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </Reveal>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {featuredProjects.map((project, idx) => (
                    <Reveal key={project.id} delayMs={idx * 50}>
                      <article className="group h-full glass-panel rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#7c3aed]/45">
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${project.slug}`)}
                          className="block w-full text-left cursor-pointer"
                          aria-label={`View ${project.title}`}
                        >
                          <ProjectVisual
                            project={project}
                            aspectClass="aspect-[4/3]"
                            imageClassName="group-hover:scale-105"
                          />
                        </button>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {project.category} ·{' '}
                              <span className="font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                                {project.status}
                              </span>
                              {(() => {
                                const totalPhotos = Array.from(
                                  new Set(
                                    [project.thumbnailUrl, ...project.gallery].filter(Boolean)
                                  )
                                ).length;
                                return totalPhotos > 1 ? (
                                  <span className="tabular-nums"> · {totalPhotos} photos</span>
                                ) : null;
                              })()}
                            </p>
                            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                              {project.title}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                              {project.shortDescription}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate(`/projects/${project.slug}`)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d28d9] dark:text-[#a78bfa] hover:underline cursor-pointer self-start"
                          >
                            Open Details
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>

            {/* Focused Services Preview */}
            <section className="py-20 sm:py-24 border-t border-slate-200/80 dark:border-white/[0.07] bg-white/45 dark:bg-[#080a14]/70">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <Reveal>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                        What I Build
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                        Core services
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/services')}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#6d28d9] dark:text-[#a78bfa] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                    >
                      Explore all {data.services.length} services
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </Reveal>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {highlightedServices.map((service, idx) => (
                    <Reveal key={service.id} delayMs={idx * 40}>
                      <div className="h-full glass-panel rounded-2xl p-6 flex flex-col">
                        <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/10 dark:bg-[#7c3aed]/20 text-[#6d28d9] dark:text-[#c4b5fd] flex items-center justify-center">
                          <ServiceIcon iconKey={service.iconKey} className="w-5 h-5" />
                        </div>
                        <h3 className="mt-4 font-display text-base font-semibold text-slate-950 dark:text-white">
                          {service.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>

            {/* Focused CTA to dedicated About & Contact pages */}
            <section className="py-20 sm:py-24 border-t border-slate-200/80 dark:border-white/[0.07]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <Reveal>
                  <div className="glass-panel rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-3 max-w-xl">
                      <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                        Work Together
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                        Ready to build something clean and reliable?
                      </h2>
                      <p className="text-base text-slate-600 dark:text-slate-300">
                        Learn more about my approach or message me directly on WhatsApp
                        or email.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate('/contact')}
                        className="btn-electric inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold cursor-pointer"
                      >
                        Contact Me
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/about')}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-white text-sm font-semibold border border-slate-300/80 dark:border-white/14 hover:border-[#7c3aed]/60 transition-colors cursor-pointer"
                      >
                        About Me
                      </button>
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer profile={data.profile} contact={data.contact} onNavigate={navigate} />
    </div>
  );
}
