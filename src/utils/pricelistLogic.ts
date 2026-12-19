import LZString from 'lz-string';
import type {
  AddonItem,
  CategoryId,
  PackageItem,
  PriceList,
  ValidationResult,
} from '../types/pricelist';

const SHARE_HASH_PREFIX = '#p=';

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function calculateEstimatedTotal(
  selectedPackage: PackageItem | null,
  selectedAddons: AddonItem[],
): number {
  const pkgTotal = selectedPackage ? Math.max(0, selectedPackage.price) : 0;
  const addonTotal = selectedAddons.reduce((sum, item) => sum + Math.max(0, item.price), 0);
  return pkgTotal + addonTotal;
}

export function buildWhatsAppBookingUrl(
  priceList: PriceList,
  selectedPackage?: PackageItem | null,
  selectedAddons: AddonItem[] = [],
): string {
  const phone = normalizeWhatsAppNumber(priceList.whatsapp);
  const lines: string[] = [
    `Halo ${priceList.studioName}, saya tertarik dengan price list *${priceList.title}*.`,
  ];

  if (selectedPackage) {
    lines.push(
      ``,
      `Paket pilihan: *${selectedPackage.name}* (${formatIDR(selectedPackage.price)})`,
    );
    if (selectedAddons.length > 0) {
      lines.push(`Tambahan:`);
      selectedAddons.forEach((addon) => {
        lines.push(`- ${addon.name} (${formatIDR(addon.price)})`);
      });
      const total = calculateEstimatedTotal(selectedPackage, selectedAddons);
      lines.push(`Estimasi total: *${formatIDR(total)}*`);
    }
  }

  lines.push(``, `Boleh info ketersediaan jadwal untuk tanggal acara saya? Terima kasih.`);

  const text = encodeURIComponent(lines.join('\n'));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function buildWhatsAppShareInviteUrl(priceList: PriceList, shareUrl: string): string {
  const message = [
    `Halo kak! Terima kasih sudah menghubungi *${priceList.studioName}*`,
    ``,
    `Berikut detail *${priceList.title}* (${priceList.seasonLabel}) yang bisa dilihat langsung di tautan ini:`,
    shareUrl,
    ``,
    `Jika ada paket yang cocok atau ingin cek tanggal, langsung balas pesan ini ya.`,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function validatePriceList(priceList: PriceList): ValidationResult {
  const errors: Record<string, string> = {};

  if (!priceList.studioName.trim()) {
    errors.studioName = 'Nama studio wajib diisi.';
  }
  if (!priceList.title.trim()) {
    errors.title = 'Judul price list wajib diisi.';
  }

  const normalizedWa = normalizeWhatsAppNumber(priceList.whatsapp);
  if (!normalizedWa || normalizedWa.length < 9 || normalizedWa.length > 15) {
    errors.whatsapp = 'Nomor WhatsApp tidak valid (contoh: 081234567890).';
  }

  if (priceList.packages.length === 0) {
    errors.packages = 'Minimal harus ada 1 paket foto.';
  } else {
    priceList.packages.forEach((pkg, idx) => {
      if (!pkg.name.trim()) {
        errors[`package_name_${idx}`] = `Nama paket ${idx + 1} wajib diisi.`;
      }
      if (!Number.isFinite(pkg.price) || pkg.price < 0) {
        errors[`package_price_${idx}`] = `Harga paket ${idx + 1} tidak boleh negatif.`;
      }
    });
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterPriceLists(
  lists: PriceList[],
  category: CategoryId | 'all',
  query: string,
): PriceList[] {
  const normalizedQuery = query.trim().toLowerCase();
  return lists.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      item.title,
      item.subtitle,
      item.studioName,
      item.seasonLabel,
      item.location,
      ...item.packages.map((p) => p.name),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function duplicatePriceList(source: PriceList, newId?: string): PriceList {
  const uid = newId ?? `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    ...source,
    id: uid,
    title: `${source.title} (Salinan)`,
    packages: source.packages.map((pkg, i) => ({
      ...pkg,
      id: `${uid}-pkg-${i + 1}`,
      deliverables: [...pkg.deliverables],
      gallery: (pkg.gallery ?? []).map((photo, j) => ({
        ...photo,
        id: `${uid}-pkg-${i + 1}-ph-${j + 1}`,
      })),
    })),
    addons: source.addons.map((a, i) => ({ ...a, id: `${uid}-add-${i + 1}` })),
    bookingSteps: source.bookingSteps.map((s, i) => ({ ...s, id: `${uid}-bs-${i + 1}` })),
    faqs: source.faqs.map((f, i) => ({ ...f, id: `${uid}-faq-${i + 1}` })),
    terms: [...source.terms],
    updatedAt: new Date().toISOString(),
  };
}

export function isValidImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isValidPriceListShape(data: unknown): data is PriceList {
  if (!isObject(data)) return false;
  return (
    typeof data.id === 'string' &&
    typeof data.title === 'string' &&
    typeof data.studioName === 'string' &&
    typeof data.templateId === 'string' &&
    typeof data.fontPairingId === 'string' &&
    Array.isArray(data.packages) &&
    Array.isArray(data.addons) &&
    Array.isArray(data.faqs) &&
    Array.isArray(data.terms)
  );
}

export function encodeSharePayload(
  priceList: PriceList,
  options?: { fallbackCoverImage?: string },
): { token: string; strippedCustomImage: boolean; strippedGalleryCount: number } {
  const isDataUrl = priceList.coverImage.startsWith('data:image/');
  const strippedCustomImage = isDataUrl && priceList.coverImage.length > 4000;
  let strippedGalleryCount = 0;

  const sanitizedPackages = priceList.packages.map((pkg) => {
    if (!pkg.gallery || pkg.gallery.length === 0) return pkg;
    const kept = pkg.gallery.filter((photo) => {
      const isLargeInline =
        photo.url.startsWith('data:image/') && photo.url.length > 2000;
      if (isLargeInline) {
        strippedGalleryCount += 1;
        return false;
      }
      return true;
    });
    return { ...pkg, gallery: kept };
  });

  const payload: PriceList = {
    ...priceList,
    coverImage: strippedCustomImage
      ? options?.fallbackCoverImage ?? ''
      : priceList.coverImage,
    packages: sanitizedPackages,
  };

  const json = JSON.stringify(payload);
  const token = LZString.compressToEncodedURIComponent(json);
  return { token, strippedCustomImage, strippedGalleryCount };
}

export function decodeSharePayload(hashOrToken: string): PriceList | null {
  try {
    const raw = hashOrToken.startsWith(SHARE_HASH_PREFIX)
      ? hashOrToken.slice(SHARE_HASH_PREFIX.length)
      : hashOrToken.startsWith('p=')
        ? hashOrToken.slice(2)
        : hashOrToken;
    if (!raw || raw.length < 8) return null;
    const json = LZString.decompressFromEncodedURIComponent(raw);
    if (!json) return null;
    const parsed: unknown = JSON.parse(json);
    if (!isValidPriceListShape(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildClientShareUrl(
  baseUrl: string,
  priceList: PriceList,
  fallbackCoverImage?: string,
): { url: string; strippedCustomImage: boolean; strippedGalleryCount: number } {
  const cleanBase = baseUrl.split('#')[0].split('?')[0];
  const { token, strippedCustomImage, strippedGalleryCount } = encodeSharePayload(priceList, {
    fallbackCoverImage,
  });
  return {
    url: `${cleanBase}#p=${token}`,
    strippedCustomImage,
    strippedGalleryCount,
  };
}

export function getLowestPackagePrice(priceList: PriceList): number {
  if (priceList.packages.length === 0) return 0;
  return Math.min(...priceList.packages.map((pkg) => Math.max(0, pkg.price)));
}
