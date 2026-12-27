import { useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  CalendarCheck,
  Camera,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';
import { ProfileSettings } from '../types/portfolio';
import { compressImageFileToDataUrl } from '../lib/utils';

interface HeroSectionProps {
  profile: ProfileSettings;
  localPhoto: string;
  onLocalPhotoChange: (dataUrl: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onScrollTo: (sectionId: string) => void;
}

const HERO_BACKDROP = '/src/assets/images/hero_obsidian_studio_1798350069015.jpg';

export function HeroSection({
  profile,
  localPhoto,
  onLocalPhotoChange,
  isDark,
  onToggleTheme,
  onScrollTo,
}: HeroSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState('');
  const [backdropFailed, setBackdropFailed] = useState(false);

  const displayedPhoto = localPhoto || profile.photoUrl;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 720, 0.86);
      onLocalPhotoChange(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to load image.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <section
      id="top"
      className="relative min-h-[92vh] flex flex-col justify-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Subtle architectural dark backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {!backdropFailed && (
          <img
            src={HERO_BACKDROP}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="w-full h-full object-cover opacity-[0.07] dark:opacity-[0.38] scale-105"
          />
        )}
        {/* Atmospheric navy & electric purple aura layers (compositor-only transforms) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#f8f9fc]/92 via-[#f4f6fc]/88 to-[#f8f9fc] dark:from-[#06070d]/82 dark:via-[#070a16]/76 dark:to-[#06070d]" />
        <div className="animate-drift-slow absolute -top-24 -left-20 w-[34rem] h-[34rem] rounded-full bg-[#7c3aed]/12 dark:bg-[#7c3aed]/22 blur-[110px]" />
        <div className="animate-drift-reverse absolute -bottom-24 -right-24 w-[32rem] h-[32rem] rounded-full bg-[#1d4ed8]/10 dark:bg-[#1e3a8a]/30 blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto w-full px-5 sm:px-8">
        {/* Clean hero top utility row: availability indicator & dark/light toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 sm:mb-12 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            <CalendarCheck
              className="w-4 h-4 text-[#6d28d9] dark:text-[#a78bfa] shrink-0"
              aria-hidden="true"
            />
            <span>{profile.availabilityText}</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-white/[0.06] border border-slate-200/90 dark:border-white/12 hover:border-[#7c3aed]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#c4b5fd]" aria-hidden="true" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#6d28d9]" aria-hidden="true" />
                Dark Mode
              </>
            )}
          </button>
        </div>

        {/* Balanced split-screen hero grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left: Typographic hierarchy & primary actions */}
          <div className="lg:col-span-7 flex flex-col justify-center animate-fade-in-up">
            <p className="text-sm sm:text-base font-medium text-[#6d28d9] dark:text-[#a78bfa] mb-3 tracking-wide">
              {profile.title}
            </p>

            <h1 className="font-display font-extrabold tracking-tight leading-[1.02] text-[clamp(2.85rem,6.4vw,4.9rem)] [text-wrap:balance] hero-name-gradient pb-1">
              {profile.name}
            </h1>

            <p className="mt-4 text-xl sm:text-2xl font-display font-semibold text-slate-800 dark:text-slate-100 leading-snug max-w-2xl [text-wrap:balance]">
              &ldquo;{profile.tagline}&rdquo;
            </p>

            <p className="mt-5 text-base text-slate-600 dark:text-slate-300/95 leading-relaxed max-w-xl">
              Crafting modern websites, Android applications, AI-assisted solutions,
              and custom software built with focus, creativity, and reliable structure.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onScrollTo('projects')}
                className="btn-electric inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                View My Projects
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onScrollTo('contact')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/90 dark:bg-white/[0.06] text-slate-900 dark:text-white text-sm font-semibold border border-slate-300/80 dark:border-indigo-200/18 hover:border-[#7c3aed]/60 dark:hover:border-[#a78bfa]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Contact Me
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right: Dedicated Profile Photo Area with working upload */}
          <div className="lg:col-span-5 flex flex-col animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <div className="glass-panel rounded-2xl p-4 sm:p-5 flex-1 flex flex-col justify-between min-h-[360px] lg:min-h-[420px]">
              <div className="relative flex-1 rounded-xl overflow-hidden bg-gradient-to-br from-[#0b1022] via-[#101631] to-[#1e123e] min-h-[270px] flex items-center justify-center">
                {displayedPhoto ? (
                  <img
                    src={displayedPhoto}
                    alt={`${profile.name} portrait`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center select-none">
                    <div
                      className="absolute inset-0 opacity-40"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 30% 25%, rgba(139,92,246,0.45), transparent 55%), radial-gradient(circle at 75% 75%, rgba(30,64,175,0.45), transparent 55%)',
                      }}
                      aria-hidden="true"
                    />
                    <div className="relative w-28 h-28 rounded-2xl border border-white/15 bg-white/[0.05] backdrop-blur-sm flex items-center justify-center">
                      <span className="font-display text-5xl font-bold tracking-tight text-white">
                        AC
                      </span>
                    </div>
                    <p className="relative mt-5 font-display text-lg font-medium text-white/95">
                      {profile.name}
                    </p>
                    <p className="relative mt-1 text-xs text-slate-300/80 max-w-[210px]">
                      Upload a portrait photo to personalize this frame
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                  aria-label="Upload profile photo"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  {displayedPhoto ? 'Change Photo' : 'Upload My Picture'}
                </button>

                {localPhoto ? (
                  <button
                    type="button"
                    onClick={() => onLocalPhotoChange('')}
                    aria-label="Remove uploaded photo"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Saved in this browser
                  </span>
                )}
              </div>

              {uploadError && (
                <p className="mt-2 text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {uploadError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Full-width quiet specialization ribbon below the split */}
        <div className="mt-14 pt-6 border-t border-slate-200/80 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {profile.specializations.slice(0, 6).map((spec, idx) => (
              <span key={spec} className="inline-flex items-center gap-4">
                {idx > 0 && (
                  <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                )}
                <span>{spec}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
