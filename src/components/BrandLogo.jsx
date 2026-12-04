import React from 'react';

export function BrandLogo({ size = 'md', showTag = false }) {
  const isLarge = size === 'lg';

  return (
    <span className="inline-flex items-center select-none">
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
