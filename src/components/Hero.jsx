import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { InteractiveIndiaMap } from './InteractiveIndiaMap';

const HEADLINE_WORDS = ['Building', 'a', 'Startup', 'is', 'hard.'];
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/**
 * Full-screen split Hero:
 * - Top-left: STUDLYF brand mark with orange dot linking to home
 * - Left (~55% desktop): Large interactive India map (80-88svh)
 * - Right (~45% desktop): Unboxed, sequentially animated editorial typography
 * - Bottom-center (~32px): Animated Scroll button to next section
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
    userSession,
    onOpenAuth,
    onOpenWorkspace,
  },
  ref
) {
  const shouldReduceMotion = useReducedMotion();

  const handleScrollNext = () => {
    const nextEl =
      document.querySelector('[aria-label="India Startup Ecosystem Editorial Banner"]') ||
      document.getElementById('ecosystem') ||
      document.querySelector('[data-nav-section="ecosystem"]');
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    } else {
      window.scrollTo({
        top: window.innerHeight,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    }
  };
  return (
    <section
      id="top"
      ref={ref}
      aria-label="India Startup Network & Interactive Map"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[var(--bg)] px-[clamp(24px,5vw,80px)] pt-18 pb-22 lg:py-8"
    >
      {/* Top Bar: Left STUDLYF Brand Mark, Right Restrained Auth/Workspace Actions */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.02, ease: EASE_OUT_EXPO }}
        className="absolute top-6 right-[clamp(24px,5vw,80px)] left-[clamp(24px,5vw,80px)] z-30 flex items-center justify-between sm:top-7"
      >
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' })}
          className="inline-flex items-center gap-2 font-mono text-[14px] font-semibold tracking-[0.2em] text-[var(--text-ink)] uppercase transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span>STUDLYF</span>
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {userSession ? (
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="studylf-btn-primary rounded-full px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-[0.08em] uppercase sm:text-xs"
            >
              Open Workspace
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth?.('login')}
                className="studylf-btn-secondary rounded-full px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-[0.08em] uppercase sm:text-xs"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth?.('founder')}
                className="studylf-btn-primary hidden rounded-full px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-[0.08em] uppercase sm:inline-flex sm:text-xs"
              >
                Join Network
              </button>
            </>
          )}
        </div>
      </motion.div>

      {/* Main Split Container (~1600px max width) */}
      <div className="relative mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-8 lg:grid-cols-[55fr_45fr] lg:gap-12">
        {/* LEFT (~55% desktop, stacked below text on mobile/tablet): Large India Map */}
        <div className="order-2 flex w-full items-center justify-center lg:order-1 lg:min-h-[82svh]">
          <div className="flex w-full items-center justify-center lg:h-[85svh] lg:max-h-[88svh]">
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

        {/* RIGHT (~45% desktop, stacked above map on mobile/tablet): Unboxed Animated Typography */}
        <div className="order-1 w-full lg:order-2">
          {/* 4. Eyebrow: slides up and fades in */}
          <motion.span
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="studylf-eyebrow"
          >
            INDIA STARTUP NETWORK
          </motion.span>

          {/* 5. Main Headline: word-by-word masked reveal */}
          <h1 className="mt-4 font-serif text-[clamp(2.8rem,6.2vw,6.2rem)] leading-none tracking-[-0.02em] text-[var(--text)]">
            {HEADLINE_WORDS.map((word, idx) => (
              <React.Fragment key={`${word}-${idx}`}>
                <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
                  <motion.span
                    initial={shouldReduceMotion ? false : { y: '110%', opacity: 0 }}
                    animate={shouldReduceMotion ? undefined : { y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: shouldReduceMotion ? 0 : 0.34 + idx * 0.07,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                </span>
                {idx < HEADLINE_WORDS.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </h1>

          {/* 6. Orange bar grows downward, then subheading slides in */}
          <div className="relative mt-6 flex items-stretch pl-4 sm:mt-7 sm:pl-5">
            <motion.span
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { scaleY: 0 }}
              animate={shouldReduceMotion ? undefined : { scaleY: 1 }}
              transition={{ duration: 0.38, delay: 0.85, ease: EASE_OUT_EXPO }}
              style={{ transformOrigin: 'top' }}
              className="absolute top-0 bottom-0 left-0 w-[3px] rounded-full bg-[var(--accent)]"
            />
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 1.0, ease: EASE_OUT_EXPO }}
              className="font-serif text-[clamp(1.5rem,2.1vw,1.95rem)] leading-[1.28] text-[var(--text)]"
            >
              Finding the right opportunities shouldn&apos;t be.
            </motion.p>
          </div>

          {/* 7. Body text fades up */}
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 1.24, ease: EASE_OUT_EXPO }}
            className="mt-4 max-w-lg font-sans text-[15.5px] leading-[1.68] text-[var(--text-muted)] sm:text-[17px]"
          >
            STUDLYF connects Indian founders, angel and institutional investors, and official grant
            programmes through evidence-backed profiles and permission-controlled fundraising workflows.
          </motion.p>
        </div>
      </div>

      {/* Centered Scroll Button (~32px from bottom) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 1.48, ease: EASE_OUT_EXPO }}
        className="absolute inset-x-0 bottom-8 z-20 flex justify-center"
      >
        <button
          type="button"
          onClick={handleScrollNext}
          aria-label="Scroll to next section"
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--text-ink)] uppercase shadow-sm backdrop-blur-md transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-dark)] hover:text-[var(--text-on-dark)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span>Scroll</span>
          <motion.span
            animate={shouldReduceMotion ? undefined : { y: [0, 3.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" />
          </motion.span>
        </button>
      </motion.div>
    </section>
  );
});
