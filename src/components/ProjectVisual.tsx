import { useState } from 'react';
import { ProjectItem } from '../types/portfolio';

interface ProjectVisualProps {
  project: ProjectItem;
  className?: string;
  aspectClass?: string;
  imageClassName?: string;
}

/**
 * Renders a project's high-resolution image with a zero-broken-image fallback,
 * or a bespoke editorial SVG composition for projects without uploaded photography.
 */
export function ProjectVisual({
  project,
  className = '',
  aspectClass = 'aspect-[4/3]',
  imageClassName = '',
}: ProjectVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (project.thumbnailUrl && !imageFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#0b0f1c] ${aspectClass} ${className}`}
      >
        <img
          src={project.thumbnailUrl}
          alt={`${project.title} preview`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${imageClassName}`}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070d]/55 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0b0f1c] ${aspectClass} ${className}`}
    >
      <BespokeProjectArtwork visualKey={project.visualKey} title={project.title} />
    </div>
  );
}

function BespokeProjectArtwork({
  visualKey,
  title,
}: {
  visualKey: ProjectItem['visualKey'];
  title: string;
}) {
  if (visualKey === 'birthday-reminder') {
    return (
      <div className="w-full h-full relative bg-gradient-to-br from-[#0e1326] via-[#121633] to-[#21133e] flex items-center justify-center p-6">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-label={`${title} conceptual visual`}
        >
          <defs>
            <linearGradient id="brCard" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1c2345" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#10152a" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="brGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          <circle cx="310" cy="60" r="95" fill="#7c3aed" fillOpacity="0.14" />
          <circle cx="90" cy="240" r="80" fill="#38bdf8" fillOpacity="0.08" />
          {/* Calendar card */}
          <rect
            x="64"
            y="48"
            width="272"
            height="204"
            rx="18"
            fill="url(#brCard)"
            stroke="#ffffff"
            strokeOpacity="0.12"
            strokeWidth="1.2"
          />
          <rect x="64" y="48" width="272" height="44" rx="18" fill="#1e2449" />
          <rect x="64" y="74" width="272" height="18" fill="#1e2449" />
          <rect x="116" y="38" width="8" height="22" rx="4" fill="#a78bfa" />
          <rect x="276" y="38" width="8" height="22" rx="4" fill="#a78bfa" />
          <rect x="92" y="66" width="84" height="8" rx="4" fill="#e2e8f0" fillOpacity="0.82" />
          <circle cx="304" cy="70" r="6" fill="url(#brGlow)" />
          {/* Timeline rows */}
          <rect x="90" y="114" width="44" height="36" rx="8" fill="#7c3aed" fillOpacity="0.28" stroke="#8b5cf6" strokeOpacity="0.45" />
          <rect x="148" y="120" width="128" height="8" rx="4" fill="#f8fafc" fillOpacity="0.85" />
          <rect x="148" y="136" width="76" height="6" rx="3" fill="#94a3b8" fillOpacity="0.55" />

          <rect x="90" y="164" width="44" height="36" rx="8" fill="#ffffff" fillOpacity="0.06" stroke="#ffffff" strokeOpacity="0.12" />
          <rect x="148" y="170" width="108" height="8" rx="4" fill="#e2e8f0" fillOpacity="0.72" />
          <rect x="148" y="186" width="90" height="6" rx="3" fill="#94a3b8" fillOpacity="0.45" />

          <rect x="90" y="214" width="220" height="18" rx="6" fill="#ffffff" fillOpacity="0.04" />
          <rect x="98" y="220" width="104" height="6" rx="3" fill="#a78bfa" fillOpacity="0.6" />
        </svg>
      </div>
    );
  }

  if (visualKey === 'ms-lassani') {
    return (
      <div className="w-full h-full relative bg-gradient-to-br from-[#081022] via-[#0e1934] to-[#1a153a] flex items-center justify-center p-6">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-label={`${title} conceptual visual`}
        >
          <defs>
            <pattern id="gridVti" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="#94a3b8"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </pattern>
            <linearGradient id="archAccent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#gridVti)" />
          <circle cx="200" cy="140" r="105" fill="#4f46e5" fillOpacity="0.12" />
          {/* Architectural institute pillars */}
          <rect x="74" y="218" width="252" height="12" rx="3" fill="#1e293b" stroke="#64748b" strokeOpacity="0.35" />
          <rect x="92" y="206" width="216" height="10" rx="2" fill="#273255" />
          <polygon points="200,56 312,110 88,110" fill="url(#archAccent)" stroke="#a78bfa" strokeOpacity="0.5" strokeWidth="1.2" />
          <rect x="96" y="114" width="208" height="10" rx="2" fill="#334155" fillOpacity="0.8" />
          {/* Columns */}
          <rect x="112" y="128" width="20" height="76" rx="2" fill="#cbd5e1" fillOpacity="0.16" stroke="#94a3b8" strokeOpacity="0.25" />
          <rect x="164" y="128" width="20" height="76" rx="2" fill="#cbd5e1" fillOpacity="0.16" stroke="#94a3b8" strokeOpacity="0.25" />
          <rect x="216" y="128" width="20" height="76" rx="2" fill="#cbd5e1" fillOpacity="0.16" stroke="#94a3b8" strokeOpacity="0.25" />
          <rect x="268" y="128" width="20" height="76" rx="2" fill="#cbd5e1" fillOpacity="0.16" stroke="#94a3b8" strokeOpacity="0.25" />
          <circle cx="200" cy="88" r="9" fill="#f8fafc" fillOpacity="0.8" />
        </svg>
      </div>
    );
  }

  if (visualKey === 'my-ai-assistant') {
    return (
      <div className="w-full h-full relative bg-gradient-to-br from-[#070914] via-[#11122e] to-[#231247] flex items-center justify-center p-6">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-label={`${title} conceptual visual`}
        >
          <defs>
            <radialGradient id="aiCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.7" />
              <stop offset="55%" stopColor="#6d28d9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#06070d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="150" r="120" fill="url(#aiCore)" />
          <circle cx="200" cy="150" r="84" fill="none" stroke="#a78bfa" strokeOpacity="0.22" strokeWidth="1" />
          <circle cx="200" cy="150" r="56" fill="none" stroke="#818cf8" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 6" />
          <circle cx="200" cy="150" r="24" fill="#7c3aed" fillOpacity="0.38" stroke="#c4b5fd" strokeOpacity="0.85" strokeWidth="1.5" />
          {/* Orbiting quiet UI nodes */}
          <rect x="44" y="84" width="108" height="28" rx="10" fill="#0f172a" fillOpacity="0.85" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="58" y="95" width="68" height="6" rx="3" fill="#cbd5e1" fillOpacity="0.75" />
          <rect x="248" y="188" width="112" height="32" rx="10" fill="#0f172a" fillOpacity="0.85" stroke="#a78bfa" strokeOpacity="0.38" />
          <rect x="262" y="201" width="76" height="6" rx="3" fill="#e9d5ff" fillOpacity="0.85" />
          <line x1="152" y1="98" x2="180" y2="132" stroke="#a78bfa" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="220" y1="168" x2="248" y2="200" stroke="#a78bfa" strokeOpacity="0.4" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  // Fallback geometric visual for custom newly added projects without a screenshot
  const initials = title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="w-full h-full relative bg-gradient-to-br from-[#0a0f1f] via-[#10162f] to-[#1e123c] flex flex-col items-center justify-center p-8 text-center">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, rgba(124,58,237,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(56,189,248,0.22), transparent 50%)',
        }}
        aria-hidden="true"
      />
      <span className="relative font-display text-4xl font-semibold tracking-tight text-white/90">
        {initials || 'AC'}
      </span>
      <span className="relative mt-2 text-xs text-slate-300/80 max-w-[200px] truncate">
        {title}
      </span>
    </div>
  );
}
