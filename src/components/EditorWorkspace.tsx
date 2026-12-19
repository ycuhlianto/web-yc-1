import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  Lock,
  Monitor,
  Plus,
  RotateCcw,
  Share2,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  COVER_GALLERY_OPTIONS,
  FONT_PAIRINGS,
  TEMPLATES,
} from '../data/templates';
import type {
  AddonItem,
  AdminSecuritySettings,
  BookingStep,
  CategoryId,
  FaqItem,
  PackageItem,
  PriceList,
} from '../types/pricelist';
import { validatePriceList } from '../utils/pricelistLogic';
import { compressImageFile } from '../utils/storage';
import { PackageGalleryEditor } from './PackageGalleryEditor';
import { PriceListPreview } from './PriceListPreview';

type EditorTab = 'info' | 'gaya' | 'paket' | 'addon' | 'faq' | 'kunci';

interface EditorWorkspaceProps {
  priceList: PriceList;
  security: AdminSecuritySettings;
  onChange: (updated: PriceList) => void;
  onBack: () => void;
  onPreviewClient: () => void;
  onShare: () => void;
  onEnablePin: (newPin: string) => Promise<void>;
  onDisablePin: () => void;
  onResetAllData: () => void;
  onToast: (message: string) => void;
}

const ACCENT_PRESETS = [
  { label: 'Default Template', value: '' },
  { label: 'Charcoal', value: '#1C1917' },
  { label: 'Champagne', value: '#B59B70' },
  { label: 'Dusty Rose', value: '#8C4E5A' },
  { label: 'Eucalyptus', value: '#3F5A4A' },
  { label: 'Cobalt', value: '#1D4ED8' },
  { label: 'Espresso', value: '#594A3E' },
];

