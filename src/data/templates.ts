import type {
  CategoryId,
  CategoryMeta,
  FontPairingConfig,
  FontPairingId,
  TemplateConfig,
  TemplateId,
} from '../types/pricelist';

export const COVER_IMAGES = {
  wedding: '/src/assets/images/cover_wedding_1797695522641.jpg',
  prewedding: '/src/assets/images/cover_prewed_1797695522328.jpg',
  tunangan: '/src/assets/images/cover_engagement_1797695522691.jpg',
  aqiqah: '/src/assets/images/cover_aqiqah_1797695521166.jpg',
  family: '/src/assets/images/cover_family_1797695524533.jpg',
  wisuda: '/src/assets/images/cover_graduation_1797695523158.jpg',
} as const;

export const COVER_GALLERY_OPTIONS = [
  { id: 'wedding', label: 'Wedding', url: COVER_IMAGES.wedding },
  { id: 'prewedding', label: 'Prewedding', url: COVER_IMAGES.prewedding },
  { id: 'tunangan', label: 'Tunangan', url: COVER_IMAGES.tunangan },
  { id: 'aqiqah', label: 'Aqiqah & Baby', url: COVER_IMAGES.aqiqah },
  { id: 'family', label: 'Family', url: COVER_IMAGES.family },
  { id: 'wisuda', label: 'Wisuda', url: COVER_IMAGES.wisuda },
];

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    id: 'wedding',
    label: 'Wedding',
    shortLabel: 'Wedding',
    defaultCover: COVER_IMAGES.wedding,
    defaultTemplate: 'editorial-silk',
    description: 'Akad, intimate wedding, dan resepsi penuh cerita.',
  },
  {
    id: 'prewedding',
    label: 'Prewedding',
    shortLabel: 'Prewed',
    defaultCover: COVER_IMAGES.prewedding,
    defaultTemplate: 'noir-film',
    description: 'Sesi editorial studio, outdoor golden hour, atau destinasi.',
  },
  {
    id: 'tunangan',
    label: 'Tunangan & Lamaran',
    shortLabel: 'Tunangan',
    defaultCover: COVER_IMAGES.tunangan,
    defaultTemplate: 'blush-atelier',
    description: 'Dokumentasi hangat momen lamaran dan tukar cincin.',
  },
  {
    id: 'aqiqah',
    label: 'Aqiqah & Newborn',
    shortLabel: 'Aqiqah',
    defaultCover: COVER_IMAGES.aqiqah,
    defaultTemplate: 'oat-linen',
    description: 'Potret lembut buah hati dan syukuran keluarga.',
  },
  {
    id: 'family',
    label: 'Family & Maternity',
    shortLabel: 'Family',
    defaultCover: COVER_IMAGES.family,
    defaultTemplate: 'sage-botanical',
    description: 'Momen candid keluarga di rumah, taman, atau studio.',
  },
  {
    id: 'wisuda',
    label: 'Wisuda & Portrait',
    shortLabel: 'Wisuda',
    defaultCover: COVER_IMAGES.wisuda,
    defaultTemplate: 'modern-mono',
    description: 'Kelulusan solo, bersama sahabat, atau keluarga.',
  },
  {
    id: 'custom',
    label: 'Lainnya / Custom',
    shortLabel: 'Custom',
    defaultCover: COVER_IMAGES.wedding,
    defaultTemplate: 'editorial-silk',
    description: 'Event, lookbook brand, ulang tahun, atau sesi khusus.',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORY_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>,
);

export const FONT_PAIRINGS: FontPairingConfig[] = [
  {
    id: 'cormorant-jakarta',
    name: 'Cormorant & Jakarta',
    character: 'Timeless Wedding Editorial',
    displayFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    displayStyle: 'italic',
    sampleText: 'A Timeless Vow',
  },
  {
    id: 'playfair-dm',
    name: 'Playfair & DM Sans',
    character: 'Romantis Majalah Klasik',
    displayFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    displayStyle: 'normal',
    sampleText: 'Kisah Berdua',
  },
  {
    id: 'bodoni-manrope',
    name: 'Bodoni & Manrope',
    character: 'High-Fashion Vogue 35mm',
    displayFont: "'Bodoni Moda', Georgia, serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
    displayStyle: 'italic',
    sampleText: 'L’Amour Éternel',
  },
  {
    id: 'cinzel-jakarta',
    name: 'Cinzel & Jakarta',
    character: 'Modern Royal Minimalist',
    displayFont: "'Cinzel', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    displayStyle: 'normal',
    sampleText: 'Cerita Abadi',
  },
  {
    id: 'greatvibes-cormorant',
    name: 'Great Vibes & Cormorant',
    character: 'Kaligrafi Undangan Elegan',
    displayFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    scriptFont: "'Great Vibes', cursive",
    displayStyle: 'normal',
    sampleText: 'Ever After',
  },
  {
    id: 'fraunces-dm',
    name: 'Fraunces & DM Sans',
    character: 'Hangat Indie Gen Z',
    displayFont: "'Fraunces', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    displayStyle: 'italic',
    sampleText: 'Momen Hangat',
  },
];

