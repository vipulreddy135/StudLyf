import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Editable ecosystem figures displayed in the top strip inside the main outer frame.
 * Replace or wire to live database totals when verified platform aggregates apply.
 */
export const DEFAULT_ECOSYSTEM_HIGHLIGHTS = [
  { value: 10, suffix: '+', label: 'STARTUPS' },
  { value: 450, suffix: '+', label: 'INVESTORS' },
  { value: 1000, suffix: '+', formatLocale: true, label: 'GOVT SCHEMES' },
  { value: 100, suffix: '+', label: 'MENTORS' },
];

/**
 * Set this path (e.g. '/media/studylf-ecosystem-intro.mp4') or pass `videoSrc`
 * when ready to connect the final STUDYLF brand film.
 */
const DEFAULT_VIDEO_SRC = '';

function AnimatedStatValue({ value, suffix = '+', formatLocale = false, active, reduceMotion }) {
  const [displayValue, setDisplayValue] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(value);
      return undefined;
    }
    if (!active) return undefined;

    const controls = animate(0, value, {
      duration: 1.05,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [value, active, reduceMotion]);

  const formatted = formatLocale ? displayValue.toLocaleString('en-US') : String(displayValue);

  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function EcosystemVideoSection({
  highlights = DEFAULT_ECOSYSTEM_HIGHLIGHTS,
  videoSrc = DEFAULT_VIDEO_SRC,
}) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(sectionRef, { once: true, amount: 0.22 });

  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasVideoAsset = Boolean(videoSrc) && !videoFailed;

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted && videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="who-we-are"
      data-nav-section="who-we-are"
      aria-label="STUDYLF Ecosystem Proof and Video"
      className="overflow-x-clip border-b border-[#EAEAEA] bg-[#FFFFFF] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        {/* ONE SINGLE CONTINUOUS OUTER ROUNDED FRAME containing both stats and video */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[26px] border-[1.5px] border-[#BFBDB5] bg-[#FFFFFF] px-5 pt-7 pb-10 sm:rounded-[34px] sm:px-10 sm:pt-10 sm:pb-14 lg:px-14 lg:pt-12 lg:pb-16"
        >
          {/* Top horizontal framing line inside the outer frame */}
          <div aria-hidden="true" className="h-[1.5px] w-full bg-[#D5D3CB]" />

          {/* TOP: 4 Horizontally Distributed Statistics (no cards/boxes) */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 py-7 sm:py-9 md:grid-cols-4 md:gap-y-0 lg:py-10">
            {highlights.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.42,
                  delay: shouldReduceMotion ? 0 : idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col items-center text-center md:items-start md:pl-4 md:text-left lg:pl-6"
              >
                <p className="font-sans text-[34px] leading-none font-bold tracking-[-0.03em] text-[#16140F] sm:text-[42px] lg:text-[50px]">
                  <AnimatedStatValue
                    value={item.value}
                    suffix={item.suffix}
                    formatLocale={Boolean(item.formatLocale)}
                    active={isInView}
                    reduceMotion={Boolean(shouldReduceMotion)}
                  />
                </p>
                <p className="mt-2 font-sans text-[11px] font-semibold tracking-[0.16em] text-[#737373] uppercase sm:text-[12px]">
                  {item.label}
                </p>
              </motion.div>
            ))}
          </div>

          {/* BELOW: Architectural split horizontal line leading into ONE large video inside the SAME outer frame */}
          <div className="md:flex md:items-start">
            <div
              aria-hidden="true"
              className="hidden h-[1.5px] flex-1 bg-[#D5D3CB] md:mr-4 md:block"
            />

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.5,
                delay: shouldReduceMotion ? 0 : 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative aspect-video w-full overflow-hidden rounded-xl border-[1.5px] border-[#C9C7BF] bg-[#FAFAFA] sm:rounded-2xl md:w-[76%] lg:w-[76%]"
            >
              {hasVideoAsset ? (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  preload="metadata"
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  onError={() => setVideoFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full flex-col items-center justify-center px-6 text-center"
                  style={{
                    background:
                      'radial-gradient(circle at 22% 24%, rgba(232, 112, 72, 0.06), transparent 52%), radial-gradient(circle at 80% 78%, rgba(40, 16, 88, 0.04), transparent 56%), #FAFAFA',
                  }}
                >
                  <span className="font-sans text-[11px] font-semibold tracking-[0.26em] text-[#E87048] uppercase sm:text-xs">
                    STUDYLF
                  </span>
                  <h2 className="mt-3 font-serif text-[28px] leading-[1.15] tracking-[-0.02em] text-[#16140F] sm:text-[38px] lg:text-[46px]">
                    Who we are.
                    <br />
                    What we do.
                  </h2>
                </div>
              )}

              {/* Subtle bottom-right Mute / Unmute button ONLY */}
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                aria-pressed={!isMuted}
                title={isMuted ? 'Unmute' : 'Mute'}
                className="absolute right-3.5 bottom-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9C7BF] bg-white/95 text-[#16140F] transition-colors duration-200 hover:border-[#E87048] hover:text-[#E87048] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87048] sm:right-5 sm:bottom-5 sm:h-10 sm:w-10"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </motion.div>

            <div
              aria-hidden="true"
              className="hidden h-[1.5px] flex-1 bg-[#D5D3CB] md:ml-4 md:block"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
