import { ArrowUpRight, Lock } from 'lucide-react';
import { ContactSettings, ProfileSettings } from '../types/portfolio';
import { buildMailtoHref, buildWhatsAppHref, sanitizeSafeUrl } from '../lib/utils';

interface FooterProps {
  profile: ProfileSettings;
  contact: ContactSettings;
  onNavigate: (path: string, sectionId?: string) => void;
}

export function Footer({ profile, contact, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  const socialEntries = [
    { label: 'GitHub', href: sanitizeSafeUrl(profile.socialLinks.github, 300, false) },
    { label: 'LinkedIn', href: sanitizeSafeUrl(profile.socialLinks.linkedin, 300, false) },
    { label: 'Instagram', href: sanitizeSafeUrl(profile.socialLinks.instagram, 300, false) },
    { label: 'X', href: sanitizeSafeUrl(profile.socialLinks.x, 300, false) },
    { label: 'YouTube', href: sanitizeSafeUrl(profile.socialLinks.youtube, 300, false) },
  ].filter((entry) => Boolean(entry.href));

  return (
    <footer className="border-t border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#05060b]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-white/10">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {profile.name}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              {profile.tagline}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              Navigation
            </p>
            <div className="flex flex-col items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
              {[
                { label: 'Home', path: '/' },
                { label: 'About', path: '/about' },
                { label: 'Services', path: '/services' },
                { label: 'Projects', path: '/projects' },
                { label: 'Skills', path: '/skills' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">
              Direct Contact
            </p>
            <div className="flex flex-col items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
              <a
                href={buildWhatsAppHref(contact.whatsappUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                WhatsApp: {contact.whatsappNumber}
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={buildMailtoHref(contact.email)}
                className="inline-flex items-center gap-1.5 hover:text-slate-950 dark:hover:text-white transition-colors break-all"
              >
                {contact.email}
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {socialEntries.length > 0 && (
              <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                {socialEntries.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#6d28d9] dark:hover:text-[#a78bfa] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Owner Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
