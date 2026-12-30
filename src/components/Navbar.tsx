import { useState, useEffect } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { buildWhatsAppHref } from '../lib/utils';

interface NavbarProps {
  ownerName: string;
  currentPath: string;
  whatsappUrl: string;
  email: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

const NAV_ITEMS = [
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'Skills', path: '/skills' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar({
  ownerName,
  currentPath,
  whatsappUrl,
  email,
  isDark,
  onToggleTheme,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const normalized = currentPath.replace(/\/+$/, '') || '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (path: string) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#f8f9fc]/92 dark:bg-[#06070d]/90 backdrop-blur-lg border-b border-slate-200/80 dark:border-white/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-3.5 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="font-display text-[15px] sm:text-lg font-semibold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#6d28d9] dark:hover:text-[#a78bfa] transition-colors"
        >
          {ownerName}
        </button>

        {/* Zone 2: 5 concise single-line text links with active route indicator */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              normalized === item.path ||
              (item.path === '/projects' && normalized.startsWith('/projects/'));
            return (
              <button
                key={item.path}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleLink(item.path)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:bg-[#7c3aed] dark:after:bg-[#a78bfa] after:transition-all after:duration-200 ${
                  isActive
                    ? 'text-slate-950 dark:text-white after:w-full'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white after:w-0 hover:after:w-full'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Direct Gmail, WhatsApp & theme icons + primary action on desktop, icons + menu on mobile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {email.trim() && (
            <a
              href={`mailto:${email.trim()}`}
              aria-label="Send an email via Gmail"
              title={`Email ${email.trim()}`}
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-colors shrink-0"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] fill-current"
                aria-hidden="true"
              >
                <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457Z" />
              </svg>
            </a>
          )}

          <a
            href={buildWhatsAppHref(whatsappUrl)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-colors shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] fill-current"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.46-8.42Zm-8.46 18.32h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.63-.24-.37a9.88 9.88 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.97-.94 1.17c-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37s-1.04 1.02-1.04 2.48 1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
            </svg>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-slate-700 dark:text-[#c4b5fd] bg-slate-200/70 dark:bg-white/[0.08] border border-slate-300/80 dark:border-white/15 hover:border-[#7c3aed]/60 dark:hover:border-[#a78bfa]/60 transition-colors shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 sm:w-[17px] sm:h-[17px]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 sm:w-[17px] sm:h-[17px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleLink('/contact')}
            className="btn-electric hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact Me
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-800 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200/80 dark:border-white/10 bg-[#f8f9fc] dark:bg-[#080a14] px-5 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleLink('/')}
            className={`w-full text-left py-3 px-2 text-base font-medium border-b border-slate-200/60 dark:border-white/5 transition-colors cursor-pointer ${
              normalized === '/'
                ? 'text-[#6d28d9] dark:text-[#a78bfa]'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            Home
          </button>
          {NAV_ITEMS.map((item) => {
            const isActive =
              normalized === item.path ||
              (item.path === '/projects' && normalized.startsWith('/projects/'));
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleLink(item.path)}
                className={`w-full text-left py-3 px-2 text-base font-medium border-b border-slate-200/60 dark:border-white/5 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#6d28d9] dark:text-[#a78bfa]'
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleLink('/admin')}
            className="w-full text-left py-3 px-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Admin Dashboard
          </button>
        </nav>
      )}
    </header>
  );
}
