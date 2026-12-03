import React from 'react';
import { InteractiveIndiaMap } from './InteractiveIndiaMap';

/**
 * Initial viewport Hero:
 * Fits 100svh cleanly with zero vertical scroll inside the hero.
 * Displays ONLY the interactive animated map of India on #FAFAF8.
 */
export const Hero = React.forwardRef(function Hero(
  { startups, savedIds, viewCounts, onToggleSave, onViewDetails, onOpenFounderJoin },
  ref
) {
  return (
    <section
      id="top"
      ref={ref}
      aria-label="Interactive Map of India Startup Ecosystem"
      className="relative flex h-[100svh] min-h-[520px] max-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#FAFAF8] px-3 py-4 sm:px-8 sm:py-6"
    >
      <div className="flex h-full max-h-[88svh] w-full max-w-[660px] items-center justify-center">
        <InteractiveIndiaMap
          startups={startups}
          savedIds={savedIds}
          viewCounts={viewCounts}
          onToggleSave={onToggleSave}
          onViewDetails={onViewDetails}
          onOpenFounderJoin={onOpenFounderJoin}
        />
      </div>
    </section>
  );
});
