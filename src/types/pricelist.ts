export type CategoryId =
  | 'wedding'
  | 'prewedding'
  | 'tunangan'
  | 'aqiqah'
  | 'family'
  | 'wisuda'
  | 'custom';

export type TemplateId =
  | 'editorial-silk'
  | 'noir-film'
  | 'oat-linen'
  | 'blush-atelier'
  | 'sage-botanical'
  | 'modern-mono';

export type FontPairingId =
  | 'cormorant-jakarta'
  | 'playfair-dm'
  | 'bodoni-manrope'
  | 'cinzel-jakarta'
  | 'greatvibes-cormorant'
  | 'fraunces-dm';

export type CoverLayout = 'split' | 'centered' | 'poster';

export interface PortfolioPhoto {
  id: string;
  url: string;
  caption?: string;
}

export interface PackageItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  duration: string;
  featured?: boolean;
  deliverables: string[];
  gallery?: PortfolioPhoto[];
}

export interface AddonItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  note?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BookingStep {
  id: string;
  title: string;
  detail: string;
}

export interface PriceList {
  id: string;
  category: CategoryId;
  templateId: TemplateId;
  fontPairingId: FontPairingId;
  title: string;
  subtitle: string;
  seasonLabel: string;
  studioName: string;
  studioTagline: string;
  location: string;
  instagram: string;
  whatsapp: string;
  coverImage: string;
  introNote: string;
  accentOverride?: string;
  packages: PackageItem[];
  addons: AddonItem[];
  bookingSteps: BookingStep[];
  faqs: FaqItem[];
  terms: string[];
  showEstimator: boolean;
  updatedAt: string;
}

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  mood: string;
  bestFor: string;
  recommendedFont: FontPairingId;
  coverLayout: CoverLayout;
  bg: string;
  surface: string;
  surfaceMuted: string;
  ink: string;
  inkMuted: string;
  border: string;
  accent: string;
  accentInk: string;
  isDark: boolean;
}

export interface FontPairingConfig {
  id: FontPairingId;
  name: string;
  character: string;
  displayFont: string;
  bodyFont: string;
  scriptFont?: string;
  displayStyle: 'normal' | 'italic';
  sampleText: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  defaultCover: string;
  defaultTemplate: TemplateId;
  description: string;
}

export interface AdminSecuritySettings {
  pinEnabled: boolean;
  pinHash: string;
  pinSalt: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
