import React from 'react';

export function BrandLogo({ size = 'md', showTag = false }) {
  const isLarge = size === 'lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative inline-flex items-center justify-center rounded-[7px] bg-[#281058] shadow-2xs ${
          isLarge ? 'h-9 w-9' : 'h-8 w-8'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className={isLarge ? 'h-5 w-5' : 'h-4.5 w-4.5'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="studylf-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7920A5" />
              <stop offset="55%" stopColor="#D83290" />
              <stop offset="100%" stopColor="#E87048" />
            </linearGradient>
          </defs>
          {/* Minimalist connected-ecosystem architectural mark */}
          <path
            d="M7 16.5L12 6.5L17 16.5"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 13.5H14.8"
            stroke="#EAEAEA"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="6.2" r="2.2" fill="url(#studylf-logo-grad)" />
          <circle cx="7" cy="16.8" r="1.7" fill="#D83290" />
          <circle cx="17" cy="16.8" r="1.7" fill="#E87048" />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-sans font-bold tracking-[0.14em] text-[#16140F] ${
            isLarge ? 'text-lg' : 'text-[16px]'
          }`}
        >
          STUDYLF
        </span>
        {showTag && (
          <span className="mt-1 text-[10px] font-medium tracking-[0.16em] text-[#737373] uppercase">
            India Startup Ecosystem
          </span>
        )}
      </span>
    </span>
  );
}
