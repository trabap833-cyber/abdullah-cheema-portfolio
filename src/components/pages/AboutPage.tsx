import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, Trash2 } from 'lucide-react';
import { ProfileSettings } from '../../types/portfolio';
import { compressImageFileToDataUrl } from '../../lib/utils';
import { Reveal } from '../Reveal';

interface AboutPageProps {
  profile: ProfileSettings;
  localPhoto: string;
  canEditPhoto: boolean;
  onLocalPhotoChange: (dataUrl: string) => void;
  onNavigate: (path: string) => void;
}

export function AboutPage({
  profile,
  localPhoto,
  canEditPhoto,
  onLocalPhotoChange,
  onNavigate,
}: AboutPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState('');
  const [photoFailed, setPhotoFailed] = useState(false);
  const displayedPhoto = localPhoto || profile.photoUrl;

  useEffect(() => {
    setPhotoFailed(false);
  }, [displayedPhoto]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 640, 0.82, 140000);
      onLocalPhotoChange(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to load image.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <article className="pt-28 pb-20 sm:pt-32 sm:pb-28 min-h-[82vh]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Intro split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
              About Me
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] [text-wrap:balance]">
              Turning ideas into practical, modern digital products
            </h1>
            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-[68ch]">
              {profile.bio}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/projects')}
                className="btn-electric inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold cursor-pointer"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-white text-sm font-semibold border border-slate-300/80 dark:border-white/14 hover:border-[#7c3aed]/60 transition-colors cursor-pointer"
              >
                Start a Conversation
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-panel rounded-2xl p-4 sm:p-5">
              <div className="aspect-[4/4] rounded-xl overflow-hidden bg-gradient-to-br from-[#0b1022] via-[#101631] to-[#1e123e] flex items-center justify-center">
                {displayedPhoto && !photoFailed ? (
                  <img
                    src={displayedPhoto}
                    alt={`${profile.name} portrait`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  <div className="text-center p-8">
                    <div className="w-24 h-24 mx-auto rounded-2xl border border-white/15 bg-white/[0.05] flex items-center justify-center">
                      <span className="font-display text-4xl font-bold text-white">
                        AC
                      </span>
                    </div>
                    <p className="mt-4 font-display text-lg font-medium text-white">
                      {profile.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-300/80">{profile.title}</p>
                  </div>
                )}
              </div>

              {canEditPhoto && (
                <>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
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
                        Owner only
                      </span>
                    )}
                  </div>

                  {uploadError && (
                    <p className="mt-2 text-xs text-rose-600 dark:text-rose-400" role="alert">
                      {uploadError}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Core approach */}
        <Reveal>
          <section className="pt-12 border-t border-slate-200 dark:border-white/10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mb-10">
              How I approach every project
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '01',
                  title: 'Clarity Before Complexity',
                  text: 'Every website or app starts with a clear goal—making navigation effortless and presenting information so visitors understand it within seconds.',
                },
                {
                  num: '02',
                  title: 'Creative Problem-Solving',
                  text: 'Combining modern development practices with AI-assisted iteration to move smoothly from early concepts to working, testable interfaces.',
                },
                {
                  num: '03',
                  title: 'Built to Maintain',
                  text: 'Clean, component-based code and structured data models keep projects responsive across phones, tablets, and desktops while staying simple to update.',
                },
              ].map((item) => (
                <div key={item.num} className="glass-panel rounded-2xl p-6 space-y-3">
                  <span className="font-mono text-xs text-[#6d28d9] dark:text-[#a78bfa] tabular-nums">
                    {item.num}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Specializations */}
        <Reveal>
          <section className="pt-12 border-t border-slate-200 dark:border-white/10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mb-6">
              Focus Areas
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-slate-200 dark:border-white/10">
              {profile.specializations.map((spec, idx) => (
                <div
                  key={spec}
                  className="py-4 px-2 border-b border-slate-200 dark:border-white/10 flex items-baseline justify-between gap-4"
                >
                  <span className="text-base font-medium text-slate-900 dark:text-slate-100">
                    {spec}
                  </span>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      </div>
    </article>
  );
}
