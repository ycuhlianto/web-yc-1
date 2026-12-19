import { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  isDark?: boolean;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  isDark = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 select-none ${
          isDark
            ? 'bg-gradient-to-br from-[#23201c] via-[#181614] to-[#2b2620] text-[#a8a198]'
            : 'bg-gradient-to-br from-[#eeeae4] via-[#f6f4f0] to-[#e4ddd3] text-[#78716c]'
        } ${className}`}
      >
        <Camera className="w-7 h-7 stroke-[1.25] opacity-70" aria-hidden="true" />
        {fallbackLabel && (
          <span
            className="text-lg italic tracking-wide px-6 text-center"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
