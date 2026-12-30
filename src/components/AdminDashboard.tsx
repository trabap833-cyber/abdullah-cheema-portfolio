import { FormEvent, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Inbox,
  KeyRound,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ContactMessageItem,
  ContactSettings,
  PROJECT_STATUSES,
  PortfolioData,
  ProfileSettings,
  ProjectItem,
  ProjectStatus,
  ProjectVisualKey,
  ServiceIconKey,
  ServiceItem,
} from '../types/portfolio';
import {
  CONFIGURED_ADMIN_EMAIL,
  auth,
  isAuthorizedAdminUser,
  isFirebaseConfigured,
  refreshAdminUser,
  sendAdminVerificationEmail,
  signInAdminWithEmail,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import {
  clearLocalPreviewData,
  deleteMessageInFirestore,
  deleteProjectInFirestore,
  deleteServiceInFirestore,
  loadContactMessagesFromFirestore,
  markMessageReadInFirestore,
  sanitizeProjectForSave,
  saveContactInFirestore,
  saveProfileInFirestore,
  seedInitialContentToFirestore,
  upsertProjectInFirestore,
  upsertServiceInFirestore,
  writeLocalPreviewData,
} from '../lib/portfolioService';
import { buildMailtoHref, compressImageFileToDataUrl, slugify } from '../lib/utils';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolio';
import { ProjectVisual } from './ProjectVisual';

interface AdminDashboardProps {
  data: PortfolioData;
  dataSource: 'firebase' | 'local-preview' | 'default';
  onDataChange: (next: PortfolioData, source: 'firebase' | 'local-preview' | 'default') => void;
  onNavigate: (path: string, sectionId?: string) => void;
}

type AdminTab = 'projects' | 'services' | 'profile' | 'contact' | 'inbox';

const ICON_OPTIONS: { value: ServiceIconKey; label: string }[] = [
  { value: 'globe', label: 'Globe (Web)' },
  { value: 'smartphone', label: 'Smartphone (Android)' },
  { value: 'sparkles', label: 'Sparkles (AI)' },
  { value: 'code', label: 'Code (Vibe Coding)' },
  { value: 'layers', label: 'Layers (Custom Software)' },
  { value: 'layout-dashboard', label: 'Dashboard' },
  { value: 'database', label: 'Database' },
  { value: 'monitor-smartphone', label: 'Responsive' },
];

const VISUAL_KEY_OPTIONS: { value: ProjectVisualKey; label: string }[] = [
  { value: 'custom', label: 'Minimal Monogram' },
  { value: 'noor-ul-quran', label: 'Noor-ul-Quran' },
  { value: 'birthday-reminder', label: 'Birthday Reminder Graphic' },
  { value: 'big-bite-pizza', label: 'Big Bite Pizza' },
  { value: 'maroot-aims', label: 'Maroot AIMS Academy' },
  { value: 'ms-lassani', label: 'Vocational Institute Graphic' },
  { value: 'swiftdrop', label: 'SwiftDrop Delivery' },
  { value: 'my-ai-assistant', label: 'AI Assistant Graphic' },
  { value: 'open-world-game', label: 'Open World Game' },
];

function emptyProject(order: number): ProjectItem {
  return {
    id: '',
    slug: '',
    title: '',
    category: 'Web Application',
    shortDescription: '',
    overview: '',
    status: 'In Development',
    technologies: [],
    features: [],
    developmentDetails: '',
    thumbnailUrl: '',
    visualKey: 'custom',
    gallery: [],
    liveUrl: '',
    order,
  };
}

export function AdminDashboard({
  data,
  dataSource,
  onDataChange,
  onNavigate,
}: AdminDashboardProps) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [localPreviewActive, setLocalPreviewActive] = useState(
    !isFirebaseConfigured && dataSource === 'local-preview'
  );
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const [tab, setTab] = useState<AdminTab>('projects');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [techText, setTechText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const thumbFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const profilePhotoRef = useRef<HTMLInputElement>(null);

  // Service editor state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [confirmDeleteServiceId, setConfirmDeleteServiceId] = useState<string | null>(null);

  // Profile & Contact drafts
  const [profileDraft, setProfileDraft] = useState<ProfileSettings>(data.profile);
  const [skillsText, setSkillsText] = useState(data.profile.skills.join('\n'));
  const [contactDraft, setContactDraft] = useState<ContactSettings>(data.contact);

  // Inbox state (Firestore only)
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    setProfileDraft(data.profile);
    setSkillsText(data.profile.skills.join('\n'));
    setContactDraft(data.contact);
  }, [data.profile, data.contact]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isCloudAdmin = isFirebaseConfigured && isAuthorizedAdminUser(authUser);
  const hasWorkspaceAccess = isCloudAdmin || (!isFirebaseConfigured && localPreviewActive);

  const unreadCount = messages.filter((m) => !m.read).length;

  const fetchInboxMessages = async (showError = false) => {
    if (!isCloudAdmin) return;
    setMessagesLoading(true);
    try {
      const list = await loadContactMessagesFromFirestore();
      setMessages(list);
    } catch (err) {
      if (showError || tab === 'inbox') {
        setNotice({
          type: 'err',
          text: err instanceof Error ? err.message : 'Could not load inbox messages.',
        });
      }
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    if (!isCloudAdmin) return;
    fetchInboxMessages(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCloudAdmin, tab]);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const formatAuthError = (err: unknown, fallback: string) => {
    const raw = err instanceof Error ? err.message : fallback;
    if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password') || raw.includes('auth/user-not-found')) {
      return `Invalid email or password. Make sure ${CONFIGURED_ADMIN_EMAIL} is added under Firebase Console → Authentication → Users with this exact password, OR use "Continue with Google" above.`;
    }
    if (raw.includes('auth/unauthorized-domain')) {
      return 'This preview domain is not yet allowed. Add it in Firebase Console → Authentication → Settings → Authorized domains.';
    }
    if (raw.includes('auth/operation-not-allowed')) {
      return 'This sign-in method is disabled. Enable it in Firebase Console → Authentication → Sign-in method.';
    }
    if (raw.includes('auth/popup-blocked')) {
      return 'Sign-in popup was blocked by the browser. Allow popups for this site and try again.';
    }
    return raw;
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInAdminWithGoogle();
      if (!isAuthorizedAdminUser(cred.user)) {
        await signOutAdmin();
        setAuthError(
          `Signed-in account (${cred.user.email || 'unknown'}) is not the authorized verified admin (${CONFIGURED_ADMIN_EMAIL}).`
        );
      }
    } catch (err) {
      setAuthError(formatAuthError(err, 'Google sign-in failed.'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      const cred = await signInAdminWithEmail(emailInput, passwordInput);
      const emailMatches =
        cred.user.email?.toLowerCase() === CONFIGURED_ADMIN_EMAIL;
      if (!emailMatches) {
        await signOutAdmin();
        setAuthError(
          `Only ${CONFIGURED_ADMIN_EMAIL} is authorized to access this dashboard.`
        );
      } else if (!cred.user.emailVerified) {
        // Keep signed in so user can send & verify their email in one click
        setAuthUser(cred.user);
      }
    } catch (err) {
      setAuthError(formatAuthError(err, 'Invalid email or password.'));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendVerification = async () => {
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      await sendAdminVerificationEmail();
      setVerificationSent(true);
      setAuthInfo(
        `Verification link sent to ${authUser?.email || CONFIGURED_ADMIN_EMAIL}. Open your Gmail (check Spam too), click the link, then tap "I've Verified — Continue".`
      );
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Could not send verification email right now.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      const refreshed = await refreshAdminUser();
      if (refreshed) {
        setAuthUser(refreshed);
        if (!refreshed.emailVerified) {
          setAuthInfo(
            'Still unverified. Make sure you clicked the link in your email inbox first, then tap again.'
          );
        }
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Could not check verification status.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const openNewProject = () => {
    const next = emptyProject(data.projects.length + 1);
    setEditingProject(next);
    setIsNewProject(true);
    setTechText('');
    setFeaturesText('');
    setGalleryUrlInput('');
  };

  const openEditProject = (project: ProjectItem) => {
    setEditingProject({ ...project, gallery: [...project.gallery] });
    setIsNewProject(false);
    setTechText(project.technologies.join(', '));
    setFeaturesText(project.features.join('\n'));
    setGalleryUrlInput('');
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (!editingProject.title.trim()) {
      showNotice('err', 'Project title is required.');
      return;
    }

    const baseId = editingProject.id || slugify(editingProject.title);
    const prepared = sanitizeProjectForSave({
      ...editingProject,
      id: baseId,
      slug: editingProject.slug || slugify(editingProject.title),
      technologies: techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    });

    // Guard against huge embedded data URIs exceeding Firestore limits
    if (
      prepared.thumbnailUrl.startsWith('data:image/') &&
      prepared.thumbnailUrl.length > 200000
    ) {
      showNotice(
        'err',
        'Thumbnail image is too large. Please pick a smaller photo from your gallery.'
      );
      return;
    }

    setBusy(true);
    try {
      if (isCloudAdmin) {
        const saved = await upsertProjectInFirestore(prepared, isNewProject);
        const nextProjects = isNewProject
          ? [...data.projects.filter((p) => p.id !== saved.id), saved]
          : data.projects.map((p) => (p.id === saved.id ? saved : p));
        nextProjects.sort((a, b) => a.order - b.order);
        onDataChange({ ...data, projects: nextProjects }, 'firebase');
        showNotice('ok', `Saved "${saved.title}" to Firestore.`);
      } else {
        const nextProjects = isNewProject
          ? [...data.projects.filter((p) => p.id !== prepared.id), prepared]
          : data.projects.map((p) => (p.id === prepared.id ? prepared : p));
        nextProjects.sort((a, b) => a.order - b.order);
        const nextData = { ...data, projects: nextProjects };
        writeLocalPreviewData(nextData);
        onDataChange(nextData, 'local-preview');
        showNotice('ok', `Saved "${prepared.title}" in local browser preview.`);
      }
      setEditingProject(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save project.';
      const hasEmbeddedImage =
        prepared.thumbnailUrl.startsWith('data:image/') ||
        prepared.gallery.some((g) => g.startsWith('data:image/'));
      if (hasEmbeddedImage && msg.toLowerCase().includes('permission')) {
        showNotice(
          'err',
          'Publish the updated firestore.rules in Firebase Console once to allow direct gallery photo uploads.'
        );
      } else {
        showNotice('err', msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    setBusy(true);
    try {
      if (isCloudAdmin) {
        await deleteProjectInFirestore(projectId);
        onDataChange(
          { ...data, projects: data.projects.filter((p) => p.id !== projectId) },
          'firebase'
        );
        showNotice('ok', 'Project deleted from Firestore.');
      } else {
        const nextData = {
          ...data,
          projects: data.projects.filter((p) => p.id !== projectId),
        };
        writeLocalPreviewData(nextData);
        onDataChange(nextData, 'local-preview');
        showNotice('ok', 'Project removed from local preview.');
      }
      setConfirmDeleteProjectId(null);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setBusy(false);
    }
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    try {
      const url = await compressImageFileToDataUrl(file, 860, 0.82, 150000);
      setEditingProject({ ...editingProject, thumbnailUrl: url });
      showNotice('ok', 'Photo loaded from gallery. Click "Save Project" to publish.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Could not load image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !editingProject) return;
    const remainingSlots = Math.max(0, 8 - editingProject.gallery.length);
    if (remainingSlots === 0) {
      showNotice('err', 'Gallery already has the maximum of 8 screenshots.');
      e.target.value = '';
      return;
    }
    try {
      const picked = files.slice(0, remainingSlots);
      const urls = await Promise.all(
        picked.map((file) => compressImageFileToDataUrl(file, 780, 0.78, 90000))
      );
      setEditingProject((prev) =>
        prev ? { ...prev, gallery: [...prev.gallery, ...urls].slice(0, 8) } : prev
      );
      showNotice(
        'ok',
        `${urls.length} photo${urls.length === 1 ? '' : 's'} added from gallery. Click "Save Project" to publish.`
      );
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Could not load image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService || !editingService.title.trim()) return;
    const clean: ServiceItem = {
      ...editingService,
      id: editingService.id || slugify(editingService.title),
      title: editingService.title.trim(),
      description: editingService.description.trim(),
    };
    setBusy(true);
    try {
      if (isCloudAdmin) {
        await upsertServiceInFirestore(clean);
      }
      const exists = data.services.some((s) => s.id === clean.id);
      const nextServices = exists
        ? data.services.map((s) => (s.id === clean.id ? clean : s))
        : [...data.services, clean];
      nextServices.sort((a, b) => a.order - b.order);
      const nextData = { ...data, services: nextServices };
      if (!isCloudAdmin) writeLocalPreviewData(nextData);
      onDataChange(nextData, isCloudAdmin ? 'firebase' : 'local-preview');
      setEditingService(null);
      showNotice('ok', `Service "${clean.title}" saved.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Could not save service.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    setBusy(true);
    try {
      if (isCloudAdmin) {
        await deleteServiceInFirestore(serviceId);
      }
      const nextData = {
        ...data,
        services: data.services.filter((s) => s.id !== serviceId),
      };
      if (!isCloudAdmin) writeLocalPreviewData(nextData);
      onDataChange(nextData, isCloudAdmin ? 'firebase' : 'local-preview');
      setConfirmDeleteServiceId(null);
      showNotice('ok', 'Service removed.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Could not remove service.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const cleanProfile: ProfileSettings = {
      ...profileDraft,
      skills: skillsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setBusy(true);
    try {
      if (isCloudAdmin) {
        await saveProfileInFirestore(cleanProfile);
      }
      const nextData = { ...data, profile: cleanProfile };
      if (!isCloudAdmin) writeLocalPreviewData(nextData);
      onDataChange(nextData, isCloudAdmin ? 'firebase' : 'local-preview');
      showNotice('ok', 'Profile settings updated.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile.';
      if (cleanProfile.photoUrl.startsWith('data:image/') && msg.toLowerCase().includes('permission')) {
        showNotice(
          'err',
          'Publish the updated firestore.rules in Firebase Console once to allow direct gallery photo uploads.'
        );
      } else {
        showNotice('err', msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveContact = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isCloudAdmin) {
        await saveContactInFirestore(contactDraft);
      }
      const nextData = { ...data, contact: contactDraft };
      if (!isCloudAdmin) writeLocalPreviewData(nextData);
      onDataChange(nextData, isCloudAdmin ? 'firebase' : 'local-preview');
      showNotice('ok', 'Contact details updated.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to save contact.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCloud = async () => {
    if (!isCloudAdmin) return;
    setBusy(true);
    try {
      await seedInitialContentToFirestore(data);
      showNotice('ok', 'Current portfolio data synced to Firestore.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetLocalPreview = () => {
    clearLocalPreviewData();
    onDataChange(INITIAL_PORTFOLIO_DATA, 'default');
    showNotice('ok', 'Local preview reset to initial portfolio defaults.');
  };

  if (!authReady) {
    return (
      <section className="min-h-screen pt-28 pb-20 flex items-center justify-center px-5">
        <p className="text-sm text-slate-500 dark:text-slate-400">Checking session...</p>
      </section>
    );
  }

  // Gate: Auth screen (real Firebase Auth when configured; honest setup notice + optional Local Preview otherwise)
  if (!hasWorkspaceAccess) {
    return (
      <section className="min-h-screen pt-28 pb-20 px-5 sm:px-8 flex items-center justify-center">
        <div className="max-w-xl w-full space-y-6">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Portfolio
          </button>

          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/15 text-[#6d28d9] dark:text-[#a78bfa] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Authorized owner access only
                </p>
              </div>
            </div>

            {isFirebaseConfigured ? (
              authUser &&
              authUser.email?.toLowerCase() === CONFIGURED_ADMIN_EMAIL &&
              !authUser.emailVerified ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-sm text-amber-950 dark:text-amber-200 space-y-2">
                    <p className="font-semibold">One last step: verify your email</p>
                    <p className="text-xs leading-relaxed opacity-90">
                      You signed in successfully as{' '}
                      <span className="font-mono">{authUser.email}</span>, but
                      Firebase marks manually added Email/Password accounts as
                      unverified. For security, Firestore rules require a verified
                      email before allowing admin edits.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleSendVerification}
                    className="btn-electric w-full py-3.5 px-4 rounded-xl text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {authBusy
                      ? 'Working...'
                      : verificationSent
                      ? 'Resend Verification Email'
                      : 'Send Verification Email'}
                  </button>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleRefreshVerification}
                    className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-white/[0.1] text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white/[0.16] border border-transparent dark:border-white/10 transition-colors cursor-pointer"
                  >
                    I&apos;ve Verified — Continue
                  </button>

                  <div className="pt-2 flex flex-col items-center gap-2 text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Or skip the email step completely by signing in with Google:
                    </p>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleGoogleSignIn}
                      className="text-xs font-semibold text-[#6d28d9] dark:text-[#b694ff] hover:underline cursor-pointer"
                    >
                      Continue with Google
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await signOutAdmin();
                        setAuthUser(null);
                        setAuthError('');
                        setAuthInfo('');
                      }}
                      className="mt-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>

                  {authInfo && (
                    <p role="status" className="text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
                      {authInfo}
                    </p>
                  )}
                  {authError && (
                    <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
                      {authError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Sign in with your verified administrator account (
                    <span className="font-mono text-xs">{CONFIGURED_ADMIN_EMAIL}</span>)
                    to manage projects, services, profile settings, and messages.
                  </p>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignIn}
                    className="btn-electric w-full py-3.5 px-4 rounded-xl text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {authBusy ? 'Signing in...' : 'Continue with Google'}
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
                    <span className="px-3 text-xs text-slate-500 dark:text-slate-400">
                      or email &amp; password
                    </span>
                    <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
                  </div>

                  <form onSubmit={handleEmailSignIn} className="space-y-4">
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Admin email"
                      className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-[#0a0f1f] text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300/80 dark:border-indigo-200/15 focus:border-[#8b5cf6] focus:outline-none transition-colors"
                    />
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Password"
                        className="w-full pl-4 pr-11 py-3 rounded-xl text-sm bg-slate-50 dark:bg-[#0a0f1f] text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300/80 dark:border-indigo-200/15 focus:border-[#8b5cf6] focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-white/[0.1] text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white/[0.16] border border-transparent dark:border-white/10 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <KeyRound className="w-4 h-4" aria-hidden="true" />
                        Sign In
                      </span>
                    </button>
                  </form>

                  {authError && (
                    <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
                      {authError}
                    </p>
                  )}
                </div>
              )
            ) : (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="space-y-1.5">
                    <p className="font-semibold">Firebase is not configured yet</p>
                    <p className="text-xs leading-relaxed opacity-90">
                      To enable real administrator login and cloud persistence across devices,
                      add your public Firebase Web App values in <code className="font-mono">.env</code> or
                      Vercel Environment Variables and deploy <code className="font-mono">firestore.rules</code>.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-100/90 dark:bg-[#080b16] border border-slate-200 dark:border-white/10 p-4 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1 overflow-x-auto">
                  <p>VITE_FIREBASE_API_KEY=</p>
                  <p>VITE_FIREBASE_AUTH_DOMAIN=</p>
                  <p>VITE_FIREBASE_PROJECT_ID=</p>
                  <p>VITE_FIREBASE_STORAGE_BUCKET=</p>
                  <p>VITE_FIREBASE_MESSAGING_SENDER_ID=</p>
                  <p>VITE_FIREBASE_APP_ID=</p>
                  <p>VITE_ADMIN_EMAIL={CONFIGURED_ADMIN_EMAIL}</p>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Never place Firebase Admin SDK credentials or private keys in frontend code.
                  Want to test the admin editing interface right now? Changes in local preview
                  only persist in this browser.
                </p>

                <button
                  type="button"
                  onClick={() => setLocalPreviewActive(true)}
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-white/[0.1] text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white/[0.16] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  Open Local Preview Mode (This Browser Only)
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen pt-24 pb-20 sm:pt-28">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Live Portfolio
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              Portfolio Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isCloudAdmin
                ? `Connected to Firebase Firestore · Signed in as ${authUser?.email}`
                : 'Local Browser Preview — edits save only in this browser until Firebase is configured'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isCloudAdmin && (
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedCloud}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 border border-slate-300/80 dark:border-white/12 hover:border-[#7c3aed]/60 transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                Sync Defaults to Cloud
              </button>
            )}
            {!isCloudAdmin && (
              <button
                type="button"
                onClick={handleResetLocalPreview}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-white/12 hover:border-rose-400 transition-colors cursor-pointer"
              >
                Reset Defaults
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                if (isCloudAdmin) await signOutAdmin();
                setLocalPreviewActive(false);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-white/[0.1] text-white hover:bg-slate-800 dark:hover:bg-white/[0.18] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              {isCloudAdmin ? 'Sign Out' : 'Exit Preview'}
            </button>
          </div>
        </div>

        {/* Notice banner */}
        {notice && (
          <div
            role="status"
            className={`flex items-center gap-2.5 p-3.5 rounded-xl text-sm border ${
              notice.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Unread orders/messages quick notice */}
        {isCloudAdmin && unreadCount > 0 && tab !== 'inbox' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#7c3aed]/10 dark:bg-[#7c3aed]/15 border border-[#7c3aed]/30 text-sm text-slate-900 dark:text-slate-100">
            <div className="flex items-center gap-2.5">
              <Inbox className="w-4 h-4 text-[#6d28d9] dark:text-[#b694ff] shrink-0" aria-hidden="true" />
              <span>
                You have <strong>{unreadCount}</strong> new unread{' '}
                {unreadCount === 1 ? 'message / order' : 'messages / orders'} in your inbox.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTab('inbox')}
              className="btn-electric px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              Open Inbox / Orders
            </button>
          </div>
        )}

        {/* Navigation tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06]"
        >
          {(
            [
              { id: 'projects', label: `Projects (${data.projects.length})` },
              { id: 'services', label: `Services (${data.services.length})` },
              { id: 'profile', label: 'Profile & Skills' },
              { id: 'contact', label: 'Contact Info' },
              {
                id: 'inbox',
                label: isCloudAdmin
                  ? unreadCount > 0
                    ? `Inbox / Orders (${messages.length} · ${unreadCount} new)`
                    : `Inbox / Orders (${messages.length})`
                  : 'Inbox / Orders',
              },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-white dark:bg-[#14192d] text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* -------------------- PROJECTS TAB -------------------- */}
        {tab === 'projects' && (
          <div className="space-y-6">
            {!editingProject ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    Manage Projects
                  </h2>
                  <button
                    type="button"
                    onClick={openNewProject}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-xs sm:text-sm font-semibold hover:bg-[#5b21b6] dark:hover:bg-[#6d28d9] transition-colors cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" aria-hidden="true" />
                    Add Project
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {data.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="glass-panel rounded-2xl overflow-hidden flex flex-col"
                    >
                      <ProjectVisual project={proj} aspectClass="aspect-[16/9]" />
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>{proj.status}</span>
                            <span className="font-mono tabular-nums">#{proj.order}</span>
                          </div>
                          <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                            {proj.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                            {proj.shortDescription}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/80 dark:border-white/10">
                          <button
                            type="button"
                            onClick={() => openEditProject(proj)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-white/[0.08] text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-white/[0.15] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            Edit
                          </button>

                          {confirmDeleteProjectId === proj.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteProject(proj.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(null)}
                                className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProjectId(proj.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <form
                onSubmit={handleSaveProject}
                className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
                  <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    {isNewProject ? 'Add New Project' : `Edit: ${editingProject.title}`}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Project Title *
                    </span>
                    <input
                      type="text"
                      required
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Category
                    </span>
                    <input
                      type="text"
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, category: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Status
                    </span>
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    >
                      {PROJECT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Display Order
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={editingProject.order}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          order: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Short Description *
                  </span>
                  <textarea
                    rows={2}
                    required
                    value={editingProject.shortDescription}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        shortDescription: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Project Overview
                  </span>
                  <textarea
                    rows={4}
                    value={editingProject.overview}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, overview: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  />
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Verified Technologies (comma-separated, leave blank if unverified)
                    </span>
                    <input
                      type="text"
                      value={techText}
                      onChange={(e) => setTechText(e.target.value)}
                      placeholder="e.g., React, Firebase, Tailwind CSS"
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Live Website URL (leave empty if not live yet)
                    </span>
                    <input
                      type="url"
                      value={editingProject.liveUrl}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, liveUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Key Features (one per line)
                  </span>
                  <textarea
                    rows={4}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Development Details
                  </span>
                  <textarea
                    rows={3}
                    value={editingProject.developmentDetails}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        developmentDetails: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  />
                </label>

                {/* Thumbnail Gallery Upload (primary) + Optional URL */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Project Cover Photo
                    </span>

                    <div className="flex items-center gap-4">
                      <div className="w-24 h-16 rounded-xl overflow-hidden bg-slate-900/80 border border-slate-200 dark:border-white/12 shrink-0 flex items-center justify-center">
                        {editingProject.thumbnailUrl ? (
                          <img
                            src={editingProject.thumbnailUrl}
                            alt="Thumbnail preview"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <ImagePlus className="w-5 h-5 text-slate-400" aria-hidden="true" />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={thumbFileRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleThumbUpload}
                        />
                        <button
                          type="button"
                          onClick={() => thumbFileRef.current?.click()}
                          className="btn-electric inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          {editingProject.thumbnailUrl ? 'Change Photo' : 'Choose from Gallery'}
                        </button>
                        {editingProject.thumbnailUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProject({ ...editingProject, thumbnailUrl: '' })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={
                        editingProject.thumbnailUrl.startsWith('data:image/')
                          ? ''
                          : editingProject.thumbnailUrl
                      }
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          thumbnailUrl: e.target.value,
                        })
                      }
                      placeholder="Or paste image URL (optional)"
                      className="w-full px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  </div>

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Fallback Artwork Style (when no photo is chosen)
                    </span>
                    <select
                      value={editingProject.visualKey}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          visualKey: e.target.value as ProjectVisualKey,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    >
                      {VISUAL_KEY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Gallery Screenshots */}
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Gallery Screenshots ({editingProject.gallery.length}/8)
                    </span>
                    <input
                      ref={galleryFileRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleGalleryUpload}
                    />
                    <button
                      type="button"
                      disabled={editingProject.gallery.length >= 8}
                      onClick={() => galleryFileRef.current?.click()}
                      className="btn-electric inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add Photos from Gallery
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={galleryUrlInput}
                      onChange={(e) => setGalleryUrlInput(e.target.value)}
                      placeholder="Or paste HTTPS screenshot URL (optional)"
                      className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = galleryUrlInput.trim();
                        if (!clean) return;
                        setEditingProject({
                          ...editingProject,
                          gallery: [...editingProject.gallery, clean].slice(0, 8),
                        });
                        setGalleryUrlInput('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add URL
                    </button>
                  </div>
                  {editingProject.gallery.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {editingProject.gallery.map((gUrl, idx) => (
                        <div
                          key={`${gUrl.slice(0, 20)}-${idx}`}
                          className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 border border-slate-200 dark:border-white/10"
                        >
                          <img
                            src={gUrl}
                            alt={`Gallery ${idx + 1}`}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProject({
                                ...editingProject,
                                gallery: editingProject.gallery.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label="Remove screenshot"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {busy ? 'Saving...' : 'Save Project'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* -------------------- SERVICES TAB -------------------- */}
        {tab === 'services' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Manage Services
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingService({
                    id: '',
                    title: '',
                    description: '',
                    iconKey: 'globe',
                    order: data.services.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-xs sm:text-sm font-semibold hover:bg-[#5b21b6] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
            </div>

            {editingService && (
              <form
                onSubmit={handleSaveService}
                className="glass-panel rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Service title"
                    value={editingService.title}
                    onChange={(e) =>
                      setEditingService({ ...editingService, title: e.target.value })
                    }
                    className="md:col-span-1 px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  />
                  <select
                    value={editingService.iconKey}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        iconKey: e.target.value as ServiceIconKey,
                      })
                    }
                    className="px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  >
                    {ICON_OPTIONS.map((i) => (
                      <option key={i.value} value={i.value}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={editingService.order}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        order: Number(e.target.value) || 0,
                      })
                    }
                    className="px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Clear, honest service description"
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({ ...editingService, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold hover:bg-[#5b21b6] cursor-pointer"
                  >
                    Save Service
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.services.map((svc) => (
                <div
                  key={svc.id}
                  className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {svc.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {svc.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setEditingService(svc)}
                      className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#6d28d9] dark:hover:text-[#a78bfa] cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteServiceId === svc.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteService(svc.id)}
                          className="text-xs font-semibold text-rose-600 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteServiceId(null)}
                          className="text-xs text-slate-500 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteServiceId(svc.id)}
                        className="text-xs text-rose-600 dark:text-rose-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------- PROFILE & SKILLS TAB -------------------- */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Profile, Skills &amp; Social Links
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </span>
                <input
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Professional Title
                </span>
                <input
                  type="text"
                  value={profileDraft.title}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Main Tagline
              </span>
              <input
                type="text"
                value={profileDraft.tagline}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, tagline: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Availability Indicator Text
              </span>
              <input
                type="text"
                value={profileDraft.availabilityText}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    availabilityText: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                About Me Bio
              </span>
              <textarea
                rows={4}
                value={profileDraft.bio}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, bio: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Profile Photo
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-900/80 border border-slate-200 dark:border-white/12 shrink-0 flex items-center justify-center">
                  {profileDraft.photoUrl ? (
                    <img
                      src={profileDraft.photoUrl}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="font-display text-xl font-bold text-white">AC</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={profilePhotoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await compressImageFileToDataUrl(file, 640, 0.82, 140000);
                        setProfileDraft({ ...profileDraft, photoUrl: url });
                        showNotice(
                          'ok',
                          'Photo loaded from gallery. Click "Save Profile Settings" to publish.'
                        );
                      } catch (err) {
                        showNotice(
                          'err',
                          err instanceof Error ? err.message : 'Could not read image.'
                        );
                      } finally {
                        e.target.value = '';
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => profilePhotoRef.current?.click()}
                    className="btn-electric inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    {profileDraft.photoUrl ? 'Change Photo' : 'Choose from Gallery'}
                  </button>
                  {profileDraft.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setProfileDraft({ ...profileDraft, photoUrl: '' })}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={
                  profileDraft.photoUrl.startsWith('data:image/')
                    ? ''
                    : profileDraft.photoUrl
                }
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, photoUrl: e.target.value })
                }
                placeholder="Or paste photo URL (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Skills (one per line)
              </span>
              <textarea
                rows={6}
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Social Media Links (shown in footer when filled in)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['github', 'linkedin', 'instagram', 'x', 'youtube'] as const).map(
                  (platform) => (
                    <input
                      key={platform}
                      type="url"
                      placeholder={`${platform.charAt(0).toUpperCase() + platform.slice(1)} URL`}
                      value={profileDraft.socialLinks[platform]}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          socialLinks: {
                            ...profileDraft.socialLinks,
                            [platform]: e.target.value,
                          },
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
                    />
                  )
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile Settings
            </button>
          </form>
        )}

        {/* -------------------- CONTACT TAB -------------------- */}
        {tab === 'contact' && (
          <form
            onSubmit={handleSaveContact}
            className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5 max-w-2xl"
          >
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Contact Information
            </h2>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Contact Name
              </span>
              <input
                type="text"
                value={contactDraft.name}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, name: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                WhatsApp Number (displayed)
              </span>
              <input
                type="text"
                value={contactDraft.whatsappNumber}
                onChange={(e) =>
                  setContactDraft({
                    ...contactDraft,
                    whatsappNumber: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                WhatsApp Direct Link
              </span>
              <input
                type="url"
                value={contactDraft.whatsappUrl}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, whatsappUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </span>
              <input
                type="email"
                value={contactDraft.email}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#080b16] text-slate-950 dark:text-white border border-slate-200 dark:border-white/12"
              />
            </label>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6d28d9] dark:bg-[#7c3aed] text-white text-sm font-semibold hover:bg-[#5b21b6] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Contact Info
            </button>
          </form>
        )}

        {/* -------------------- INBOX / ORDERS TAB -------------------- */}
        {tab === 'inbox' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Inbox className="w-5 h-5 text-[#6d28d9] dark:text-[#a78bfa]" />
                <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  Messages &amp; Project Orders
                </h2>
              </div>

              {isCloudAdmin && (
                <button
                  type="button"
                  disabled={messagesLoading}
                  onClick={() => fetchInboxMessages(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 border border-slate-300/80 dark:border-white/12 hover:border-[#7c3aed]/60 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${messagesLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Refresh
                </button>
              )}
            </div>

            {!isCloudAdmin ? (
              <div className="glass-panel rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-400">
                Visitor messages and project orders are stored securely in Firebase Firestore
                once signed in with your verified admin account.
              </div>
            ) : messagesLoading ? (
              <p className="text-sm text-slate-500">Loading messages...</p>
            ) : messages.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-400">
                No project orders or contact messages have been submitted yet. Any message
                sent from your Contact page will appear right here automatically.
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`glass-panel rounded-2xl p-5 space-y-3 ${
                      !msg.read
                        ? 'border-[#7c3aed]/50 dark:border-[#a78bfa]/45'
                        : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                          <span>{msg.name}</span>
                          {!msg.read && (
                            <span className="text-xs font-semibold text-[#6d28d9] dark:text-[#b694ff]">
                              New
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {msg.email}
                          {msg.createdAt
                            ? ` · ${new Date(msg.createdAt).toLocaleString()}`
                            : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildMailtoHref(
                            msg.email,
                            'Re: Your Project Inquiry — Abdullah Cheema',
                            `Hi ${msg.name},\n\nThanks for reaching out about your project!`
                          )}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#7c3aed]/12 dark:bg-[#7c3aed]/25 text-[#6d28d9] dark:text-[#d8b4fe] hover:bg-[#7c3aed]/20 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          Reply
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await markMessageReadInFirestore(msg.id, !msg.read);
                              setMessages((prev) =>
                                prev.map((m) =>
                                  m.id === msg.id ? { ...m, read: !m.read } : m
                                )
                              );
                            } catch (err) {
                              showNotice(
                                'err',
                                err instanceof Error
                                  ? err.message
                                  : 'Could not update message status.'
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.08] text-slate-800 dark:text-slate-200 cursor-pointer"
                        >
                          Mark {msg.read ? 'Unread' : 'Read'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteMessageInFirestore(msg.id);
                              setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                              showNotice('ok', 'Message deleted.');
                            } catch (err) {
                              showNotice(
                                'err',
                                err instanceof Error
                                  ? err.message
                                  : 'Could not delete message.'
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