export const FONT_PAIRING_MAP: Record<FontPairingId, FontPairingConfig> = FONT_PAIRINGS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FontPairingId, FontPairingConfig>,
);

export const TEMPLATES: TemplateConfig[] = [
  {
    id: 'editorial-silk',
    name: 'Editorial Silk',
    mood: 'Putih porselen · Serif halus',
    bestFor: 'Wedding & Intimate',
    recommendedFont: 'cormorant-jakarta',
    coverLayout: 'split',
    bg: '#FAF9F7',
    surface: '#FFFFFF',
    surfaceMuted: '#F3F0EC',
    ink: '#1C1917',
    inkMuted: '#655F59',
    border: '#E5E0D9',
    accent: '#2B2623',
    accentInk: '#FAF9F7',
    isDark: false,
  },
  {
    id: 'noir-film',
    name: 'Noir Film',
    mood: 'Matte obsidian · Champagne',
    bestFor: 'Prewedding & Editorial',
    recommendedFont: 'bodoni-manrope',
    coverLayout: 'poster',
    bg: '#100F0E',
    surface: '#181614',
    surfaceMuted: '#221F1C',
    ink: '#F4F1EC',
    inkMuted: '#A8A198',
    border: '#2E2A25',
    accent: '#D4BE98',
    accentInk: '#141210',
    isDark: true,
  },
  {
    id: 'oat-linen',
    name: 'Oat & Linen',
    mood: 'Kertas alabaster · Lembut',
    bestFor: 'Aqiqah & Newborn',
    recommendedFont: 'fraunces-dm',
    coverLayout: 'centered',
    bg: '#F7F5F0',
    surface: '#FFFEFC',
    surfaceMuted: '#EFECE4',
    ink: '#2E2823',
    inkMuted: '#6F665D',
    border: '#DFD8CC',
    accent: '#594A3E',
    accentInk: '#FAF8F4',
    isDark: false,
  },
  {
    id: 'blush-atelier',
    name: 'Blush Atelier',
    mood: 'Kabut mawar · Kaligrafi',
    bestFor: 'Tunangan & Lamaran',
    recommendedFont: 'greatvibes-cormorant',
    coverLayout: 'centered',
    bg: '#FCF7F7',
    surface: '#FFFFFF',
    surfaceMuted: '#F6ECEC',
    ink: '#312026',
    inkMuted: '#735861',
    border: '#EBDCDF',
    accent: '#8C4E5A',
    accentInk: '#FFF9FA',
    isDark: false,
  },
  {
    id: 'sage-botanical',
    name: 'Sage Botanical',
    mood: 'Putih linen · Hijau eucalyptus',
    bestFor: 'Family & Garden Wedding',
    recommendedFont: 'playfair-dm',
    coverLayout: 'split',
    bg: '#F5F7F4',
    surface: '#FFFFFF',
    surfaceMuted: '#EBF0E8',
    ink: '#1E2A23',
    inkMuted: '#58695F',
    border: '#D6DFD5',
    accent: '#3F5A4A',
    accentInk: '#F6FAF7',
    isDark: false,
  },
  {
    id: 'modern-mono',
    name: 'Modern Mono',
    mood: 'Putih galeri · Kobalt tegas',
    bestFor: 'Wisuda & Studio Portrait',
    recommendedFont: 'cinzel-jakarta',
    coverLayout: 'poster',
    bg: '#FFFFFF',
    surface: '#F7F8FA',
    surfaceMuted: '#EEF1F6',
    ink: '#111214',
    inkMuted: '#5A606B',
    border: '#E2E5EB',
    accent: '#1D4ED8',
    accentInk: '#FFFFFF',
    isDark: false,
  },
];

export const TEMPLATE_MAP: Record<TemplateId, TemplateConfig> = TEMPLATES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TemplateId, TemplateConfig>,
);
