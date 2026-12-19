import { SEED_PRICELISTS } from '../data/presets';
import type { AdminSecuritySettings, PriceList } from '../types/pricelist';
import { isValidPriceListShape } from './pricelistLogic';

const STORAGE_KEYS = {
  priceLists: 'cerita_pricelists_v1',
  adminSecurity: 'cerita_admin_security_v1',
} as const;

export function loadPriceLists(): PriceList[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.priceLists);
    if (!raw) return SEED_PRICELISTS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_PRICELISTS;
    const validItems = parsed.filter(isValidPriceListShape);
    return validItems.length > 0 ? validItems : SEED_PRICELISTS;
  } catch {
    return SEED_PRICELISTS;
  }
}

export function savePriceLists(lists: PriceList[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEYS.priceLists, JSON.stringify(lists));
    return true;
  } catch {
    return false;
  }
}

export function loadAdminSecurity(): AdminSecuritySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.adminSecurity);
    if (!raw) return { pinEnabled: false, pinHash: '', pinSalt: '' };
    const parsed = JSON.parse(raw) as Partial<AdminSecuritySettings>;
    if (
      typeof parsed.pinEnabled === 'boolean' &&
      typeof parsed.pinHash === 'string' &&
      typeof parsed.pinSalt === 'string'
    ) {
      return {
        pinEnabled: parsed.pinEnabled,
        pinHash: parsed.pinHash,
        pinSalt: parsed.pinSalt,
      };
    }
    return { pinEnabled: false, pinHash: '', pinSalt: '' };
  } catch {
    return { pinEnabled: false, pinHash: '', pinSalt: '' };
  }
}

export function saveAdminSecurity(settings: AdminSecuritySettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.adminSecurity, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors for settings
  }
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const input = `${salt}:${pin}`;
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Lightweight fallback for non-secure contexts
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

export function generateSalt(): string {
  return Math.random().toString(36).slice(2, 12);
}

export async function compressImageFile(
  file: File,
  maxWidth = 960,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal memuat gambar.'));
    reader.readAsDataURL(file);
  });
}
