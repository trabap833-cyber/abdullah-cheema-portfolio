export type ProjectStatus =
  | 'Completed'
  | 'In Development'
  | 'Active Build'
  | 'Prototype'
  | 'Planning';

export type ProjectVisualKey =
  | 'noor-ul-quran'
  | 'birthday-reminder'
  | 'big-bite-pizza'
  | 'maroot-aims'
  | 'ms-lassani'
  | 'swiftdrop'
  | 'my-ai-assistant'
  | 'open-world-game'
  | 'custom';

export type ServiceIconKey =
  | 'globe'
  | 'smartphone'
  | 'sparkles'
  | 'code'
  | 'layers'
  | 'layout-dashboard'
  | 'database'
  | 'monitor-smartphone';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  overview: string;
  status: ProjectStatus;
  /** Verified technologies only — leave empty until verified in Admin */
  technologies: string[];
  features: string[];
  developmentDetails: string;
  thumbnailUrl: string;
  visualKey: ProjectVisualKey;
  gallery: string[];
  /** Real verified URL only — empty string means no live URL is published yet */
  liveUrl: string;
  order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconKey: ServiceIconKey;
  order: number;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  instagram: string;
  x: string;
  youtube: string;
}

export interface ProfileSettings {
  name: string;
  title: string;
  tagline: string;
  availabilityText: string;
  available: boolean;
  bio: string;
  photoUrl: string;
  specializations: string[];
  skills: string[];
  socialLinks: SocialLinks;
}

export interface ContactSettings {
  name: string;
  whatsappNumber: string;
  whatsappUrl: string;
  email: string;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PortfolioData {
  projects: ProjectItem[];
  services: ServiceItem[];
  profile: ProfileSettings;
  contact: ContactSettings;
}

/** Shared validation bounds synchronized verbatim with firestore.rules */
export const VALIDATION_LIMITS = {
  idMax: 128,
  titleMax: 140,
  categoryMax: 80,
  shortDescriptionMax: 360,
  overviewMax: 4000,
  developmentDetailsMax: 2500,
  urlMax: 1000,
  imageDataUrlMax: 200000,
  liveUrlMax: 500,
  maxTechnologies: 12,
  maxFeatures: 12,
  maxGallery: 8,
  serviceTitleMax: 120,
  serviceDescriptionMax: 600,
  contactNameMin: 2,
  contactNameMax: 120,
  contactEmailMax: 160,
  contactMessageMin: 10,
  contactMessageMax: 2000,
} as const;

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Completed',
  'Active Build',
  'In Development',
  'Prototype',
  'Planning',
];
