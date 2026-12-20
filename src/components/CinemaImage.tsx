import { useState } from 'react';
import { Film } from 'lucide-react';

interface CinemaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function CinemaImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'eager',
}: CinemaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161F33] via-[#111827] to-[#0B1120] text-[#94A3B8] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="w-8 h-8 text-[#D4AF37]/60 mb-2" strokeWidth={1.5} />
        {fallbackLabel && <span className="text-xs tracking-wide px-4 text-center">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
