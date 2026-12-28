import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolio';
import {
  ContactMessageItem,
  ContactSettings,
  PortfolioData,
  ProfileSettings,
  ProjectItem,
  ServiceItem,
  VALIDATION_LIMITS,
} from '../types/portfolio';
import {
  OperationType,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
} from './firebase';
import { sanitizeSafeUrl, slugify } from './utils';

const LOCAL_PREVIEW_KEY = 'abdullah_portfolio_local_preview_v1';
const LOCAL_HERO_PHOTO_KEY = 'abdullah_portfolio_hero_photo_v1';

export type ContactSubmitResult =
  | { status: 'sent' }
  | { status: 'unconfigured' }
  | { status: 'error'; message: string };

function readLocalPreviewData(): PortfolioData | null {
  try {
    const raw = localStorage.getItem(LOCAL_PREVIEW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : INITIAL_PORTFOLIO_DATA.projects,
      services: Array.isArray(parsed.services)
        ? parsed.services
        : INITIAL_PORTFOLIO_DATA.services,
      profile: {
        ...INITIAL_PORTFOLIO_DATA.profile,
        ...(parsed.profile || {}),
        socialLinks: {
          ...INITIAL_PORTFOLIO_DATA.profile.socialLinks,
          ...(parsed.profile?.socialLinks || {}),
        },
      },
      contact: {
        ...INITIAL_PORTFOLIO_DATA.contact,
        ...(parsed.contact || {}),
      },
    };
  } catch {
    return null;
  }
}

export function writeLocalPreviewData(data: PortfolioData): void {
  localStorage.setItem(LOCAL_PREVIEW_KEY, JSON.stringify(data));
}

export function clearLocalPreviewData(): void {
  localStorage.removeItem(LOCAL_PREVIEW_KEY);
}

