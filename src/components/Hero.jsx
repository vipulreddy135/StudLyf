import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { InteractiveIndiaMap } from './InteractiveIndiaMap';

/**
 * Split-screen first viewport Hero:
 * - Desktop: Left ~42% editorial brand/storytelling, Right ~58% interactive India startup map
 * - Tablet: ~44% / ~56% split
 * - Mobile: Vertical stack (message first, map underneath) with zero horizontal scroll
 */
export const Hero = React.forwardRef(function Hero(
  {
    startups,
    savedIds,
    viewCounts,
    onToggleSave,
    onViewDetails,
    onOpenFounderJoin,
    isDetailOpen = false,
  },
  ref
) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="top"
      ref={ref}
      aria-label="STUDYLF India Startup Network Hero"
      className="relative flex min-h-[100svh] w-full items-center overflow-x-clip bg-[#FFFFFF] px-5 py-6 sm:px-8 sm:py-6 lg:py-4 lg:pr-3 lg:pl-10"
    >
      <div className="relative mx-auto grid w-full max-w-[1860px] grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] md:gap-4 lg:grid-cols-[minmax(0,47fr)_minmax(0,53fr)] lg:gap-4">
        {/* LEFT SIDE (~47% desktop): Dominant Editorial Quote & Brand */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 flex min-w-0 flex-col items-start text-left"
        >
          <span className="font-sans text-[11px] font-semibold tracking-[0.22em] text-[#E87048] uppercase sm:text-[11.5px]">
            INDIA STARTUP NETWORK
          </span>

          <h1
            className="mt-4 font-serif text-[clamp(2rem,7vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-[#16140F] sm:mt-5 md:text-[clamp(1.5rem,2.6vw,1.9rem)] lg:text-[clamp(1.375rem,2.32vw,2.9rem)] lg:leading-[1.14]"
            style={{ wordSpacing: '-0.02em' }}
          >
            <span className="block lg:whitespace-nowrap">
              Building a <span className="text-[#E87048]">Startup</span> is hard.
            </span>
            <span className="mt-2.5 block lg:whitespace-nowrap">
              Finding the right <span className="text-[#E87048]">opportunities</span> shouldn&apos;t
              be.
            </span>
            <span className="mt-2.5 block lg:whitespace-nowrap">
              One place to <span className="text-[#E87048]">discover</span> what comes next.
            </span>
          </h1>

          <p className="mt-5 max-w-[42ch] font-sans text-[14.5px] leading-[1.62] text-[#737373] sm:mt-6 sm:text-[15.5px]">
            Connect with emerging Indian startups, active investors, public grants, and experienced
            mentors across India&apos;s innovation hubs.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5 pt-1 sm:mt-7">
            <span className="bg-gradient-to-r from-[#FF7A45] via-[#E87048] to-[#D85C34] bg-clip-text font-serif text-[30px] leading-none text-transparent sm:text-[36px]">
              StudLyf.
            </span>

            {onOpenFounderJoin && (
              <button
                type="button"
                onClick={onOpenFounderJoin}
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-4 py-2 font-sans text-[13px] font-semibold text-[#16140F] transition-colors hover:border-[#E87048] hover:text-[#E87048] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87048]"
              >
                <span>Join as a Founder</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* RIGHT SIDE (~53% desktop): Dominant Interactive India Startup Map */}
        <div className="relative z-10 flex min-h-[480px] w-full min-w-0 items-center justify-center sm:h-[580px] md:h-[78svh] lg:h-[90svh] lg:min-h-[620px]">
          <InteractiveIndiaMap
            startups={startups}
            savedIds={savedIds}
            viewCounts={viewCounts}
            onToggleSave={onToggleSave}
            onViewDetails={onViewDetails}
            onOpenFounderJoin={onOpenFounderJoin}
            autoPlay
            isDetailOpen={isDetailOpen}
          />
        </div>
      </div>
    </section>
  );
});
