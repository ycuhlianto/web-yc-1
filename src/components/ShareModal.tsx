import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  MessageCircle,
  Printer,
  X,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/templates';
import type { PriceList } from '../types/pricelist';
import { exportPriceListPosterPng } from '../utils/exportPoster';
import {
  buildClientShareUrl,
  buildWhatsAppShareInviteUrl,
} from '../utils/pricelistLogic';

interface ShareModalProps {
  priceList: PriceList;
  onClose: () => void;
  onOpenPreview: () => void;
  onToast: (message: string) => void;
}

export function ShareModal({
  priceList,
  onClose,
  onOpenPreview,
  onToast,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const shareInfo = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.href : 'https://cerita.local/';
    const fallback = CATEGORY_MAP[priceList.category].defaultCover;
    return buildClientShareUrl(base, priceList, fallback);
  }, [priceList]);

  const waInviteUrl = useMemo(
    () => buildWhatsAppShareInviteUrl(priceList, shareInfo.url),
    [priceList, shareInfo.url],
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareInfo.url);
      setCopied(true);
      onToast('Tautan khusus klien berhasil disalin.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onToast('Gagal menyalin otomatis. Silakan salin manual dari kotak tautan.');
    }
  };

  const handleDownloadPoster = async () => {
    try {
      setExportingPng(true);
      await exportPriceListPosterPng(priceList);
      onToast('Poster Instagram Story PNG berhasil diunduh.');
    } catch {
      onToast('Gagal membuat poster PNG. Silakan coba lagi.');
    } finally {
      setExportingPng(false);
    }
  };

  const handleExportSingleJson = () => {
    const blob = new Blob([JSON.stringify(priceList, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = priceList.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pricelist';
    link.href = url;
    link.download = `${slug}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast('File JSON price list diunduh.');
  };

  const handlePrintPdf = () => {
    onClose();
    onOpenPreview();
    setTimeout(() => {
      window.print();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#faf9f7] text-[#1c1917] border border-[#e5e0d9] shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#e5e0d9] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#655f59] mb-1">Tautan Khusus Klien</p>
            <h2
              id="share-modal-title"
              className="text-2xl sm:text-3xl font-normal italic leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Bagikan {priceList.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela bagikan"
            className="p-1.5 text-[#655f59] hover:text-[#1c1917] hover:bg-[#efece6] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <p className="text-sm text-[#5e5852] leading-relaxed">
            Klien yang membuka tautan ini hanya akan melihat tampilan price list baca saja tanpa tombol edit atau menu admin.
          </p>

          {(shareInfo.strippedCustomImage || shareInfo.strippedGalleryCount > 0) && (
            <div className="p-3 bg-[#fff7ed] border border-[#fdba74] text-xs text-[#9a3412] leading-relaxed space-y-1">
              {shareInfo.strippedCustomImage && (
                <p>
                  Foto sampul unggahan lokal cukup besar sehingga tautan share memakai foto bawaan kategori agar tautan tetap ringkas.
                </p>
              )}
              {shareInfo.strippedGalleryCount > 0 && (
                <p>
                  {shareInfo.strippedGalleryCount} foto portofolio unggahan lokal tidak disertakan di tautan share agar URL tidak terlalu panjang. Gunakan opsi <strong>URL</strong> pada galeri paket agar foto ikut terbawa di link klien.
                </p>
              )}
            </div>
          )}

          {/* Share URL copy box */}
          <div className="space-y-2">
            <label htmlFor="client-share-url" className="text-xs font-medium text-[#5e5852] block">
              Link Price List Klien
            </label>
            <div className="flex items-stretch gap-2">
              <input
                id="client-share-url"
                type="text"
                readOnly
                value={shareInfo.url}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#ded8cf] text-[#5e5852] focus:border-[#1c1917] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1c1917] text-white hover:bg-[#322d29] transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Salin Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Primary share actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={waInviteUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#1c1917] bg-white text-[#1c1917] hover:bg-[#f3f0ec] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Kirim via WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPreview();
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#d6d0c7] bg-white text-[#1c1917] hover:bg-[#f3f0ec] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Buka View Klien
            </button>
          </div>

          {/* Export row */}
          <div className="pt-4 border-t border-[#e5e0d9] space-y-2.5">
            <p className="text-xs font-medium text-[#5e5852]">Unduh & Cetak</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleDownloadPoster}
                disabled={exportingPng}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#d6d0c7] bg-white hover:bg-[#f3f0ec] transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                {exportingPng ? 'Membuat...' : 'Poster PNG'}
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#d6d0c7] bg-white hover:bg-[#f3f0ec] transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Cetak / PDF
              </button>
              <button
                type="button"
                onClick={handleExportSingleJson}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#d6d0c7] bg-white hover:bg-[#f3f0ec] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                File JSON
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
