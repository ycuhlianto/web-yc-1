import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PortfolioPhoto } from '../types/pricelist';
import { EditorialImage } from './EditorialImage';

interface PortfolioLightboxProps {
  packageName: string;
  photos: PortfolioPhoto[];
  currentIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function PortfolioLightbox({
  packageName,
  photos,
  currentIndex,
  onChangeIndex,
  onClose,
}: PortfolioLightboxProps) {
  const safeIndex = Math.max(0, Math.min(currentIndex, photos.length - 1));
  const current = photos[safeIndex];
  const canNavigate = photos.length > 1;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && canNavigate) {
        onChangeIndex((safeIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft' && canNavigate) {
        onChangeIndex((safeIndex - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [canNavigate, onChangeIndex, onClose, photos.length, safeIndex]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Galeri portofolio ${packageName}`}
      className="fixed inset-0 z-50 bg-neutral-950/95 backdrop-blur-sm text-[#f8f6f2] flex flex-col p-4 sm:p-6 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 pb-3 shrink-0">
        <div className="min-w-0">
          <p className="text-xs text-white/65 flex items-center gap-2">
            <span>Portofolio Paket</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {safeIndex + 1} / {photos.length}
            </span>
          </p>
          <p
            className="text-xl sm:text-2xl leading-tight truncate"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {packageName}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup galeri foto"
          className="p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Photo Stage */}
      <div className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-6 relative">
        {canNavigate && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIndex - 1 + photos.length) % photos.length)}
            aria-label="Foto sebelumnya"
            className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <div className="flex-1 max-w-4xl h-full max-h-[72vh] flex flex-col items-center justify-center gap-3 min-w-0">
          <EditorialImage
            src={current.url}
            alt={current.caption || `Hasil foto ${packageName} ${safeIndex + 1}`}
            fallbackLabel={packageName}
            isDark
            className="max-h-full max-w-full object-contain"
          />
          {current.caption && (
            <p className="text-sm text-white/80 text-center max-w-lg px-4">
              {current.caption}
            </p>
          )}
        </div>

        {canNavigate && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIndex + 1) % photos.length)}
            aria-label="Foto berikutnya"
            className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Thumbnail Strip */}
      {canNavigate && (
        <div className="pt-4 flex items-center justify-center gap-2 overflow-x-auto subtle-scroll shrink-0">
          {photos.map((photo, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onChangeIndex(idx)}
                aria-label={`Lihat foto ${idx + 1}`}
                className={`w-14 h-14 shrink-0 overflow-hidden border transition-opacity ${
                  active
                    ? 'border-white opacity-100'
                    : 'border-white/20 opacity-50 hover:opacity-85'
                }`}
              >
                <EditorialImage
                  src={photo.url}
                  alt={photo.caption || `Thumbnail ${idx + 1}`}
                  isDark
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
