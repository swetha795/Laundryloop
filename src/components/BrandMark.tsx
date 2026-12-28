interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export function BrandMark({ size = 'md', inverted = false }: BrandMarkProps) {
  const dims = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-9 w-9' : 'h-8 w-8';
  const textClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        className={`${dims} shrink-0`}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={inverted ? '#E8E8D8' : '#164E42'}
        />
        <circle
          cx="18"
          cy="18"
          r="9"
          stroke={inverted ? '#164E42' : '#E8E8D8'}
          strokeWidth="2.4"
          strokeDasharray="40 17"
          strokeLinecap="round"
        />
        <path
          d="M12.5 18.5C14.2 16 16.5 16 18 18C19.5 20 21.8 20 23.5 17.5"
          stroke={inverted ? '#4E806E' : '#F2B880'}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display font-bold tracking-tight ${textClass} ${
          inverted ? 'text-white' : 'text-[#164E42]'
        }`}
      >
        LaundryLoop
      </span>
    </span>
  );
}
