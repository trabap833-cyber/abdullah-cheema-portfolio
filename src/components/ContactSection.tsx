import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { ContactSettings, VALIDATION_LIMITS } from '../types/portfolio';
import { submitContactInquiry } from '../lib/portfolioService';
import { isFirebaseConfigured } from '../lib/firebase';
import { buildMailtoHref, buildWhatsAppHref } from '../lib/utils';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  contact: ContactSettings;
  isPage?: boolean;
}

export function ContactSection({ contact, isPage = false }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<
    | { type: 'idle' }
    | { type: 'sent'; text: string }
    | { type: 'unconfigured' }
    | { type: 'error'; text: string }
  >({ type: 'idle' });

  const hasLiveBackend = isFirebaseConfigured;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: 'idle' });
    const result = await submitContactInquiry({ name, email, message });
    setSubmitting(false);

    if (result.status === 'sent') {
      setName('');
      setEmail('');
      setMessage('');
      setFeedback({
        type: 'sent',
        text: 'Your message has been saved securely for Abdullah Cheema. Expect a reply via email.',
      });
    } else if (result.status === 'unconfigured') {
      setFeedback({ type: 'unconfigured' });
    } else {
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const prefilledText = message.trim()
    ? `Hi ${contact.name}, my name is ${name.trim() || 'a visitor'} (${email.trim() || 'no email provided'}).\n\n${message.trim()}`
    : `Hi ${contact.name}, I would like to discuss a project idea.`;

  return (
    <section
      id="contact"
      className={isPage ? 'pt-28 pb-20 sm:pt-32 sm:pb-28 min-h-[82vh]' : 'py-20 sm:py-28 scroll-mt-16'}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Direct contact options (WhatsApp ONLY for phone contact + Email) */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <p className="text-sm font-medium text-[#6d28d9] dark:text-[#a78bfa]">
                  Get in Touch
                </p>
                {isPage ? (
                  <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] [text-wrap:balance]">
                    Let&apos;s turn your idea into a working product
                  </h1>
                ) : (
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                    Let&apos;s turn your idea into a working product
                  </h2>
                )}
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Reach out directly to discuss a website, Android app, AI-assisted
                  tool, or custom dashboard project.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                {/* Identity row */}
                <div className="pb-4 border-b border-slate-200 dark:border-white/10">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Name</p>
                  <p className="mt-1 font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {contact.name}
                  </p>
                </div>

                {/* WhatsApp ONLY (no regular tel: phone call button) */}
                <div className="pb-4 border-b border-slate-200 dark:border-white/10">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    WhatsApp Only
                  </p>
                  <p className="mt-1 font-mono text-base tabular-nums text-slate-900 dark:text-slate-100">
                    {contact.whatsappNumber}
                  </p>
                  <a
                    href={buildWhatsAppHref(contact.whatsappUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Message on WhatsApp
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>

                {/* Email option */}
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                  <p className="mt-1 text-base text-slate-900 dark:text-slate-100 break-all">
                    {contact.email}
                  </p>
                  <a
                    href={buildMailtoHref(contact.email, 'Project Inquiry')}
                    className="mt-3 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-white text-sm font-semibold border border-slate-300/80 dark:border-white/14 hover:border-[#7c3aed]/60 dark:hover:border-[#a78bfa]/60 transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    Send Email
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Honest Contact Form */}
            <div className="lg:col-span-7">
              <div className="glass-panel rounded-2xl p-6 sm:p-8">
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  Send a Project Message
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {hasLiveBackend
                    ? 'Fill out the form below to send an inquiry directly to Abdullah Cheema.'
                    : 'Draft your message below to open it in WhatsApp or your email app.'}
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.contactNameMax}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Ali Hassan"
                        className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/12 focus:border-[#7c3aed] dark:focus:border-[#a78bfa] focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={VALIDATION_LIMITS.contactEmailMax}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/12 focus:border-[#7c3aed] dark:focus:border-[#a78bfa] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Project Details
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      maxLength={VALIDATION_LIMITS.contactMessageMax}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe what you want to build, timeline, or goals..."
                      className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-white/12 focus:border-[#7c3aed] dark:focus:border-[#a78bfa] focus:outline-none transition-colors resize-y"
                    />
                  </div>

                  {/* Honest feedback states — zero fake success messages */}
                  {feedback.type === 'sent' && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-sm text-emerald-900 dark:text-emerald-200"
                    >
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  {feedback.type === 'error' && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-sm text-rose-900 dark:text-rose-200"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  {feedback.type === 'unconfigured' && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-sm text-amber-950 dark:text-amber-200 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                        <p>
                          Form submission was <strong>not sent</strong> because Firebase
                          Firestore is not currently configured. Send your drafted message
                          directly below:
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2.5 pl-6">
                        <a
                          href={buildWhatsAppHref(contact.whatsappUrl, prefilledText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6d28d9] text-white text-xs font-semibold hover:bg-[#5b21b6] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Send Draft on WhatsApp
                        </a>
                        <a
                          href={buildMailtoHref(
                            contact.email,
                            `Project Inquiry from ${name.trim() || 'Portfolio Visitor'}`,
                            message.trim()
                          )}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-white/10 text-slate-900 dark:text-white text-xs font-semibold border border-slate-300 dark:border-white/15 hover:border-[#7c3aed]/50 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          Open Draft in Email
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      {submitting
                        ? 'Sending...'
                        : hasLiveBackend
                        ? 'Send Message'
                        : 'Prepare & Submit Inquiry'}
                    </button>

                    {!hasLiveBackend && (
                      <a
                        href={buildWhatsAppHref(contact.whatsappUrl, prefilledText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-100 text-sm font-medium hover:bg-slate-200 dark:hover:bg-white/[0.12] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        Continue on WhatsApp
                      </a>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