export function saveLocalHeroPhoto(dataUrl: string): void {
  try {
    if (dataUrl) {
      localStorage.setItem(LOCAL_HERO_PHOTO_KEY, dataUrl);
    } else {
      localStorage.removeItem(LOCAL_HERO_PHOTO_KEY);
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLocalHeroPhoto(): string {
  try {
    return localStorage.getItem(LOCAL_HERO_PHOTO_KEY) || '';
  } catch {
    return '';
  }
}

export function sanitizeProjectForSave(project: ProjectItem): ProjectItem {
  const safeId = slugify(project.id || project.title).slice(0, VALIDATION_LIMITS.idMax) || `project-${Date.now()}`;
  const safeSlug = slugify(project.slug || project.title).slice(0, VALIDATION_LIMITS.idMax) || safeId;
  return {
    id: safeId,
    slug: safeSlug,
    title: project.title.trim().slice(0, VALIDATION_LIMITS.titleMax),
    category: (project.category.trim() || 'Digital Project').slice(0, VALIDATION_LIMITS.categoryMax),
    shortDescription: project.shortDescription.trim().slice(0, VALIDATION_LIMITS.shortDescriptionMax),
    overview: (project.overview.trim() || project.shortDescription.trim()).slice(0, VALIDATION_LIMITS.overviewMax),
    status: project.status,
    technologies: project.technologies
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, VALIDATION_LIMITS.maxTechnologies),
    features: project.features
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, VALIDATION_LIMITS.maxFeatures),
    developmentDetails: project.developmentDetails.trim().slice(0, VALIDATION_LIMITS.developmentDetailsMax),
    thumbnailUrl: sanitizeSafeUrl(project.thumbnailUrl, VALIDATION_LIMITS.imageDataUrlMax, true),
    visualKey: project.visualKey || 'custom',
    gallery: project.gallery
      .map((url) => sanitizeSafeUrl(url, VALIDATION_LIMITS.imageDataUrlMax, true))
      .filter(Boolean)
      .slice(0, VALIDATION_LIMITS.maxGallery),
    liveUrl: sanitizeSafeUrl(project.liveUrl, VALIDATION_LIMITS.liveUrlMax, false),
    order: Number.isFinite(project.order) ? Math.max(0, Math.min(10000, Math.round(project.order))) : 0,
  };
}

export async function loadPortfolioData(): Promise<{
  data: PortfolioData;
  source: 'firebase' | 'local-preview' | 'default';
}> {
  if (!isFirebaseConfigured || !db) {
    const local = readLocalPreviewData();
    if (local) {
      return { data: local, source: 'local-preview' };
    }
    return { data: INITIAL_PORTFOLIO_DATA, source: 'default' };
  }

  try {
    const [projectsSnap, servicesSnap, profileSnap, contactSnap] = await Promise.all([
      getDocs(query(collection(db, 'projects'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'services'), orderBy('order', 'asc'), limit(30))),
      getDoc(doc(db, 'siteSettings', 'profile')),
      getDoc(doc(db, 'siteSettings', 'contact')),
    ]);

    const projects: ProjectItem[] = projectsSnap.empty
      ? INITIAL_PORTFOLIO_DATA.projects
      : projectsSnap.docs.map((d) => d.data() as ProjectItem);

    const services: ServiceItem[] = servicesSnap.empty
      ? INITIAL_PORTFOLIO_DATA.services
      : servicesSnap.docs.map((d) => d.data() as ServiceItem);

    const profile: ProfileSettings = profileSnap.exists()
      ? {
          ...INITIAL_PORTFOLIO_DATA.profile,
          ...(profileSnap.data() as Partial<ProfileSettings>),
          socialLinks: {
            ...INITIAL_PORTFOLIO_DATA.profile.socialLinks,
            ...((profileSnap.data() as Partial<ProfileSettings>).socialLinks || {}),
          },
        }
      : INITIAL_PORTFOLIO_DATA.profile;

    const contact: ContactSettings = contactSnap.exists()
      ? {
          ...INITIAL_PORTFOLIO_DATA.contact,
          ...(contactSnap.data() as Partial<ContactSettings>),
        }
      : INITIAL_PORTFOLIO_DATA.contact;

    return {
      data: { projects, services, profile, contact },
      source: 'firebase',
    };
  } catch (error) {
    console.warn('Could not read Firestore portfolio data; using initial defaults.', error);
    return { data: INITIAL_PORTFOLIO_DATA, source: 'default' };
  }
}

export async function seedInitialContentToFirestore(data: PortfolioData): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    const batch = writeBatch(db);
    data.projects.slice(0, 20).forEach((proj) => {
      const clean = sanitizeProjectForSave(proj);
      batch.set(doc(db!, 'projects', clean.id), {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    data.services.slice(0, 20).forEach((svc) => {
      batch.set(doc(db!, 'services', svc.id), {
        ...svc,
        updatedAt: serverTimestamp(),
      });
    });
    batch.set(doc(db, 'siteSettings', 'profile'), {
      ...data.profile,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'siteSettings', 'contact'), {
      ...data.contact,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

export async function upsertProjectInFirestore(
  project: ProjectItem,
  isNew: boolean
): Promise<ProjectItem> {
  if (!db) throw new Error('Firestore is not configured.');
  const clean = sanitizeProjectForSave(project);
  const path = `projects/${clean.id}`;
  try {
    const ref = doc(db, 'projects', clean.id);
    const existingSnap = isNew ? null : await getDoc(ref);
    if (isNew || !existingSnap?.exists()) {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        slug: clean.slug,
        title: clean.title,
        category: clean.category,
        shortDescription: clean.shortDescription,
        overview: clean.overview,
        status: clean.status,
        technologies: clean.technologies,
        features: clean.features,
        developmentDetails: clean.developmentDetails,
        thumbnailUrl: clean.thumbnailUrl,
        visualKey: clean.visualKey,
        gallery: clean.gallery,
        liveUrl: clean.liveUrl,
        order: clean.order,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProjectInFirestore(projectId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertServiceInFirestore(service: ServiceItem): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const cleanId = slugify(service.id || service.title).slice(0, VALIDATION_LIMITS.idMax);
  const path = `services/${cleanId}`;
  try {
    await setDoc(doc(db, 'services', cleanId), {
      id: cleanId,
      title: service.title.trim().slice(0, VALIDATION_LIMITS.serviceTitleMax),
      description: service.description.trim().slice(0, VALIDATION_LIMITS.serviceDescriptionMax),
      iconKey: service.iconKey,
      order: Number.isFinite(service.order) ? Math.round(service.order) : 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceInFirestore(serviceId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

export async function saveProfileInFirestore(profile: ProfileSettings): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await setDoc(doc(db, 'siteSettings', 'profile'), {
      ...profile,
      photoUrl: sanitizeSafeUrl(profile.photoUrl, VALIDATION_LIMITS.imageDataUrlMax, true),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/profile');
  }
}

export async function saveContactInFirestore(contact: ContactSettings): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await setDoc(doc(db, 'siteSettings', 'contact'), {
      ...contact,
      whatsappUrl: sanitizeSafeUrl(contact.whatsappUrl, 200, false),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/contact');
  }
}

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<ContactSubmitResult> {
  const name = payload.name.trim().slice(0, VALIDATION_LIMITS.contactNameMax);
  const email = payload.email.trim().slice(0, VALIDATION_LIMITS.contactEmailMax);
  const message = payload.message.trim().slice(0, VALIDATION_LIMITS.contactMessageMax);

  if (name.length < VALIDATION_LIMITS.contactNameMin) {
    return { status: 'error', message: 'Please enter your name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 'error', message: 'Please enter a valid email address.' };
  }
  if (message.length < VALIDATION_LIMITS.contactMessageMin) {
    return { status: 'error', message: 'Please include a short message (at least 10 characters).' };
  }

  // Save inquiry directly to Firebase Firestore
  if (isFirebaseConfigured && db) {
    const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    try {
      await setDoc(doc(db, 'contactMessages', id), {
        name,
        email,
        message,
        read: false,
        createdAt: serverTimestamp(),
      });
      return { status: 'sent' };
    } catch (error) {
      return {
        status: 'error',
        message:
          error instanceof Error
            ? `Unable to save message to Firestore right now: ${error.message}`
            : 'Unable to save message right now. Please contact directly via WhatsApp or Email.',
      };
    }
  }

  // Never show a fake success message if Firebase Firestore is unavailable
  return { status: 'unconfigured' };
}

export async function loadContactMessagesFromFirestore(): Promise<ContactMessageItem[]> {
  if (!db) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(50))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtVal =
        data.createdAt && typeof data.createdAt.toDate === 'function'
          ? data.createdAt.toDate().toISOString()
          : '';
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        message: String(data.message || ''),
        read: Boolean(data.read),
        createdAt: createdAtVal,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactMessages');
  }
}

export async function markMessageReadInFirestore(
  messageId: string,
  read: boolean
): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), { read });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${messageId}`);
  }
}

export async function deleteMessageInFirestore(messageId: string): Promise<void> {
  if (!db) return;
  try {
    await deleteDoc(doc(db, 'contactMessages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contactMessages/${messageId}`);
  }
}
