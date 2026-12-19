import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_MAP, TEMPLATES } from '../data/templates';
import type { CategoryId, TemplateId } from '../types/pricelist';

interface NewPriceListModalProps {
  initialTemplate?: TemplateId;
  onClose: () => void;
  onCreate: (category: CategoryId, templateId: TemplateId, customTitle: string) => void;
}

export function NewPriceListModal({
  initialTemplate,
  onClose,
  onCreate,
}: NewPriceListModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('wedding');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(
    initialTemplate ?? CATEGORY_MAP.wedding.defaultTemplate,
  );
  const [title, setTitle] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleCategoryPick = (catId: CategoryId) => {
    setSelectedCategory(catId);
    if (!initialTemplate) {
      setSelectedTemplate(CATEGORY_MAP[catId].defaultTemplate);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(selectedCategory, selectedTemplate, title.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-pl-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl bg-[#faf9f7] text-[#1c1917] border border-[#e5e0d9] shadow-xl max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-5 border-b border-[#e5e0d9] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#655f59] mb-1">Price List Baru</p>
            <h2
              id="new-pl-title"
              className="text-2xl sm:text-3xl font-normal italic leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Pilih kategori & nuansa
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela buat baru"
            className="p-1.5 text-[#655f59] hover:text-[#1c1917] hover:bg-[#efece6]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto subtle-scroll">
          <div>
            <label htmlFor="new-pl-custom-title" className="block text-xs font-medium text-[#5e5852] mb-1.5">
              Judul Price List (opsional)
            </label>
            <input
              id="new-pl-custom-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Contoh: ${CATEGORY_MAP[selectedCategory].label} Guide 2026`}
              className="w-full px-3 py-2 text-sm bg-white border border-[#ded8cf] text-[#1c1917] placeholder:text-[#9a9188] focus:border-[#1c1917] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5e5852]">Kategori Fotografi</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORY_LIST.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryPick(cat.id)}
                    className={`p-3 text-left border transition-colors ${
                      active
                        ? 'border-[#1c1917] bg-white ring-1 ring-[#1c1917]'
                        : 'border-[#e2dcd4] bg-white hover:border-[#bfb6aa]'
                    }`}
                  >
                    <p className="text-sm font-medium text-[#1c1917]">{cat.shortLabel}</p>
                    <p className="text-[11px] text-[#655f59] line-clamp-1 mt-0.5">{cat.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5e5852]">Template Awal</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TEMPLATES.map((tpl) => {
                const active = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`p-3 text-left border transition-colors ${
                      active
                        ? 'border-[#1c1917] ring-1 ring-[#1c1917]'
                        : 'border-[#e2dcd4] hover:border-[#bfb6aa]'
                    }`}
                    style={{ backgroundColor: tpl.bg, color: tpl.ink }}
                  >
                    <p className="text-xs font-semibold truncate">{tpl.name}</p>
                    <p
                      className="text-[11px] truncate mt-0.5"
                      style={{ color: tpl.inkMuted }}
                    >
                      {tpl.bestFor}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#e5e0d9] flex items-center justify-end gap-2.5 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#5e5852] hover:text-[#1c1917]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-medium bg-[#1c1917] text-white hover:bg-[#322d29] transition-colors"
          >
            Buat & Edit
          </button>
        </div>
      </form>
    </div>
  );
}
