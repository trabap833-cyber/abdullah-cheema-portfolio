import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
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

const THEME_STORAGE_KEY = 'abdullah_portfolio_theme_v2';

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
  const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    return onAuthStateChanged(auth, (user) => {
      setIsOwnerAdmin(isAuthorizedAdminUser(user));
    });
  }, []);

  // Default to Light Mode on open, honoring saved user choice
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      themeMeta?.setAttribute('content', '#06070d');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'light');
      themeMeta?.setAttribute('content', '#f6f7fb');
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
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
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
            localPhoto={isOwnerAdmin ? localPhoto : ''}
            canEditPhoto={isOwnerAdmin}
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
              localPhoto={isOwnerAdmin ? localPhoto : ''}
              canEditPhoto={isOwnerAdmin}
              onLocalPhotoChange={handleLocalPhotoChange}
              onScrollTo={(sectionId) => {
                if (sectionId === 'projects') navigate('/projects');
                else if (sectionId === 'contact') navigate('/contact');
                else navigate(`/${sectionId}`);
              }}
            />

            {/* Subtle editorial marquee ribbon divider */}
            <div
              className="border-y border-slate-200/80 dark:border-white/[0.07] bg-white/50 dark:bg-[#070913]/80 overflow-hidden py-3.5 select-none"
              aria-hidden="true"
            >
              <div className="animate-marquee items-center gap-10 pr-10 text-xs sm:text-sm font-medium tracking-wide text-slate-500 dark:text-slate-400">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-10 shrink-0">
                    <span>Selected Works</span>
                    <span className="text-[#7c3aed]/50 dark:text-[#a78bfa]/50">·</span>
                    <span>Web Applications</span>
                    <span className="text-[#7c3aed]/50 dark:text-[#a78bfa]/50">·</span>
                    <span>Android App Builds</span>
                    <span className="text-[#7c3aed]/50 dark:text-[#a78bfa]/50">·</span>
                    <span>AI-Assisted Solutions</span>
                    <span className="text-[#7c3aed]/50 dark:text-[#a78bfa]/50">·</span>
                    <span>Custom Dashboards</span>
                    <span className="text-[#7c3aed]/50 dark:text-[#a78bfa]/50">·</span>
                    <span>Responsive Interfaces</span>
                    <span className="text-[#7c3aed]/50 dark:text-[#a78bfa]/50">·</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Honest portfolio snapshot (strictly real computed data) */}
            <section className="py-12 sm:py-14 border-b border-slate-200/80 dark:border-white/[0.07]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="space-y-1">
                    <p className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white tabular-nums">
                      {data.projects.length}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Showcased Projects
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white tabular-nums">
                      {data.services.length}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Services Offered
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white tabular-nums">
                      {
                        data.projects.filter(
                          (p) => p.status === 'Completed' || p.status === 'Active Build'
                        ).length
                      }
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Completed &amp; Active Builds
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white leading-tight pt-1">
                      WhatsApp &amp; Email
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Direct Project Inquiries
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Asymmetric Bento Featured Projects Showcase */}
            <section className="py-20 sm:py-24">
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

                {featuredProjects.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Lead Featured Project (Wide Bento Spotlight) */}
                    {(() => {
                      const lead = featuredProjects[0];
                      const leadPhotoCount = Array.from(
                        new Set([lead.thumbnailUrl, ...lead.gallery].filter(Boolean))
                      ).length;
                      return (
                        <Reveal className="lg:col-span-7 flex flex-col">
                          <article className="group h-full glass-panel rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#7c3aed]/45">
                            <button
                              type="button"
                              onClick={() => navigate(`/projects/${lead.slug}`)}
                              className="block w-full text-left cursor-pointer"
                              aria-label={`View ${lead.title}`}
                            >
                              <ProjectVisual
                                project={lead}
                                aspectClass="aspect-[16/10]"
                                imageClassName="group-hover:scale-[1.03]"
                              />
                            </button>
                            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                              <div className="space-y-2.5">
                                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                                  {lead.category} ·{' '}
                                  <span className="font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                                    {lead.status}
                                  </span>
                                  {leadPhotoCount > 1 && (
                                    <span className="tabular-nums">
                                      {' '}
                                      · {leadPhotoCount} photos
                                    </span>
                                  )}
                                </p>
                                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                  {lead.title}
                                </h3>
                                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                                  {lead.shortDescription}
                                </p>
                              </div>
                              <div className="pt-1">
                                <button
                                  type="button"
                                  onClick={() => navigate(`/projects/${lead.slug}`)}
                                  className="btn-electric inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold cursor-pointer"
                                >
                                  Explore Project Details
                                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </article>
                        </Reveal>
                      );
                    })()}

                    {/* Secondary Featured Projects stacked beside lead */}
                    <div className="lg:col-span-5 flex flex-col gap-6">
                      {featuredProjects.slice(1, 3).map((project, idx) => {
                        const totalPhotos = Array.from(
                          new Set([project.thumbnailUrl, ...project.gallery].filter(Boolean))
                        ).length;
                        return (
                          <Reveal key={project.id} delayMs={(idx + 1) * 60} className="flex-1 flex flex-col">
                            <article className="group h-full glass-panel rounded-2xl overflow-hidden flex flex-col sm:flex-row lg:flex-col xl:flex-row transition-all duration-200 hover:-translate-y-1 hover:border-[#7c3aed]/45">
                              <button
                                type="button"
                                onClick={() => navigate(`/projects/${project.slug}`)}
                                className="block w-full sm:w-44 lg:w-full xl:w-44 shrink-0 text-left cursor-pointer"
                                aria-label={`View ${project.title}`}
                              >
                                <ProjectVisual
                                  project={project}
                                  aspectClass="aspect-[4/3] sm:h-full lg:aspect-[16/9] xl:h-full xl:aspect-auto"
                                  imageClassName="group-hover:scale-105"
                                />
                              </button>
                              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                                <div className="space-y-1.5">
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {project.category} ·{' '}
                                    <span className="font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                                      {project.status}
                                    </span>
                                    {totalPhotos > 1 && (
                                      <span className="tabular-nums">
                                        {' '}
                                        · {totalPhotos} photos
                                      </span>
                                    )}
                                  </p>
                                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white leading-snug">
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
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Focused Services Preview with clean editorial numbering */}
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
                      <div className="group h-full glass-panel rounded-2xl p-6 flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#7c3aed]/45">
                        <div className="flex items-start justify-between gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/10 dark:bg-[#7c3aed]/20 text-[#6d28d9] dark:text-[#c4b5fd] flex items-center justify-center transition-colors group-hover:bg-[#6d28d9] group-hover:text-white">
                            <ServiceIcon iconKey={service.iconKey} className="w-5 h-5" />
                          </div>
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <h3 className="mt-5 font-display text-base font-semibold text-slate-950 dark:text-white">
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
