import React from 'react';
import { InteractiveIndiaMap } from './InteractiveIndiaMap';

/**
 * Initial viewport Hero:
 * Displays ONLY the interactive animated map of India on #FAFAF8.
 * Hovering any Indian state reveals its startup card right beside that state;
 * clicking/tapping opens the responsive state startup panel.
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
      className="relative flex h-[100dvh] min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#FAFAF8] px-4 py-6 sm:px-8"
    >
      <div className="flex h-full max-h-[88dvh] w-full max-w-[660px] items-center justify-center">
        <InteractiveIndiaMap
          variant="hero"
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
