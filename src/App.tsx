import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Printer, Share2 } from 'lucide-react';
import { AdminPinModal } from './components/AdminPinModal';
import { CollectionHub } from './components/CollectionHub';
import { EditorWorkspace } from './components/EditorWorkspace';
import { NewPriceListModal } from './components/NewPriceListModal';
import { PriceListPreview } from './components/PriceListPreview';
import { ShareModal } from './components/ShareModal';
import { createPriceListFromPreset, SEED_PRICELISTS } from './data/presets';
import type {
  AdminSecuritySettings,
  CategoryId,
  PriceList,
  TemplateId,
} from './types/pricelist';
import {
  decodeSharePayload,
  duplicatePriceList,
  isValidPriceListShape,
} from './utils/pricelistLogic';
import {
  generateSalt,
  hashPin,
  loadAdminSecurity,
  loadPriceLists,
  saveAdminSecurity,
  savePriceLists,
} from './utils/storage';

type AppRoute =
  | { view: 'hub' }
  | { view: 'editor'; id: string }
  | { view: 'preview'; priceList: PriceList; returnTo: 'hub' | 'editor' }
  | { view: 'client-share'; priceList: PriceList }
  | { view: 'share-error' };

export default function App() {
  const [priceLists, setPriceLists] = useState<PriceList[]>(() => loadPriceLists());
  const [security, setSecurity] = useState<AdminSecuritySettings>(() => loadAdminSecurity());
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !loadAdminSecurity().pinEnabled);

  const [route, setRoute] = useState<AppRoute>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#p=')) {
      const decoded = decodeSharePayload(hash);
      if (decoded) {
        return { view: 'client-share', priceList: decoded };
      }
      return { view: 'share-error' };
    }
    return { view: 'hub' };
  });

  const [newModalTemplate, setNewModalTemplate] = useState<TemplateId | null | undefined>(
    undefined,
  );
  const [shareTarget, setShareTarget] = useState<PriceList | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Listen for manual hash navigation (e.g., opening a share link in same tab)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#p=')) {
        const decoded = decodeSharePayload(hash);
        if (decoded) {
          setRoute({ view: 'client-share', priceList: decoded });
        } else {
          setRoute({ view: 'share-error' });
        }
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Persist price lists locally
  useEffect(() => {
    const saved = savePriceLists(priceLists);
    if (!saved) {
      showToast('Kapasitas penyimpanan browser penuh. Kurangi jumlah atau ukuran foto unggahan lokal.');
    }
  }, [priceLists, showToast]);

  // Keep document title fresh in client view
  useEffect(() => {
    if (route.view === 'client-share' || route.view === 'preview') {
      document.title = `${route.priceList.title} — ${route.priceList.studioName}`;
    } else {
      document.title = 'Cerita. — Pembuat Price List Foto';
    }
  }, [route]);

  const requireAdmin = useCallback(
    (action: () => void) => {
      if (!security.pinEnabled || isUnlocked) {
        action();
      } else {
        setPendingAction(() => action);
      }
    },
    [security.pinEnabled, isUnlocked],
  );

  const activeEditorItem = useMemo(() => {
    if (route.view !== 'editor') return null;
    return priceLists.find((item) => item.id === route.id) ?? null;
  }, [route, priceLists]);

  const handleUpdatePriceList = (updated: PriceList) => {
    setPriceLists((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleCreatePriceList = (
    category: CategoryId,
    templateId: TemplateId,
    customTitle: string,
  ) => {
    const created = createPriceListFromPreset(category, templateId, customTitle);
    setPriceLists((prev) => [created, ...prev]);
    setNewModalTemplate(undefined);
    setRoute({ view: 'editor', id: created.id });
    showToast(`Price list "${created.title}" berhasil dibuat.`);
  };

  const handleDuplicate = (id: string) => {
    const source = priceLists.find((item) => item.id === id);
    if (!source) return;
    const copy = duplicatePriceList(source);
    setPriceLists((prev) => [copy, ...prev]);
    showToast('Price list berhasil diduplikat.');
  };

  const handleDelete = (id: string) => {
    setPriceLists((prev) => prev.filter((item) => item.id !== id));
    showToast('Price list dihapus.');
  };

  const handleEnablePin = async (newPin: string) => {
    const salt = generateSalt();
    const pinHash = await hashPin(newPin, salt);
    const next: AdminSecuritySettings = { pinEnabled: true, pinHash, pinSalt: salt };
    setSecurity(next);
    saveAdminSecurity(next);
    setIsUnlocked(true);
    showToast('PIN mode admin diaktifkan di perangkat ini.');
  };

  const handleDisablePin = () => {
    const next: AdminSecuritySettings = { pinEnabled: false, pinHash: '', pinSalt: '' };
    setSecurity(next);
    saveAdminSecurity(next);
    setIsUnlocked(true);
    showToast('PIN mode admin dinonaktifkan.');
  };

  const handleVerifyPin = async (pin: string): Promise<boolean> => {
    const computed = await hashPin(pin, security.pinSalt);
    if (computed === security.pinHash) {
      setIsUnlocked(true);
      const next = pendingAction;
      setPendingAction(null);
      if (next) next();
      showToast('Mode admin terbuka.');
      return true;
    }
    return false;
  };

  const handleResetAllData = () => {
    setPriceLists(SEED_PRICELISTS);
    savePriceLists(SEED_PRICELISTS);
    setRoute({ view: 'hub' });
    showToast('Koleksi dikembalikan ke preset awal.');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(priceLists, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cerita-backup-pricelists.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Backup seluruh koleksi berhasil diunduh.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const incoming = Array.isArray(parsed)
        ? parsed.filter(isValidPriceListShape)
        : isValidPriceListShape(parsed)
          ? [parsed]
          : [];
      if (incoming.length === 0) {
        showToast('Format file JSON tidak valid.');
        return;
      }
      setPriceLists((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const normalized = incoming.map((item) =>
          existingIds.has(item.id)
            ? duplicatePriceList(item)
            : item,
        );
        return [...normalized, ...prev];
      });
      showToast(`${incoming.length} price list berhasil diimpor.`);
    } catch {
      showToast('Gagal membaca file backup JSON.');
    }
  };

  // PURE CLIENT SHARE VIEW (zero admin chrome!)
  if (route.view === 'client-share') {
    return (
      <div className="min-h-screen">
        <PriceListPreview priceList={route.priceList} isClientView />
      </div>
    );
  }

  // Invalid / broken share link fallback
  if (route.view === 'share-error') {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-[#1c1917] flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-4 border border-[#e5e0d9] bg-white p-8">
          <h1
            className="text-3xl italic font-normal"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Tautan tidak dapat dibuka
          </h1>
          <p className="text-sm text-[#655f59] leading-relaxed">
            Tautan price list tampak tidak lengkap atau sudah berubah. Mohon minta tautan terbaru kepada studio fotografi.
          </p>
          <button
            type="button"
            onClick={() => {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
              setRoute({ view: 'hub' });
            }}
            className="px-5 py-2.5 text-sm font-medium bg-[#1c1917] text-white hover:bg-[#322d29] transition-colors"
          >
            Buka Halaman Utama
          </button>
        </div>
      </div>
    );
  }

  // IN-APP CLIENT PREVIEW (with quiet preview bar to return to editor or print)
  if (route.view === 'preview') {
    return (
      <div className="min-h-screen relative">
        <div className="sticky top-0 z-30 bg-[#1c1917] text-[#faf9f7] px-4 sm:px-6 h-12 flex items-center justify-between gap-4 no-print">
          <button
            type="button"
            onClick={() => {
              if (route.returnTo === 'editor') {
                setRoute({ view: 'editor', id: route.priceList.id });
              } else {
                setRoute({ view: 'hub' });
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium hover:opacity-80 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {route.returnTo === 'editor' ? 'Kembali ke Editor' : 'Kembali ke Koleksi'}
          </button>

          <span className="text-xs text-white/70 hidden md:inline truncate">
            Mode Preview Tampilan Klien — tanpa tombol edit
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium border border-white/25 hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Cetak PDF
            </button>
            <button
              type="button"
              onClick={() => setShareTarget(route.priceList)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#faf9f7] text-[#1c1917] hover:bg-white/90 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              Bagikan
            </button>
          </div>
        </div>

        <PriceListPreview priceList={route.priceList} isClientView />

        {shareTarget && (
          <ShareModal
            priceList={shareTarget}
            onClose={() => setShareTarget(null)}
            onOpenPreview={() => setShareTarget(null)}
            onToast={showToast}
          />
        )}
      </div>
    );
  }

  return (
    <>
      {route.view === 'editor' && activeEditorItem ? (
        <EditorWorkspace
          priceList={activeEditorItem}
          security={security}
          onChange={handleUpdatePriceList}
          onBack={() => setRoute({ view: 'hub' })}
          onPreviewClient={() =>
            setRoute({ view: 'preview', priceList: activeEditorItem, returnTo: 'editor' })
          }
          onShare={() => setShareTarget(activeEditorItem)}
          onEnablePin={handleEnablePin}
          onDisablePin={handleDisablePin}
          onResetAllData={handleResetAllData}
          onToast={showToast}
        />
      ) : (
        <CollectionHub
          priceLists={priceLists}
          pinEnabled={security.pinEnabled}
          isUnlocked={isUnlocked}
          onCreateNew={(presetTemplate) =>
            requireAdmin(() => setNewModalTemplate(presetTemplate ?? null))
          }
          onEdit={(id) => requireAdmin(() => setRoute({ view: 'editor', id }))}
          onPreviewClient={(pl) =>
            setRoute({ view: 'preview', priceList: pl, returnTo: 'hub' })
          }
          onShare={(pl) => setShareTarget(pl)}
          onDuplicate={(id) => requireAdmin(() => handleDuplicate(id))}
          onDelete={(id) => requireAdmin(() => handleDelete(id))}
          onLockAdmin={() => {
            setIsUnlocked(false);
            showToast('Mode admin dikunci.');
          }}
          onUnlockRequest={() => setPendingAction(() => () => {})}
          onExportBackup={handleExportBackup}
          onImportBackup={(file) => requireAdmin(() => void handleImportBackup(file))}
        />
      )}

      {/* Modals */}
      {newModalTemplate !== undefined && (
        <NewPriceListModal
          initialTemplate={newModalTemplate ?? undefined}
          onClose={() => setNewModalTemplate(undefined)}
          onCreate={handleCreatePriceList}
        />
      )}

      {shareTarget && (
        <ShareModal
          priceList={shareTarget}
          onClose={() => setShareTarget(null)}
          onOpenPreview={() =>
            setRoute({
              view: 'preview',
              priceList: shareTarget,
              returnTo: route.view === 'editor' ? 'editor' : 'hub',
            })
          }
          onToast={showToast}
        />
      )}

      {pendingAction && (
        <AdminPinModal
          onClose={() => setPendingAction(null)}
          onVerify={handleVerifyPin}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#1c1917] text-[#faf9f7] px-4 py-3 text-xs sm:text-sm shadow-lg no-print"
        >
          {toast}
        </div>
      )}
    </>
  );
}
