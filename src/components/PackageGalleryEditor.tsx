import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Link2, Trash2, Upload } from 'lucide-react';
import type { PortfolioPhoto } from '../types/pricelist';
import { isValidImageUrl } from '../utils/pricelistLogic';
import { compressImageFile } from '../utils/storage';
import { EditorialImage } from './EditorialImage';

const MAX_PHOTOS_PER_PACKAGE = 8;

interface PackageGalleryEditorProps {
  packageName: string;
  photos: PortfolioPhoto[];
  onChange: (nextPhotos: PortfolioPhoto[]) => void;
  onToast: (message: string) => void;
}

export function PackageGalleryEditor({
  packageName,
  photos,
  onChange,
  onToast,
}: PackageGalleryEditorProps) {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [urlError, setUrlError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const remaining = Math.max(0, MAX_PHOTOS_PER_PACKAGE - photos.length);

  const handleUploadFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    if (remaining <= 0) {
      onToast(`Maksimal ${MAX_PHOTOS_PER_PACKAGE} foto per paket.`);
      event.target.value = '';
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    try {
      setUploading(true);
      const uploaded: PortfolioPhoto[] = [];
      for (const file of files) {
        const compressed = await compressImageFile(file, 720, 0.72);
        uploaded.push({
          id: `ph-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          url: compressed,
          caption: '',
        });
      }
      onChange([...photos, ...uploaded]);
      onToast(`${uploaded.length} foto portofolio ditambahkan ke "${packageName}".`);
    } catch {
      onToast('Gagal mengunggah beberapa foto. Gunakan file JPG/PNG yang valid.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlDraft.trim();
    if (!isValidImageUrl(trimmed)) {
      setUrlError('Masukkan URL gambar yang valid (https://... atau /...).');
      return;
    }
    if (remaining <= 0) {
      setUrlError(`Maksimal ${MAX_PHOTOS_PER_PACKAGE} foto per paket.`);
      return;
    }
    setUrlError('');
    onChange([
      ...photos,
      {
        id: `ph-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        url: trimmed,
        caption: '',
      },
    ]);
    setUrlDraft('');
    setShowUrlInput(false);
    onToast(`Foto URL ditambahkan ke "${packageName}".`);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const handleCaptionChange = (index: number, caption: string) => {
    onChange(
      photos.map((photo, idx) => (idx === index ? { ...photo, caption } : photo)),
    );
  };

  const handleRemove = (index: number) => {
    onChange(photos.filter((_, idx) => idx !== index));
  };

  return (
    <div className="pt-3 border-t border-[#f0ece6] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#5e5852]">
          Galeri Portofolio{' '}
          <span className="text-[#8c847c] tabular-nums">
            · {photos.length}/{MAX_PHOTOS_PER_PACKAGE}
          </span>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowUrlInput((prev) => !prev);
              setUrlError('');
            }}
            disabled={remaining <= 0}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5e5852] hover:text-[#1c1917] disabled:opacity-40 whitespace-nowrap"
          >
            <Link2 className="w-3 h-3" aria-hidden="true" />
            URL
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || remaining <= 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-[#d6d0c7] bg-[#faf9f7] text-[#1c1917] hover:bg-[#efece6] disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Upload className="w-3 h-3" aria-hidden="true" />
            {uploading ? 'Mengunggah...' : 'Unggah Foto'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadFiles}
            className="hidden"
            aria-label={`Unggah foto portofolio untuk ${packageName}`}
          />
        </div>
      </div>

      {showUrlInput && (
        <div className="space-y-1.5">
          <div className="flex gap-1.5">
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => {
                setUrlDraft(e.target.value);
                setUrlError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              placeholder="https://.../foto-terbaik.jpg"
              aria-label={`URL foto portofolio untuk ${packageName}`}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#ded8cf] text-[#1c1917] focus:border-[#1c1917] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddUrl}
              className="px-3 py-1.5 text-xs font-medium bg-[#1c1917] text-white hover:bg-[#322d29] whitespace-nowrap shrink-0"
            >
              Tambah
            </button>
          </div>
          {urlError && <p className="text-[11px] text-[#9a3412]">{urlError}</p>}
        </div>
      )}

      {photos.length === 0 ? (
        <p className="text-[11px] text-[#8c847c] py-3 px-2 border border-dashed border-[#dfd8ce] text-center">
          Belum ada foto portofolio terbaik untuk paket ini.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="border border-[#e5e0d9] bg-[#faf9f7] overflow-hidden"
            >
              <div className="relative aspect-[4/3] bg-[#efece7] overflow-hidden">
                <EditorialImage
                  src={photo.url}
                  alt={photo.caption || `Foto ${idx + 1} paket ${packageName}`}
                  className="w-full h-full object-cover object-[50%_20%]"
                />
                <div className="absolute top-1 right-1 flex items-center gap-0.5 bg-black/55 p-0.5">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Geser kiri foto ${idx + 1} ${packageName}`}
                    className="p-0.5 text-white hover:bg-white/20 disabled:opacity-30"
                  >
                    <ChevronLeft className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === photos.length - 1}
                    aria-label={`Geser kanan foto ${idx + 1} ${packageName}`}
                    className="p-0.5 text-white hover:bg-white/20 disabled:opacity-30"
                  >
                    <ChevronRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    aria-label={`Hapus foto ${idx + 1} ${packageName}`}
                    className="p-0.5 text-white hover:bg-[#9a3412]"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={photo.caption ?? ''}
                onChange={(e) => handleCaptionChange(idx, e.target.value)}
                placeholder="Caption singkat (opsional)"
                aria-label={`Caption foto ${idx + 1} ${packageName}`}
                className="w-full px-2 py-1 text-[11px] bg-white border-t border-[#ece7e0] text-[#1c1917] placeholder:text-[#9a9188] focus:outline-none focus:bg-[#fcfbfa]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