export function EditorWorkspace({
  priceList,
  security,
  onChange,
  onBack,
  onPreviewClient,
  onShare,
  onEnablePin,
  onDisablePin,
  onResetAllData,
  onToast,
}: EditorWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('info');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [newPin, setNewPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validation = validatePriceList(priceList);

  const patch = (partial: Partial<PriceList>) => {
    onChange({
      ...priceList,
      ...partial,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCoverUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setUploadingCover(true);
      const dataUrl = await compressImageFile(file, 960);
      patch({ coverImage: dataUrl });
      onToast('Foto sampul diperbarui. Catatan: foto unggahan lokal tidak ikut dalam URL share.');
    } catch {
      onToast('Gagal memuat foto. Coba gunakan file JPG/PNG lainnya.');
    } finally {
      setUploadingCover(false);
      event.target.value = '';
    }
  };

  const addPackage = () => {
    const nextIdx = priceList.packages.length + 1;
    const newPkg: PackageItem = {
      id: `${priceList.id}-pkg-${Date.now().toString(36)}`,
      name: `Paket Baru ${nextIdx}`,
      subtitle: 'Cocok untuk kebutuhan spesial Anda',
      price: 1500000,
      duration: '3 Jam Liputan',
      featured: false,
      deliverables: [
        '1 Photographer',
        '80+ foto pilihan color-graded',
        'Private online gallery',
      ],
    };
    patch({ packages: [...priceList.packages, newPkg] });
  };

  const updatePackage = (index: number, partial: Partial<PackageItem>) => {
    const updated = priceList.packages.map((pkg, idx) =>
      idx === index ? { ...pkg, ...partial } : pkg,
    );
    patch({ packages: updated });
  };

  const movePackage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= priceList.packages.length) return;
    const next = [...priceList.packages];
    [next[index], next[target]] = [next[target], next[index]];
    patch({ packages: next });
  };

  const removePackage = (index: number) => {
    if (priceList.packages.length <= 1) {
      onToast('Minimal harus ada 1 paket foto.');
      return;
    }
    patch({ packages: priceList.packages.filter((_, idx) => idx !== index) });
  };

  const addAddon = () => {
    const newItem: AddonItem = {
      id: `${priceList.id}-add-${Date.now().toString(36)}`,
      name: 'Tambahan Baru',
      price: 350000,
      unit: 'per item',
    };
    patch({ addons: [...priceList.addons, newItem] });
  };

  const updateAddon = (index: number, partial: Partial<AddonItem>) => {
    patch({
      addons: priceList.addons.map((item, idx) =>
        idx === index ? { ...item, ...partial } : item,
      ),
    });
  };

  const removeAddon = (index: number) => {
    patch({ addons: priceList.addons.filter((_, idx) => idx !== index) });
  };

  const addStep = () => {
    const nextStep: BookingStep = {
      id: `${priceList.id}-bs-${Date.now().toString(36)}`,
      title: 'Langkah Baru',
      detail: 'Jelaskan alur pemesanan singkat di sini.',
    };
    patch({ bookingSteps: [...priceList.bookingSteps, nextStep] });
  };

  const updateStep = (index: number, partial: Partial<BookingStep>) => {
    patch({
      bookingSteps: priceList.bookingSteps.map((s, idx) =>
        idx === index ? { ...s, ...partial } : s,
      ),
    });
  };

  const removeStep = (index: number) => {
    patch({ bookingSteps: priceList.bookingSteps.filter((_, idx) => idx !== index) });
  };

  const addFaq = () => {
    const nextFaq: FaqItem = {
      id: `${priceList.id}-faq-${Date.now().toString(36)}`,
      question: 'Pertanyaan baru?',
      answer: 'Tuliskan jawaban singkat dan ramah untuk klien.',
    };
    patch({ faqs: [...priceList.faqs, nextFaq] });
  };

  const updateFaq = (index: number, partial: Partial<FaqItem>) => {
    patch({
      faqs: priceList.faqs.map((f, idx) => (idx === index ? { ...f, ...partial } : f)),
    });
  };

  const removeFaq = (index: number) => {
    patch({ faqs: priceList.faqs.filter((_, idx) => idx !== index) });
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (!/^\d{4,6}$/.test(cleaned)) {
      setPinError('PIN harus berupa 4 hingga 6 angka.');
      return;
    }
    setPinError('');
    await onEnablePin(cleaned);
    setNewPin('');
  };

  const tabs: Array<{ id: EditorTab; label: string }> = [
    { id: 'info', label: 'Info' },
    { id: 'gaya', label: 'Gaya' },
    { id: 'paket', label: 'Paket' },
    { id: 'addon', label: 'Add-On' },
    { id: 'faq', label: 'FAQ' },
    { id: 'kunci', label: 'Kunci' },
  ];

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white border border-[#ded8cf] text-[#1c1917] placeholder:text-[#9a9188] focus:border-[#1c1917] focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[#5e5852] mb-1.5';

  return (
    <div className="h-screen flex flex-col bg-[#f3f1ed] text-[#1c1917] overflow-hidden">
      {/* Editor Top Bar */}
      <header className="h-14 shrink-0 bg-white border-b border-[#e5e0d9] px-4 sm:px-5 flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5e5852] hover:text-[#1c1917] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Koleksi</span>
          </button>
          <span className="text-[#d6d0c7]" aria-hidden="true">/</span>
          <h1 className="text-sm font-semibold truncate">{priceList.title || 'Tanpa Judul'}</h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop / Mobile preview switch */}
          <div className="hidden md:flex items-center gap-0.5 p-0.5 bg-[#f1eee9] mr-1">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Tampilan desktop"
              title="Tampilan desktop"
              className={`p-1.5 transition-colors ${
                viewport === 'desktop'
                  ? 'bg-white text-[#1c1917] shadow-xs'
                  : 'text-[#78716c] hover:text-[#1c1917]'
              }`}
            >
              <Monitor className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Tampilan ponsel"
              title="Tampilan ponsel"
              className={`p-1.5 transition-colors ${
                viewport === 'mobile'
                  ? 'bg-white text-[#1c1917] shadow-xs'
                  : 'text-[#78716c] hover:text-[#1c1917]'
              }`}
            >
              <Smartphone className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onPreviewClient}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium border border-[#d6d0c7] text-[#1c1917] hover:bg-[#f5f2ee] transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Preview Klien</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-[#1c1917] text-white hover:bg-[#322d29] transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            Bagikan Klien
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Control Panel */}
        <aside className="w-full lg:w-[410px] shrink-0 bg-[#faf9f7] border-b lg:border-b-0 lg:border-r border-[#e5e0d9] flex flex-col max-h-[48vh] lg:max-h-none no-print">
          {/* Tabs */}
          <div
            className="flex border-b border-[#e5e0d9] px-2 bg-white overflow-x-auto subtle-scroll shrink-0"
            role="tablist"
            aria-label="Bagian editor"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1c1917] text-[#1c1917]'
                      : 'border-transparent text-[#78716c] hover:text-[#1c1917]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto subtle-scroll p-5 space-y-5">
            {!validation.valid && (
              <div className="p-3 border border-[#fdba74] bg-[#fff7ed] text-xs text-[#9a3412] space-y-1">
                <p className="font-semibold">Ada data yang perlu dilengkapi:</p>
                {Object.values(validation.errors)
                  .slice(0, 3)
                  .map((err, i) => (
                    <p key={i}>· {err}</p>
                  ))}
              </div>
            )}

            {/* TAB 1: INFO */}
            {activeTab === 'info' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="field-category" className={labelClass}>
                    Kategori Foto
                  </label>
                  <select
                    id="field-category"
                    value={priceList.category}
                    onChange={(e) => patch({ category: e.target.value as CategoryId })}
                    className={inputClass}
                  >
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="field-studio" className={labelClass}>
                      Nama Studio
                    </label>
                    <input
                      id="field-studio"
                      type="text"
                      value={priceList.studioName}
                      onChange={(e) => patch({ studioName: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="field-season" className={labelClass}>
                      Label Edisi / Tahun
                    </label>
                    <input
                      id="field-season"
                      type="text"
                      value={priceList.seasonLabel}
                      onChange={(e) => patch({ seasonLabel: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="field-title" className={labelClass}>
                    Judul Utama
                  </label>
                  <input
                    id="field-title"
                    type="text"
                    value={priceList.title}
                    onChange={(e) => patch({ title: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="field-subtitle" className={labelClass}>
                    Subjudul Singkat
                  </label>
                  <textarea
                    id="field-subtitle"
                    rows={2}
                    value={priceList.subtitle}
                    onChange={(e) => patch({ subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="field-intro" className={labelClass}>
                    Catatan Pembuka untuk Klien
                  </label>
                  <textarea
                    id="field-intro"
                    rows={4}
                    value={priceList.introNote}
                    onChange={(e) => patch({ introNote: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="pt-3 border-t border-[#e5e0d9] space-y-3">
                  <p className="text-xs font-semibold text-[#1c1917]">Kontak & Lokasi</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="field-wa" className={labelClass}>
                        No. WhatsApp
                      </label>
                      <input
                        id="field-wa"
                        type="tel"
                        value={priceList.whatsapp}
                        onChange={(e) => patch({ whatsapp: e.target.value })}
                        placeholder="081234567890"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="field-ig" className={labelClass}>
                        Instagram
                      </label>
                      <input
                        id="field-ig"
                        type="text"
                        value={priceList.instagram}
                        onChange={(e) => patch({ instagram: e.target.value })}
                        placeholder="@namastudio"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="field-location" className={labelClass}>
                      Kota / Area Layanan
                    </label>
                    <input
                      id="field-location"
                      type="text"
                      value={priceList.location}
                      onChange={(e) => patch({ location: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="field-tagline" className={labelClass}>
                      Tagline Footer
                    </label>
                    <input
                      id="field-tagline"
                      type="text"
                      value={priceList.studioTagline}
                      onChange={(e) => patch({ studioTagline: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Cover Photo */}
                <div className="pt-3 border-t border-[#e5e0d9] space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#1c1917]">Foto Sampul</p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingCover}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1917] underline underline-offset-4 hover:opacity-75"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      {uploadingCover ? 'Memproses...' : 'Unggah Sendiri'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                      aria-label="Unggah foto sampul"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {COVER_GALLERY_OPTIONS.map((opt) => {
                      const active = priceList.coverImage === opt.url;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patch({ coverImage: opt.url })}
                          className={`relative aspect-[3/4] overflow-hidden border transition-all ${
                            active
                              ? 'border-[#1c1917] ring-1 ring-[#1c1917]'
                              : 'border-[#e5e0d9] hover:border-[#a8a198]'
                          }`}
                          title={opt.label}
                        >
                          <img
                            src={opt.url}
                            alt={opt.label}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Estimator toggle */}
                <div className="pt-3 border-t border-[#e5e0d9]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={priceList.showEstimator}
                      onChange={(e) => patch({ showEstimator: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#1c1917]"
                    />
                    <span className="text-xs leading-relaxed text-[#5e5852]">
                      <strong className="text-[#1c1917] block">Aktifkan Estimator Klien</strong>
                      Klien bisa memilih paket & mencentang add-on untuk melihat total estimasi sebelum klik WhatsApp.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* TAB 2: GAYA (Templates & Wedding Fonts) */}
            {activeTab === 'gaya' && (
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#1c1917]">Template Estetik</p>
                  <div className="grid grid-cols-1 gap-2.5">
                    {TEMPLATES.map((tpl) => {
                      const active = priceList.templateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() =>
                            patch({
                              templateId: tpl.id,
                              fontPairingId: tpl.recommendedFont,
                              accentOverride: '',
                            })
                          }
                          className={`p-3.5 text-left border transition-all flex items-center justify-between gap-3 ${
                            active
                              ? 'border-[#1c1917] ring-1 ring-[#1c1917] bg-white'
                              : 'border-[#e5e0d9] bg-white hover:border-[#bfb6aa]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1c1917]">{tpl.name}</p>
                            <p className="text-xs text-[#655f59] truncate">
                              {tpl.bestFor} · {tpl.mood}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                            <span
                              className="w-5 h-5 border border-black/10"
                              style={{ backgroundColor: tpl.bg }}
                            />
                            <span
                              className="w-5 h-5 border border-black/10"
                              style={{ backgroundColor: tpl.accent }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-[#e5e0d9]">
                  <p className="text-xs font-semibold text-[#1c1917]">Pasangan Font Wedding</p>
                  <div className="space-y-2">
                    {FONT_PAIRINGS.map((font) => {
                      const active = priceList.fontPairingId === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => patch({ fontPairingId: font.id })}
                          className={`w-full p-3.5 text-left border transition-all ${
                            active
                              ? 'border-[#1c1917] ring-1 ring-[#1c1917] bg-white'
                              : 'border-[#e5e0d9] bg-white hover:border-[#bfb6aa]'
                          }`}
                        >
                          <p
                            className="text-2xl leading-tight text-[#1c1917]"
                            style={{
                              fontFamily: font.scriptFont ?? font.displayFont,
                              fontStyle: font.scriptFont ? 'normal' : font.displayStyle,
                            }}
                          >
                            {font.sampleText}
                          </p>
                          <p className="text-xs text-[#655f59] mt-1">
                            {font.name} · {font.character}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-[#e5e0d9]">
                  <p className="text-xs font-semibold text-[#1c1917]">Warna Aksen</p>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_PRESETS.map((swatch) => {
                      const active = (priceList.accentOverride || '') === swatch.value;
                      return (
                        <button
                          key={swatch.label}
                          type="button"
                          onClick={() => patch({ accentOverride: swatch.value })}
                          className={`px-2.5 py-1.5 text-xs border flex items-center gap-1.5 transition-colors ${
                            active
                              ? 'border-[#1c1917] bg-white font-medium'
                              : 'border-[#e2dcd4] bg-white text-[#5e5852] hover:border-[#a8a198]'
                          }`}
                        >
                          {swatch.value && (
                            <span
                              className="w-3 h-3 border border-black/15 shrink-0"
                              style={{ backgroundColor: swatch.value }}
                              aria-hidden="true"
                            />
                          )}
                          {swatch.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PAKET */}
            {activeTab === 'paket' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#1c1917]">
                    Daftar Paket ({priceList.packages.length})
                  </p>
                  <button
                    type="button"
                    onClick={addPackage}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1917] underline underline-offset-4 hover:opacity-75"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Tambah Paket
                  </button>
                </div>

                <div className="space-y-4">
                  {priceList.packages.map((pkg, idx) => (
                    <div
                      key={pkg.id}
                      className="p-4 bg-white border border-[#e5e0d9] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#f0ece6]">
                        <span className="text-xs font-semibold text-[#655f59] tabular-nums">
                          Paket 0{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => movePackage(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Geser atas paket ${pkg.name}`}
                            className="p-1 text-[#78716c] hover:text-[#1c1917] disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePackage(idx, 1)}
                            disabled={idx === priceList.packages.length - 1}
                            aria-label={`Geser bawah paket ${pkg.name}`}
                            className="p-1 text-[#78716c] hover:text-[#1c1917] disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePackage(idx)}
                            aria-label={`Hapus paket ${pkg.name}`}
                            className="p-1 text-[#78716c] hover:text-[#9a3412]"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>Nama Paket</label>
                          <input
                            type="text"
                            value={pkg.name}
                            onChange={(e) => updatePackage(idx, { name: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Durasi</label>
                          <input
                            type="text"
                            value={pkg.duration}
                            onChange={(e) => updatePackage(idx, { duration: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Deskripsi Singkat</label>
                        <input
                          type="text"
                          value={pkg.subtitle}
                          onChange={(e) => updatePackage(idx, { subtitle: e.target.value })}
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>Harga (Rp)</label>
                          <input
                            type="number"
                            min={0}
                            step={50000}
                            value={pkg.price}
                            onChange={(e) =>
                              updatePackage(idx, { price: Number(e.target.value) || 0 })
                            }
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Harga Coret (opsional)</label>
                          <input
                            type="number"
                            min={0}
                            step={50000}
                            value={pkg.originalPrice ?? ''}
                            onChange={(e) =>
                              updatePackage(idx, {
                                originalPrice: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              })
                            }
                            placeholder="Kosongkan jika tidak ada"
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Fasilitas (1 baris = 1 poin)
                        </label>
                        <textarea
                          rows={4}
                          value={pkg.deliverables.join('\n')}
                          onChange={(e) =>
                            updatePackage(idx, {
                              deliverables: e.target.value
                                .split('\n')
                                .map((line) => line.replace(/^[-•]\s*/, '')),
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#5e5852]">
                        <input
                          type="checkbox"
                          checked={Boolean(pkg.featured)}
                          onChange={(e) => updatePackage(idx, { featured: e.target.checked })}
                          className="w-3.5 h-3.5 accent-[#1c1917]"
                        />
                        Tandai sebagai "Paling diminati"
                      </label>

                      <PackageGalleryEditor
                        packageName={pkg.name || `Paket ${idx + 1}`}
                        photos={pkg.gallery ?? []}
                        onChange={(nextGallery) =>
                          updatePackage(idx, { gallery: nextGallery })
                        }
                        onToast={onToast}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: ADD-ON */}
            {activeTab === 'addon' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#1c1917]">
                    Layanan Tambahan ({priceList.addons.length})
                  </p>
                  <button
                    type="button"
                    onClick={addAddon}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1917] underline underline-offset-4 hover:opacity-75"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Tambah Add-On
                  </button>
                </div>

                {priceList.addons.length === 0 ? (
                  <p className="text-xs text-[#78716c] py-6 text-center border border-dashed border-[#d6d0c7]">
                    Belum ada add-on. Klik "Tambah Add-On" bila diperlukan.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {priceList.addons.map((addon, idx) => (
                      <div
                        key={addon.id}
                        className="p-3.5 bg-white border border-[#e5e0d9] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={addon.name}
                            onChange={(e) => updateAddon(idx, { name: e.target.value })}
                            aria-label="Nama add-on"
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() => removeAddon(idx)}
                            aria-label={`Hapus add-on ${addon.name}`}
                            className="p-2 text-[#78716c] hover:text-[#9a3412] shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min={0}
                            step={25000}
                            value={addon.price}
                            onChange={(e) =>
                              updateAddon(idx, { price: Number(e.target.value) || 0 })
                            }
                            aria-label="Harga add-on"
                            className={`${inputClass} tabular-nums`}
                          />
                          <input
                            type="text"
                            value={addon.unit}
                            onChange={(e) => updateAddon(idx, { unit: e.target.value })}
                            placeholder="per jam / flat"
                            aria-label="Satuan add-on"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: FAQ, ALUR BOOKING & TERMS */}
            {activeTab === 'faq' && (
              <div className="space-y-6">
                {/* Booking Steps */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#1c1917]">Alur Booking</p>
                    <button
                      type="button"
                      onClick={addStep}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1917] underline underline-offset-4"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Tambah
                    </button>
                  </div>
                  {priceList.bookingSteps.map((step, idx) => (
                    <div
                      key={step.id}
                      className="p-3 bg-white border border-[#e5e0d9] space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) => updateStep(idx, { title: e.target.value })}
                          aria-label={`Judul langkah ${idx + 1}`}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeStep(idx)}
                          aria-label={`Hapus langkah ${idx + 1}`}
                          className="p-1.5 text-[#78716c] hover:text-[#9a3412]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={step.detail}
                        onChange={(e) => updateStep(idx, { detail: e.target.value })}
                        aria-label={`Detail langkah ${idx + 1}`}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                {/* FAQ */}
                <div className="space-y-3 pt-4 border-t border-[#e5e0d9]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#1c1917]">FAQ</p>
                    <button
                      type="button"
                      onClick={addFaq}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1917] underline underline-offset-4"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Tambah FAQ
                    </button>
                  </div>
                  {priceList.faqs.map((faq, idx) => (
                    <div
                      key={faq.id}
                      className="p-3 bg-white border border-[#e5e0d9] space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => updateFaq(idx, { question: e.target.value })}
                          aria-label={`Pertanyaan ${idx + 1}`}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeFaq(idx)}
                          aria-label={`Hapus FAQ ${idx + 1}`}
                          className="p-1.5 text-[#78716c] hover:text-[#9a3412]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                        aria-label={`Jawaban ${idx + 1}`}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                {/* Terms */}
                <div className="space-y-2 pt-4 border-t border-[#e5e0d9]">
                  <label htmlFor="field-terms" className="text-xs font-semibold text-[#1c1917] block">
                    Catatan & Syarat Ketentuan (1 baris = 1 poin)
                  </label>
                  <textarea
                    id="field-terms"
                    rows={4}
                    value={priceList.terms.join('\n')}
                    onChange={(e) =>
                      patch({
                        terms: e.target.value.split('\n').filter((line) => line.length > 0),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* TAB 6: KUNCI ADMIN */}
            {activeTab === 'kunci' && (
              <div className="space-y-5">
                <div className="p-4 bg-white border border-[#e5e0d9] space-y-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#1c1917]" aria-hidden="true" />
                    <p className="text-sm font-semibold">PIN Kunci Mode Admin</p>
                  </div>
                  <p className="text-xs leading-relaxed text-[#655f59]">
                    Lindungi mode edit di browser ini dengan PIN 4–6 angka agar aman saat membuka price list di depan klien. Tautan share klien selalu bersifat baca saja.
                  </p>

                  {security.pinEnabled ? (
                    <div className="space-y-3 pt-2">
                      <p className="text-xs font-medium text-[#3f5a4a]">
                        Status: PIN admin sedang aktif di perangkat ini.
                      </p>
                      <button
                        type="button"
                        onClick={onDisablePin}
                        className="px-3.5 py-2 text-xs font-medium border border-[#d6d0c7] hover:bg-[#f5f2ee] transition-colors"
                      >
                        Nonaktifkan PIN
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSavePin} className="space-y-2.5 pt-2">
                      <label htmlFor="new-pin-input" className={labelClass}>
                        Buat PIN Baru (4–6 angka)
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="new-pin-input"
                          type="password"
                          inputMode="numeric"
                          maxLength={6}
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                          placeholder="Contoh: 2468"
                          className={`${inputClass} tabular-nums tracking-widest`}
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 text-xs font-medium bg-[#1c1917] text-white hover:bg-[#322d29] whitespace-nowrap shrink-0"
                        >
                          Aktifkan
                        </button>
                      </div>
                      {pinError && <p className="text-xs text-[#9a3412]">{pinError}</p>}
                    </form>
                  )}
                </div>

                <div className="p-4 bg-white border border-[#e5e0d9] space-y-3">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-[#1c1917]" aria-hidden="true" />
                    <p className="text-sm font-semibold">Reset Koleksi Awal</p>
                  </div>
                  <p className="text-xs leading-relaxed text-[#655f59]">
                    Mengembalikan seluruh koleksi price list ke preset awal (Wedding, Prewed, Tunangan, Aqiqah, Family, Wisuda).
                  </p>
                  {confirmReset ? (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllData();
                          setConfirmReset(false);
                        }}
                        className="px-3 py-1.5 text-xs font-medium bg-[#9a3412] text-white"
                      >
                        Ya, Reset Sekarang
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 text-xs font-medium text-[#655f59]"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="px-3.5 py-2 text-xs font-medium border border-[#d6d0c7] hover:bg-[#f5f2ee] transition-colors"
                    >
                      Kembalikan ke Default
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right Live Preview Canvas */}
        <main className="flex-1 overflow-y-auto subtle-scroll bg-[#e7e4de] p-4 sm:p-6 lg:p-8 flex justify-center items-start print-full">
          <div
            className={`transition-all duration-300 bg-white shadow-[0_18px_50px_rgba(0,0,0,0.08)] overflow-hidden print-full ${
              viewport === 'mobile'
                ? 'w-[390px] max-w-full border border-[#d6d0c7]'
                : 'w-full max-w-[1040px]'
            }`}
          >
            <PriceListPreview
              priceList={priceList}
              compactMobile={viewport === 'mobile'}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
