interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({ size = 'lg' }: BrandMarkProps) {
  const dimensionClass =
    size === 'lg' ? 'w-16 h-16' : size === 'md' ? 'w-12 h-12' : 'w-10 h-10';
  const svgClass =
    size === 'lg' ? 'w-10 h-10' : size === 'md' ? 'w-7 h-7' : 'w-6 h-6';

  return (
    <div
      className={`${dimensionClass} rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" fill="none" className={svgClass}>
        {/* Crop stem & sprout leaves */}
        <path
          d="M15 29V15.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15 19.5C15 14.8 11.2 11.5 6.8 12C6.8 16.5 10.3 19.8 15 19.5Z"
          fill="currentColor"
          fillOpacity="0.92"
        />
        <path
          d="M15 16.5C15 11.5 19.1 8 23.6 8.5C23.6 13.3 19.9 16.8 15 16.5Z"
          fill="currentColor"
        />
        {/* Sound waves radiating from the sprout */}
        <path
          d="M25.2 14.5C26.9 16.3 26.9 19.7 25.2 21.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M28.6 11.5C31.5 14.8 31.5 21.2 28.6 24.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
    </div>
  );
}
