interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'admin';
  size?: 'sm' | 'md';
  subtitle?: string;
}

export function BrandLogo({ variant = 'light', size = 'md', subtitle }: BrandLogoProps) {
  const isDark = variant === 'dark' || variant === 'admin';
  const boxSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${boxSize} rounded-[6px] flex items-center justify-center shrink-0 ${
          isDark
            ? 'bg-[#0D1F52] border-[1.5px] border-white/85'
            : 'bg-[#0D1F52] shadow-xs'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-full h-full p-[3px]" fill="none">
          <rect
            x="2.5"
            y="2.5"
            width="31"
            height="31"
            rx="3"
            stroke="white"
            strokeWidth="1.5"
            strokeOpacity={isDark ? '0.9' : '0.85'}
          />
          {/* Crisp editorial TP monogram */}
          <path
            d="M8.5 11.5H19.5M14 11.5V25.5"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="square"
          />
          <path
            d="M11.5 25.5H16.5"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="square"
          />
          <path
            d="M20 11.5V25.5M20 12.2H24.6C27 12.2 28.4 13.5 28.4 15.7C28.4 17.9 27 19.2 24.6 19.2H20"
            stroke="white"
            strokeWidth="2.3"
            strokeLinecap="square"
          />
          <path
            d="M18.5 25.5H22.2"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="square"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-editorial font-bold tracking-tight ${
            size === 'sm' ? 'text-[14.5px]' : 'text-[16px]'
          } ${isDark ? 'text-white' : 'text-[#0D1F52]'}`}
        >
          {variant === 'dark' ? 'The Purpose Hotel & Resort Cinema' : 'The Purpose'}
        </span>
        <span
          className={`mt-[3px] font-sans ${
            variant === 'dark'
              ? 'text-[11px] text-[#A8B6D1] font-normal tracking-normal'
              : 'text-[9px] uppercase tracking-[0.12em] font-semibold ' +
                (variant === 'admin' ? 'text-[#9FB0D1]' : 'text-[#5C6982]')
          }`}
        >
          {subtitle ??
            (variant === 'admin'
              ? 'CINEMA ADMIN'
              : variant === 'dark'
                ? 'Mowe, Ogun State, Nigeria'
                : 'HOTEL & RESORT CINEMA')}
        </span>
      </div>
    </div>
  );
}
