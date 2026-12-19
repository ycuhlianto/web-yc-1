import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { CATEGORY_MAP, FONT_PAIRING_MAP, TEMPLATE_MAP } from '../data/templates';
import type { AddonItem, PackageItem, PriceList } from '../types/pricelist';
import {
  buildWhatsAppBookingUrl,
  calculateEstimatedTotal,
  formatIDR,
} from '../utils/pricelistLogic';
import { EditorialImage } from './EditorialImage';
import { PortfolioLightbox } from './PortfolioLightbox';

interface PriceListPreviewProps {
  priceList: PriceList;
  compactMobile?: boolean;
  isClientView?: boolean;
}

export function PriceListPreview({
  priceList,
  compactMobile = false,
  isClientView = false,
}: PriceListPreviewProps) {
  const template = TEMPLATE_MAP[priceList.templateId];
  const font = FONT_PAIRING_MAP[priceList.fontPairingId];
  const category = CATEGORY_MAP[priceList.category];
  const accent = priceList.accentOverride || template.accent;

  const defaultSelectedId = useMemo(() => {
    const featured = priceList.packages.find((pkg) => pkg.featured);
    return featured?.id ?? priceList.packages[0]?.id ?? null;
  }, [priceList.packages]);

  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(defaultSelectedId);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [openFaqId, setOpenFaqId] = useState<string | null>(priceList.faqs[0]?.id ?? null);
  const [lightboxState, setLightboxState] = useState<{
    packageName: string;
    packageId: string;
    index: number;
  } | null>(null);

  const selectedPackage: PackageItem | null = useMemo(() => {
    return (
      priceList.packages.find((pkg) => pkg.id === selectedPackageId) ??
      priceList.packages.find((pkg) => pkg.featured) ??
      priceList.packages[0] ??
      null
    );
  }, [priceList.packages, selectedPackageId]);

  const selectedAddons: AddonItem[] = useMemo(() => {
    return priceList.addons.filter((addon) => selectedAddonIds.includes(addon.id));
  }, [priceList.addons, selectedAddonIds]);

  const estimatedTotal = useMemo(
    () => calculateEstimatedTotal(selectedPackage, selectedAddons),
    [selectedPackage, selectedAddons],
  );

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const whatsappUrl = buildWhatsAppBookingUrl(priceList, selectedPackage, selectedAddons);

  const displayHeadingStyle: React.CSSProperties = {
    fontFamily: font.displayFont,
    fontStyle: font.displayStyle,
  };

  const scriptStyle: React.CSSProperties | undefined = font.scriptFont
    ? { fontFamily: font.scriptFont }
    : undefined;

  const padX = compactMobile ? 'px-5' : isClientView ? 'px-6 sm:px-10 md:px-16' : 'px-6 sm:px-10 lg:px-14';
  const maxInner = compactMobile ? 'max-w-full' : 'max-w-5xl mx-auto';

  const pkgGridClass = compactMobile
    ? 'grid grid-cols-1 gap-5'
    : priceList.packages.length === 1
      ? 'grid grid-cols-1 max-w-xl mx-auto gap-6'
      : priceList.packages.length === 2
        ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
        : 'grid grid-cols-1 md:grid-cols-3 gap-6';

  return (
    <article
      className="w-full min-h-full transition-colors duration-200 print-full"
      style={{
        backgroundColor: template.bg,
        color: template.ink,
        fontFamily: font.bodyFont,
      }}
      data-template={template.id}
      data-testid="pricelist-preview"
    >
      {/* Masthead */}
      <header
        className={`${padX} pt-8 pb-6 border-b`}
        style={{ borderColor: template.border }}
      >
        <div className={`${maxInner} flex items-center justify-between gap-4`}>
          <div className="min-w-0">
            {scriptStyle ? (
              <span
                className="text-2xl sm:text-3xl leading-none block truncate"
                style={{ ...scriptStyle, color: template.ink }}
              >
                {priceList.studioName}
              </span>
            ) : (
              <span
                className="text-xl sm:text-2xl font-medium tracking-tight block truncate"
                style={displayHeadingStyle}
              >
                {priceList.studioName}
              </span>
            )}
          </div>
          <div
            className="text-xs sm:text-[13px] flex items-center gap-2 shrink-0 whitespace-nowrap"
            style={{ color: template.inkMuted }}
          >
            <span>{category.shortLabel}</span>
            {priceList.seasonLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className={compactMobile ? 'hidden' : 'hidden sm:inline'}>
                  {priceList.seasonLabel}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Cover — 3 genuine editorial layouts */}
      {template.coverLayout === 'split' && (
        <section className={`${padX} ${compactMobile ? 'py-10' : 'py-14 md:py-20'}`}>
          <div
            className={`${maxInner} ${
              compactMobile
                ? 'flex flex-col gap-8'
                : 'grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-stretch'
            }`}
          >
            <div className="md:col-span-6 flex flex-col justify-center gap-8 py-2">
              <div className="space-y-4">
                <p
                  className="text-xs sm:text-[13px] flex items-center gap-2"
                  style={{ color: template.inkMuted }}
                >
                  <span>{category.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{priceList.location}</span>
                </p>
                {scriptStyle && (
                  <p
                    className="text-3xl sm:text-4xl -mb-2 leading-none"
                    style={{ ...scriptStyle, color: accent }}
                  >
                    {priceList.seasonLabel}
                  </p>
                )}
                <h1
                  className={`${
                    compactMobile
                      ? 'text-4xl leading-[1.06]'
                      : 'text-[clamp(2.6rem,5vw,4.25rem)] leading-[1.04]'
                  } font-normal tracking-[-0.015em] text-balance`}
                  style={displayHeadingStyle}
                >
                  {priceList.title}
                </h1>
                <p
                  className="text-sm sm:text-base leading-relaxed max-w-md"
                  style={{ color: template.inkMuted }}
                >
                  {priceList.subtitle}
                </p>
              </div>

              <div className="space-y-6 pt-6 border-t" style={{ borderColor: template.border }}>
                {priceList.introNote && (
                  <p
                    className="text-sm leading-[1.7] max-w-md"
                    style={{ color: template.inkMuted }}
                  >
                    {priceList.introNote}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#daftar-paket"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: accent, color: template.accentInk }}
                  >
                    Lihat Paket
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                    style={{ borderColor: template.border, color: template.ink }}
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Tanya Jadwal
                  </a>
                </div>
              </div>
            </div>

            <div className="md:col-span-6">
              <div
                className={`${
                  compactMobile ? 'aspect-[4/5]' : 'aspect-[3/4] md:max-h-[540px] md:h-full'
                } w-full overflow-hidden`}
              >
                <EditorialImage
                  src={priceList.coverImage}
                  alt={`Foto sampul ${priceList.title}`}
                  fallbackLabel={category.label}
                  isDark={template.isDark}
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {template.coverLayout === 'centered' && (
        <section className={`${padX} ${compactMobile ? 'py-10' : 'py-14 md:py-20'} text-center`}>
          <div className={`${maxInner} flex flex-col items-center`}>
            <p
              className="text-xs sm:text-[13px] flex items-center justify-center gap-2 mb-5"
              style={{ color: template.inkMuted }}
            >
              <span>{category.label}</span>
              <span aria-hidden="true">·</span>
              <span>{priceList.location}</span>
              {priceList.seasonLabel && !compactMobile && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{priceList.seasonLabel}</span>
                </>
              )}
            </p>
            {scriptStyle && (
              <p
                className="text-3xl sm:text-5xl mb-1 leading-none"
                style={{ ...scriptStyle, color: accent }}
              >
                With love, {priceList.studioName}
              </p>
            )}
            <h1
              className={`${
                compactMobile
                  ? 'text-4xl leading-[1.08]'
                  : 'text-[clamp(2.8rem,5.5vw,4.75rem)] leading-[1.04]'
              } font-normal tracking-[-0.015em] max-w-2xl text-balance`}
              style={displayHeadingStyle}
            >
              {priceList.title}
            </h1>
            <p
              className="mt-4 text-sm sm:text-base leading-relaxed max-w-xl"
              style={{ color: template.inkMuted }}
            >
              {priceList.subtitle}
            </p>

            <div
              className={`mt-9 w-full ${
                compactMobile ? 'max-w-full aspect-[4/5]' : 'max-w-md aspect-[3/4]'
              } overflow-hidden`}
              style={{ borderRadius: '999px 999px 0 0' }}
            >
              <EditorialImage
                src={priceList.coverImage}
                alt={`Foto sampul ${priceList.title}`}
                fallbackLabel={category.label}
                isDark={template.isDark}
                className="w-full h-full object-cover object-[50%_20%]"
              />
            </div>

            {priceList.introNote && (
              <p
                className="mt-9 text-sm sm:text-[15px] leading-[1.75] max-w-xl"
                style={{ color: template.inkMuted }}
              >
                {priceList.introNote}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#daftar-paket"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{ backgroundColor: accent, color: template.accentInk }}
              >
                Lihat Paket
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-medium border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                style={{ borderColor: template.border, color: template.ink }}
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Tanya Jadwal
              </a>
            </div>
          </div>
        </section>
      )}

      {template.coverLayout === 'poster' && (
        <section className={`${padX} ${compactMobile ? 'py-8' : 'py-10 md:py-14'}`}>
          <div className={`${maxInner}`}>
            <div
              className={`relative w-full ${
                compactMobile ? 'h-[430px]' : 'h-[540px] md:h-[620px]'
              } overflow-hidden`}
            >
              <EditorialImage
                src={priceList.coverImage}
                alt={`Foto sampul ${priceList.title}`}
                fallbackLabel={category.label}
                isDark={template.isDark}
                className="w-full h-full object-cover object-[50%_18%]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/38 to-black/10"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 md:p-12 flex flex-col gap-3 text-[#FAF8F5]">
                <p className="text-xs sm:text-[13px] flex items-center gap-2 text-white/85">
                  <span>{category.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{priceList.seasonLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{priceList.location}</span>
                </p>
                {scriptStyle && (
                  <p className="text-3xl sm:text-4xl -mb-2 text-white/95" style={scriptStyle}>
                    {priceList.studioTagline}
                  </p>
                )}
                <h1
                  className={`${
                    compactMobile
                      ? 'text-4xl leading-[1.06]'
                      : 'text-[clamp(2.8rem,5.6vw,4.75rem)] leading-[1.04]'
                  } font-medium tracking-[-0.015em] max-w-3xl text-balance`}
                  style={displayHeadingStyle}
                >
                  {priceList.title}
                </h1>
                <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
                  {priceList.subtitle}
                </p>
              </div>
            </div>

            {priceList.introNote && (
              <div
                className="pt-8 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b"
                style={{ borderColor: template.border }}
              >
                <p
                  className="text-sm sm:text-[15px] leading-[1.7] max-w-2xl"
                  style={{ color: template.inkMuted }}
                >
                  {priceList.introNote}
                </p>
                <a
                  href="#daftar-paket"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 self-start md:self-auto"
                  style={{ backgroundColor: accent, color: template.accentInk }}
                >
                  Pilih Paket
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Packages Section */}
      <section
        id="daftar-paket"
        className={`${padX} ${compactMobile ? 'py-10' : 'py-14 md:py-16'} border-t print-avoid-break scroll-mt-14`}
        style={{ borderColor: template.border }}
      >
        <div className={maxInner}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
            <div>
              <p className="text-xs sm:text-[13px] mb-2" style={{ color: template.inkMuted }}>
                01. Investasi & Paket
              </p>
              <h2
                className={`${compactMobile ? 'text-3xl' : 'text-3xl sm:text-4xl'} font-normal leading-tight`}
                style={displayHeadingStyle}
              >
                Pilihan Paket {category.shortLabel}
              </h2>
            </div>
            {priceList.showEstimator && (
              <p className="text-xs sm:text-[13px]" style={{ color: template.inkMuted }}>
                Klik paket untuk hitung estimasi booking
              </p>
            )}
          </div>

          <div className={pkgGridClass}>
            {priceList.packages.map((pkg, idx) => {
              const isSelected = priceList.showEstimator && selectedPackage?.id === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className="flex flex-col h-full p-6 sm:p-7 border transition-all duration-200 print-avoid-break"
                  style={{
                    backgroundColor: template.surface,
                    borderColor: isSelected || pkg.featured ? accent : template.border,
                    boxShadow: isSelected ? `0 0 0 1px ${accent}` : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-5" style={{ color: template.inkMuted }}>
                    <span className="tabular-nums">0{idx + 1}. {pkg.duration}</span>
                    {pkg.featured && (
                      <span className="font-medium" style={{ color: accent }}>
                        Paling diminati
                      </span>
                    )}
                  </div>

                  <h3
                    className="text-2xl sm:text-[28px] font-normal leading-tight"
                    style={displayHeadingStyle}
                  >
                    {pkg.name}
                  </h3>
                  {pkg.subtitle && (
                    <p
                      className="mt-2 text-sm leading-relaxed min-h-[2.5rem]"
                      style={{ color: template.inkMuted }}
                    >
                      {pkg.subtitle}
                    </p>
                  )}

                  <div
                    className="mt-6 pb-6 border-b"
                    style={{ borderColor: template.border }}
                  >
                    {typeof pkg.originalPrice === 'number' && pkg.originalPrice > pkg.price && (
                      <p
                        className="text-xs line-through tabular-nums mb-1"
                        style={{ color: template.inkMuted }}
                      >
                        {formatIDR(pkg.originalPrice)}
                      </p>
                    )}
                    <p
                      className="text-2xl sm:text-[28px] font-semibold tracking-tight tabular-nums"
                      style={{ color: template.ink }}
                    >
                      {formatIDR(pkg.price)}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3 flex-1">
                    {pkg.deliverables.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed">
                        <Check
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: accent }}
                          aria-hidden="true"
                        />
                        <span style={{ color: template.ink }}>{line}</span>
                      </li>
                    ))}
                  </ul>

                  {pkg.gallery && pkg.gallery.length > 0 && (
                    <div
                      className="mt-6 pt-5 border-t space-y-2.5"
                      style={{ borderColor: template.border }}
                    >
                      <p
                        className="text-xs flex items-center justify-between gap-2"
                        style={{ color: template.inkMuted }}
                      >
                        <span>Hasil foto</span>
                        <span className="tabular-nums">{pkg.gallery.length} foto</span>
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {pkg.gallery.slice(0, 3).map((photo, pIdx) => {
                          const extraCount = pkg.gallery!.length - 3;
                          const showMore = pIdx === 2 && extraCount > 0;
                          return (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  packageId: pkg.id,
                                  packageName: pkg.name,
                                  index: pIdx,
                                })
                              }
                              aria-label={`Lihat portofolio ${pkg.name} foto ${pIdx + 1}`}
                              className="group relative aspect-square overflow-hidden focus:outline-none"
                              style={{ backgroundColor: template.surfaceMuted }}
                            >
                              <EditorialImage
                                src={photo.url}
                                alt={photo.caption || `Hasil foto ${pkg.name} ${pIdx + 1}`}
                                fallbackLabel=""
                                isDark={template.isDark}
                                className="w-full h-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-105"
                              />
                              {showMore && (
                                <span className="absolute inset-0 bg-black/55 text-white text-xs font-medium flex items-center justify-center tabular-nums">
                                  +{extraCount}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mt-7 pt-2 no-print">
                    {priceList.showEstimator ? (
                      <button
                        type="button"
                        onClick={() => setSelectedPackageId(pkg.id)}
                        className="w-full py-2.5 px-4 text-sm font-medium border transition-colors whitespace-nowrap"
                        style={
                          isSelected
                            ? {
                                backgroundColor: accent,
                                color: template.accentInk,
                                borderColor: accent,
                              }
                            : {
                                backgroundColor: 'transparent',
                                color: template.ink,
                                borderColor: template.border,
                              }
                        }
                      >
                        {isSelected ? 'Paket Dipilih' : 'Pilih Paket Ini'}
                      </button>
                    ) : (
                      <a
                        href={buildWhatsAppBookingUrl(priceList, pkg)}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium border transition-opacity hover:opacity-85 whitespace-nowrap"
                        style={{
                          backgroundColor: pkg.featured ? accent : 'transparent',
                          color: pkg.featured ? template.accentInk : template.ink,
                          borderColor: pkg.featured ? accent : template.border,
                        }}
                      >
                        Booking Paket
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Add-ons Section */}
      {priceList.addons.length > 0 && (
        <section
          className={`${padX} ${compactMobile ? 'py-10' : 'py-14'} border-t print-avoid-break`}
          style={{ borderColor: template.border }}
        >
          <div className={maxInner}>
            <div className="mb-8">
              <p className="text-xs sm:text-[13px] mb-2" style={{ color: template.inkMuted }}>
                02. Layanan Tambahan
              </p>
              <h2
                className={`${compactMobile ? 'text-2xl' : 'text-3xl'} font-normal leading-tight`}
                style={displayHeadingStyle}
              >
                Add-On Opsional
              </h2>
            </div>

            <div className="divide-y border-t border-b" style={{ borderColor: template.border }}>
              {priceList.addons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    className="py-4 flex items-center justify-between gap-4"
                    style={{ borderColor: template.border }}
                  >
                    {priceList.showEstimator ? (
                      <label className="flex items-start gap-3 cursor-pointer min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="mt-1 w-4 h-4 shrink-0 no-print"
                          style={{ accentColor: accent }}
                        />
                        <div className="min-w-0">
                          <span className="text-sm sm:text-[15px] font-medium block">
                            {addon.name}
                          </span>
                          <span className="text-xs block mt-0.5" style={{ color: template.inkMuted }}>
                            {addon.unit}
                            {addon.note ? ` · ${addon.note}` : ''}
                          </span>
                        </div>
                      </label>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <span className="text-sm sm:text-[15px] font-medium block">
                          {addon.name}
                        </span>
                        <span className="text-xs block mt-0.5" style={{ color: template.inkMuted }}>
                          {addon.unit}
                          {addon.note ? ` · ${addon.note}` : ''}
                        </span>
                      </div>
                    )}
                    <span className="text-sm sm:text-[15px] font-semibold tabular-nums shrink-0 whitespace-nowrap">
                      + {formatIDR(addon.price)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Live Booking Estimator Strip (Client-ready interactive inquiry!) */}
      {priceList.showEstimator && selectedPackage && (
        <section
          className={`${padX} py-8 border-t no-print`}
          style={{
            backgroundColor: template.surfaceMuted,
            borderColor: template.border,
          }}
        >
          <div
            className={`${maxInner} flex ${
              compactMobile ? 'flex-col items-stretch' : 'flex-col sm:flex-row sm:items-center'
            } justify-between gap-5`}
          >
            <div className="space-y-1 min-w-0">
              <p className="text-xs" style={{ color: template.inkMuted }}>
                Estimasi pilihan Anda
              </p>
              <p className="text-sm sm:text-[15px] font-medium truncate">
                {selectedPackage.name}
                {selectedAddons.length > 0 ? ` + ${selectedAddons.length} add-on` : ''}
              </p>
            </div>
            <div
              className={`flex ${
                compactMobile ? 'flex-col items-stretch' : 'flex-wrap items-center'
              } gap-4 shrink-0`}
            >
              <div className={compactMobile ? '' : 'text-right'}>
                <p className="text-xs" style={{ color: template.inkMuted }}>
                  Total estimasi
                </p>
                <p className="text-2xl font-semibold tabular-nums" style={{ color: template.ink }}>
                  {formatIDR(estimatedTotal)}
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{ backgroundColor: accent, color: template.accentInk }}
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Booking via WhatsApp
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Booking Flow */}
      {priceList.bookingSteps.length > 0 && (
        <section
          className={`${padX} ${compactMobile ? 'py-10' : 'py-14'} border-t print-avoid-break`}
          style={{ borderColor: template.border }}
        >
          <div className={maxInner}>
            <div className="mb-8">
              <p className="text-xs sm:text-[13px] mb-2" style={{ color: template.inkMuted }}>
                03. Alur Pemesanan
              </p>
              <h2
                className={`${compactMobile ? 'text-2xl' : 'text-3xl'} font-normal leading-tight`}
                style={displayHeadingStyle}
              >
                Cara Booking Tanggal
              </h2>
            </div>

            <div
              className={
                compactMobile
                  ? 'grid grid-cols-1 gap-6'
                  : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8'
              }
            >
              {priceList.bookingSteps.map((step, i) => (
                <div
                  key={step.id}
                  className="pt-4 border-t space-y-2"
                  style={{ borderColor: template.border }}
                >
                  <span
                    className="text-xl italic tabular-nums block"
                    style={{ ...displayHeadingStyle, color: accent }}
                  >
                    0{i + 1}
                  </span>
                  <h3 className="text-sm sm:text-[15px] font-semibold">{step.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: template.inkMuted }}>
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ & Terms */}
      {(priceList.faqs.length > 0 || priceList.terms.length > 0) && (
        <section
          className={`${padX} ${compactMobile ? 'py-10' : 'py-14'} border-t print-avoid-break`}
          style={{ borderColor: template.border }}
        >
          <div
            className={`${maxInner} ${
              compactMobile
                ? 'grid grid-cols-1 gap-10'
                : 'grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14'
            }`}
          >
            {priceList.faqs.length > 0 && (
              <div className={priceList.terms.length > 0 ? 'md:col-span-7' : 'md:col-span-12'}>
                <p className="text-xs sm:text-[13px] mb-2" style={{ color: template.inkMuted }}>
                  04. Pertanyaan Umum
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-normal mb-6"
                  style={displayHeadingStyle}
                >
                  FAQ
                </h2>
                <div className="divide-y border-t border-b" style={{ borderColor: template.border }}>
                  {priceList.faqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div key={faq.id} style={{ borderColor: template.border }}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          aria-expanded={isOpen}
                          className="w-full py-4 flex items-center justify-between gap-4 text-left"
                        >
                          <span className="text-sm sm:text-[15px] font-medium leading-snug">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            style={{ color: template.inkMuted }}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <p
                            className="pb-4 text-sm leading-[1.7] pr-6"
                            style={{ color: template.inkMuted }}
                          >
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {priceList.terms.length > 0 && (
              <div className={priceList.faqs.length > 0 ? 'md:col-span-5' : 'md:col-span-12'}>
                <p className="text-xs sm:text-[13px] mb-2" style={{ color: template.inkMuted }}>
                  Ketentuan
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-normal mb-6"
                  style={displayHeadingStyle}
                >
                  Catatan & S&K
                </h2>
                <ul className="space-y-3 text-sm leading-relaxed" style={{ color: template.inkMuted }}>
                  {priceList.terms.map((term, i) => (
                    <li
                      key={i}
                      className="pb-3 border-b"
                      style={{ borderColor: template.border }}
                    >
                      {term}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Bespoke Client Footer */}
      <footer
        className={`${padX} py-12 border-t`}
        style={{
          backgroundColor: template.surface,
          borderColor: template.border,
        }}
      >
        <div
          className={`${maxInner} flex flex-col sm:flex-row sm:items-end justify-between gap-6`}
        >
          <div className="space-y-2">
            {scriptStyle ? (
              <p className="text-3xl leading-none" style={scriptStyle}>
                {priceList.studioName}
              </p>
            ) : (
              <p className="text-2xl font-normal" style={displayHeadingStyle}>
                {priceList.studioName}
              </p>
            )}
            <p className="text-xs sm:text-sm" style={{ color: template.inkMuted }}>
              {priceList.studioTagline}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm"
            style={{ color: template.inkMuted }}
          >
            {priceList.location && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {priceList.location}
              </span>
            )}
            {priceList.instagram && (
              <a
                href={`https://instagram.com/${priceList.instagram.replace(/^@/, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:underline whitespace-nowrap"
                style={{ color: template.ink }}
              >
                <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                {priceList.instagram}
              </a>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-medium hover:underline whitespace-nowrap"
              style={{ color: accent }}
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              WhatsApp Studio
            </a>
          </div>
        </div>
      </footer>

      {lightboxState && (() => {
        const activePkg = priceList.packages.find((p) => p.id === lightboxState.packageId);
        const photos = activePkg?.gallery ?? [];
        if (photos.length === 0) return null;
        return (
          <PortfolioLightbox
            packageName={lightboxState.packageName}
            photos={photos}
            currentIndex={lightboxState.index}
            onChangeIndex={(nextIdx) =>
              setLightboxState((prev) => (prev ? { ...prev, index: nextIdx } : null))
            }
            onClose={() => setLightboxState(null)}
          />
        );
      })()}
    </article>
  );
}
