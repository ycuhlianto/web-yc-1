import { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  Lock,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  CATEGORY_MAP,
  FONT_PAIRING_MAP,
  FONT_PAIRINGS,
  TEMPLATE_MAP,
  TEMPLATES,
} from '../data/templates';
import type { CategoryId, PriceList, TemplateId } from '../types/pricelist';
import { filterPriceLists, formatIDR, getLowestPackagePrice } from '../utils/pricelistLogic';
import { EditorialImage } from './EditorialImage';

interface CollectionHubProps {
  priceLists: PriceList[];
  pinEnabled: boolean;
  isUnlocked: boolean;
  onCreateNew: (presetTemplate?: TemplateId) => void;
  onEdit: (id: string) => void;
  onPreviewClient: (priceList: PriceList) => void;
  onShare: (priceList: PriceList) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onLockAdmin: () => void;
  onUnlockRequest: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export function CollectionHub({
  priceLists,
  pinEnabled,
  isUnlocked,
  onCreateNew,
  onEdit,
  onPreviewClient,
  onShare,
  onDuplicate,
  onDelete,
  onLockAdmin,
  onUnlockRequest,
  onExportBackup,
  onImportBackup,
}: CollectionHubProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredLists = useMemo(
    () => filterPriceLists(priceLists, selectedCategory, searchQuery),
    [priceLists, selectedCategory, searchQuery],
  );

  const filterTabs: Array<{ id: CategoryId | 'all'; label: string }> = [
    { id: 'all', label: 'Semua' },
    ...CATEGORY_LIST.filter((cat) => cat.id !== 'custom').map((cat) => ({
      id: cat.id,
      label: cat.shortLabel,
    })),
  ];

  const handleImportChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportBackup(file);
    }
    event.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[#f8f7f5] text-[#1c1917] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#f8f7f5]/95 backdrop-blur-sm border-b border-[#e5e0d9] no-print">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#koleksi"
            className="text-2xl font-medium tracking-tight text-[#1c1917] whitespace-nowrap shrink-0"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Cerita.
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5e5852]">
            <a
              href="#koleksi"
              className="hover:text-[#1c1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Koleksi
            </a>
            <a
              href="#template"
              className="hover:text-[#1c1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Template
            </a>
            <a
              href="#panduan"
              className="hover:text-[#1c1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Panduan
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onCreateNew()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#1c1917] text-[#faf9f7] hover:bg-[#322d29] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Buat Baru
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Compact Editorial Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-10 border-b border-[#e5e0d9]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-[13px] text-[#655f59] flex items-center gap-2">
                <span>Ruang Admin Studio</span>
                <span aria-hidden="true">·</span>
                <span>{priceLists.length} Price List Tersimpan</span>
                {pinEnabled && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{isUnlocked ? 'Admin Aktif' : 'Terkunci PIN'}</span>
                  </>
                )}
              </p>
              <h1
                className="text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.06] font-normal italic tracking-[-0.015em] text-balance"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Katalog harga foto yang siap dibagikan ke klien.
              </h1>
              <p className="text-[15px] leading-relaxed text-[#5e5852] max-w-xl">
                Pilih template estetik untuk wedding, prewedding, tunangan, aqiqah, family, atau wisuda. Edit bebas sebagai admin, lalu kirim tautan bersih khusus klien.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {pinEnabled && (
                <button
                  type="button"
                  onClick={isUnlocked ? onLockAdmin : onUnlockRequest}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#d6d0c7] text-[#1c1917] hover:bg-[#efece6] transition-colors whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  {isUnlocked ? 'Kunci Mode Admin' : 'Buka Kunci Admin'}
                </button>
              )}
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#d6d0c7] text-[#1c1917] hover:bg-[#efece6] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Backup JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#d6d0c7] text-[#1c1917] hover:bg-[#efece6] transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                Impor
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportChange}
                className="hidden"
                aria-label="Impor backup JSON"
              />
            </div>
          </div>
        </section>

        {/* Collection Grid Section */}
        <section id="koleksi" className="max-w-7xl mx-auto px-6 py-10 scroll-mt-20">
          {/* Controls bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div
              className="flex items-center gap-1 p-1 bg-[#efece7] overflow-x-auto subtle-scroll"
              role="tablist"
              aria-label="Filter kategori price list"
            >
              {filterTabs.map((tab) => {
                const active = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#ffffff] text-[#1c1917] shadow-xs'
                        : 'text-[#655f59] hover:text-[#1c1917]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#78716c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau paket..."
                aria-label="Cari price list"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#e2dcd4] text-[#1c1917] placeholder:text-[#8c847c] focus:border-[#1c1917] focus:outline-none"
              />
            </div>
          </div>

          {/* Empty state */}
          {filteredLists.length === 0 ? (
            <div className="py-20 text-center border border-[#e5e0d9] bg-white px-6">
              <p
                className="text-3xl italic text-[#1c1917] mb-2"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Tidak ada price list yang cocok
              </p>
              <p className="text-sm text-[#655f59] mb-6">
                Coba ubah filter kategori atau kata kunci pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-sm font-medium border border-[#d6d0c7] hover:bg-[#f3f0ec] transition-colors"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredLists.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                const tpl = TEMPLATE_MAP[item.templateId];
                const lowest = getLowestPackagePrice(item);
                const font = FONT_PAIRING_MAP[item.fontPairingId];
                const isConfirmingDelete = confirmDeleteId === item.id;

                return (
                  <article
                    key={item.id}
                    className="group bg-white border border-[#e5e0d9] flex flex-col overflow-hidden transition-colors hover:border-[#bfb6aa]"
                  >
                    {/* Cover preview */}
                    <button
                      type="button"
                      onClick={() => onEdit(item.id)}
                      className="relative aspect-[4/3] w-full overflow-hidden text-left bg-[#efece7]"
                      aria-label={`Edit ${item.title}`}
                    >
                      <EditorialImage
                        src={item.coverImage}
                        alt={`Sampul ${item.title}`}
                        fallbackLabel={cat.label}
                        className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-[#faf8f5]">
                        <p className="text-xs text-white/80 mb-0.5 flex items-center gap-1.5">
                          <span>{cat.shortLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{tpl.name}</span>
                        </p>
                        <h3
                          className="text-2xl leading-tight font-normal truncate"
                          style={{
                            fontFamily: font.displayFont,
                            fontStyle: font.displayStyle,
                          }}
                        >
                          {item.title}
                        </h3>
                      </div>
                    </button>

                    {/* Details */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2">
                        <p className="text-xs text-[#655f59] flex items-center gap-1.5 truncate">
                          <span>{item.studioName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.seasonLabel}</span>
                        </p>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm text-[#655f59] tabular-nums">
                            {item.packages.length} paket
                          </span>
                          <span className="text-sm font-semibold text-[#1c1917] tabular-nums">
                            Mulai {formatIDR(lowest)}
                          </span>
                        </div>
                      </div>

                      {/* Clean Action Row */}
                      {isConfirmingDelete ? (
                        <div className="pt-3 border-t border-[#ece7e0] flex items-center justify-between gap-2">
                          <span className="text-xs text-[#9a3412] font-medium">
                            Hapus price list?
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs font-medium text-[#655f59] hover:text-[#1c1917]"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-medium bg-[#9a3412] text-white hover:bg-[#7c2d12]"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-[#ece7e0] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(item.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1c1917] text-white hover:bg-[#322d29] transition-colors whitespace-nowrap"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => onShare(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#d9d3ca] text-[#1c1917] hover:bg-[#f5f2ee] transition-colors whitespace-nowrap"
                            >
                              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Bagikan
                            </button>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onPreviewClient(item)}
                              title={`Preview klien ${item.title}`}
                              aria-label={`Preview klien ${item.title}`}
                              className="p-2 text-[#655f59] hover:text-[#1c1917] hover:bg-[#f3f0ec] transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicate(item.id)}
                              title={`Duplikat ${item.title}`}
                              aria-label={`Duplikat ${item.title}`}
                              className="p-2 text-[#655f59] hover:text-[#1c1917] hover:bg-[#f3f0ec] transition-colors"
                            >
                              <Copy className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title={`Hapus ${item.title}`}
                              aria-label={`Hapus ${item.title}`}
                              className="p-2 text-[#655f59] hover:text-[#9a3412] hover:bg-[#fef2f2] transition-colors"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Template & Font Showcase */}
        <section
          id="template"
          className="max-w-7xl mx-auto px-6 py-14 border-t border-[#e5e0d9] scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[13px] text-[#655f59] mb-1.5">Pilihan Estetika</p>
              <h2
                className="text-3xl sm:text-4xl font-normal italic"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Template & Tipografi Wedding
              </h2>
            </div>
            <p className="text-sm text-[#655f59] max-w-md">
              Setiap template dapat dipadukan bebas dengan salah satu dari 6 pasangan font wedding elegan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {TEMPLATES.map((tpl) => {
              const font = FONT_PAIRING_MAP[tpl.recommendedFont];
              return (
                <div
                  key={tpl.id}
                  className="p-6 border flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: tpl.bg,
                    borderColor: tpl.border,
                    color: tpl.ink,
                  }}
                >
                  <div>
                    <p className="text-xs mb-3 flex items-center gap-1.5" style={{ color: tpl.inkMuted }}>
                      <span>{tpl.bestFor}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tpl.coverLayout === 'split' ? 'Split' : tpl.coverLayout === 'centered' ? 'Arch' : 'Poster'}</span>
                    </p>
                    <p
                      className="text-3xl leading-tight mb-2"
                      style={{
                        fontFamily: font.displayFont,
                        fontStyle: font.displayStyle,
                      }}
                    >
                      {tpl.name}
                    </p>
                    <p className="text-xs" style={{ color: tpl.inkMuted }}>
                      {tpl.mood}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: tpl.border }}>
                    <span className="text-xs" style={{ color: tpl.inkMuted }}>
                      {font.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onCreateNew(tpl.id)}
                      className="text-xs font-medium underline underline-offset-4 hover:opacity-75 whitespace-nowrap"
                      style={{ color: tpl.isDark ? tpl.accent : tpl.ink }}
                    >
                      Pakai template
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Font Pairing Specimen Row */}
          <div className="border-t border-[#e5e0d9] pt-8">
            <p className="text-[13px] text-[#655f59] mb-5">Koleksi Pasangan Font</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
              {FONT_PAIRINGS.map((font) => (
                <div key={font.id} className="pb-5 border-b border-[#e5e0d9]">
                  <p
                    className="text-3xl leading-snug text-[#1c1917]"
                    style={{
                      fontFamily: font.scriptFont ?? font.displayFont,
                      fontStyle: font.scriptFont ? 'normal' : font.displayStyle,
                    }}
                  >
                    {font.sampleText}
                  </p>
                  <p className="text-xs text-[#655f59] mt-1 flex items-center gap-1.5">
                    <span className="font-medium text-[#1c1917]">{font.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{font.character}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Simple Guide Section */}
        <section
          id="panduan"
          className="max-w-7xl mx-auto px-6 py-14 border-t border-[#e5e0d9] scroll-mt-20"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <span
                className="text-2xl italic text-[#78716c] block"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                01
              </span>
              <h3 className="text-base font-semibold">Edit Sebagai Admin</h3>
              <p className="text-sm leading-relaxed text-[#5e5852]">
                Ubah nama studio, harga paket, daftar fasilitas, add-on, FAQ, foto sampul, hingga font wedding kapan saja. Semua tersimpan otomatis di browser ini.
              </p>
            </div>
            <div className="space-y-2">
              <span
                className="text-2xl italic text-[#78716c] block"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                02
              </span>
              <h3 className="text-base font-semibold">Kirim Tautan Khusus Klien</h3>
              <p className="text-sm leading-relaxed text-[#5e5852]">
                Tautan share memuat versi baca saja tanpa tombol edit. Data dikemas langsung di dalam tautan sehingga bisa dibuka klien di perangkat mana pun.
              </p>
            </div>
            <div className="space-y-2">
              <span
                className="text-2xl italic text-[#78716c] block"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                03
              </span>
              <h3 className="text-base font-semibold">Download Story & PDF</h3>
              <p className="text-sm leading-relaxed text-[#5e5852]">
                Ekspor poster vertikal PNG siap unggah ke Instagram Story / WhatsApp Status, atau cetak langsung sebagai katalog PDF ukuran A4 yang rapi.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e0d9] py-6 px-6 text-center text-xs text-[#78716c]">
        Cerita. — Studio Pembuat Price List Fotografi
      </footer>
    </div>
  );
}
