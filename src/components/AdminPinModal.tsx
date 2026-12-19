import { useState } from 'react';
import { Lock, X } from 'lucide-react';

interface AdminPinModalProps {
  onClose: () => void;
  onVerify: (pin: string) => Promise<boolean>;
}

export function AdminPinModal({ onClose, onVerify }: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Masukkan PIN admin terlebih dahulu.');
      return;
    }
    setChecking(true);
    const ok = await onVerify(pin.trim());
    setChecking(false);
    if (!ok) {
      setError('PIN tidak sesuai. Silakan coba lagi.');
      setPin('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-[#faf9f7] text-[#1c1917] border border-[#e5e0d9] shadow-xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <Lock className="w-4 h-4 text-[#5e5852]" aria-hidden="true" />
            <h2
              id="pin-modal-title"
              className="text-2xl font-normal italic"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Masukkan PIN Admin
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog PIN"
            className="p-1 text-[#655f59] hover:text-[#1c1917]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-[#655f59] leading-relaxed">
          Mode edit dikunci di browser ini. Masukkan PIN untuk kembali mengedit price list.
        </p>

        <div className="space-y-2">
          <label htmlFor="verify-pin-input" className="sr-only">
            PIN Admin
          </label>
          <input
            id="verify-pin-input"
            type="password"
            inputMode="numeric"
            autoFocus
            maxLength={6}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
            placeholder="••••"
            className="w-full px-3 py-2.5 text-center text-lg tracking-[0.4em] bg-white border border-[#ded8cf] text-[#1c1917] focus:border-[#1c1917] focus:outline-none tabular-nums"
          />
          {error && <p className="text-xs text-[#9a3412]">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#5e5852] hover:text-[#1c1917]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={checking}
            className="px-5 py-2 text-xs font-medium bg-[#1c1917] text-white hover:bg-[#322d29] disabled:opacity-60"
          >
            {checking ? 'Memeriksa...' : 'Buka Kunci'}
          </button>
        </div>
      </form>
    </div>
  );
}
