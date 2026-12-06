import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Full-width editorial image banner placed directly below the Hero.
 * Placeholder image: swap for a wide-angle architectural shot of an Indian startup studio or coworking hub.
 */
export function EditorialBanner() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-label="India Startup Ecosystem Editorial Banner"
      className="relative w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]"
    >
      <div className="relative h-[44svh] min-h-[320px] max-h-[500px] w-full overflow-hidden">
        {/* PLACEHOLDER IMAGE: Replace with wide-angle collaborative Indian founder workspace photography */}
        <img
          src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80"
          srcSet="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=75 800w, https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80 1600w"
          sizes="100vw"
          alt="Sunlit modern startup studio where founders and operators collaborate"
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {/* Soft warm editorial scrim for crisp caption legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/65 via-[#1C1917]/30 to-[#1C1917]/20"
        />

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 mx-auto flex max-w-4xl flex-col items-center justify-center px-6 text-center text-white"
        >
          <span className="text-[11px] font-semibold tracking-[0.26em] text-[#FFB396] uppercase">
            Built Across India&apos;s Innovation Hubs
          </span>
          <p className="mt-3 font-serif text-[28px] leading-[1.18] tracking-[-0.01em] sm:text-[40px]">
            Where India&apos;s next-generation builders meet aligned capital.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
