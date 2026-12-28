import { useState } from 'react';
import { WashingMachine } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle = 'LaundryLoop',
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E8E8D8] via-[#DCE7E1] to-[#C8DDD4] text-[#164E42] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <WashingMachine className="h-10 w-10 mb-3 opacity-80" strokeWidth={1.5} />
        <p className="font-display font-semibold text-base">{fallbackTitle}</p>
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
