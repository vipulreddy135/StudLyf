import React, { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, Volume2, X } from 'lucide-react';
import { REELS_DATA } from '../data/reelsData';

const RING_RADIUS_PCT = 38.5;

function normalizeAngleDelta(delta) {
  let d = delta;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

export function ReelsSection() {
  const sectionRef = useRef(null);
  const wheelRef = useRef(null);
  const reelButtonRefs = useRef({});
  const dragStateRef = useRef(null);
  const suppressClickRef = useRef(false);
  const lastTriggerRef = useRef(null);

  const [isInView, setIsInView] = useState(false);
  const [isMobilePreview, setIsMobilePreview] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: none), (pointer: coarse), (max-width: 767px)').matches
      : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  const [mobilePreviewId, setMobilePreviewId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragAngle, setDragAngle] = useState(0);

  const [loadedPosters, setLoadedPosters] = useState({});
  const [failedPosters, setFailedPosters] = useState({});
  const [loadedPreviewVideos, setLoadedPreviewVideos] = useState({});
  const [failedPreviewVideos, setFailedPreviewVideos] = useState({});
  const [activeReel, setActiveReel] = useState(null);
  const [videoFailed, setVideoFailed] = useState(false);

  // Stop wheel animation when section is off screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Respect prefers-reduced-motion live
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Track mobile/coarse-pointer mode for central circle auto-preview
  useEffect(() => {
    const mq = window.matchMedia('(hover: none), (pointer: coarse), (max-width: 767px)');
    const update = () => setIsMobilePreview(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // On mobile, pick only the single most-central visible circle for muted preview
  useEffect(() => {
    if (!isMobilePreview || !isInView || prefersReducedMotion || activeReel) {
      setMobilePreviewId(null);
      return undefined;
    }

    const pickMostCentralReel = () => {
      const vpCenterX = window.innerWidth / 2;
      const vpCenterY = window.innerHeight / 2;
      let bestId = null;
      let bestDist = Infinity;

      for (const reel of REELS_DATA.slice(0, 8)) {
        const el = reelButtonRefs.current[reel.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const isVisible =
          rect.bottom > 0 &&
          rect.top < window.innerHeight &&
          rect.right > 0 &&
          rect.left < window.innerWidth;
        if (!isVisible) continue;

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(cx - vpCenterX, cy - vpCenterY);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = reel.id;
        }
      }

      setMobilePreviewId((prev) => (prev === bestId ? prev : bestId));
    };

    pickMostCentralReel();
    const intervalId = window.setInterval(pickMostCentralReel, 400);
    window.addEventListener('scroll', pickMostCentralReel, { passive: true });
    window.addEventListener('resize', pickMostCentralReel);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('scroll', pickMostCentralReel);
      window.removeEventListener('resize', pickMostCentralReel);
    };
  }, [isMobilePreview, isInView, prefersReducedMotion, activeReel, dragAngle]);

  // Close popup player on Escape and restore focus to trigger reel
  useEffect(() => {
    if (!activeReel) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveReel(null);
        lastTriggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeReel]);

  const shouldSpin =
    isInView &&
    !prefersReducedMotion &&
    !isPausedByUser &&
    hoveredId === null &&
    focusedId === null &&
    !isDragging &&
    !activeReel;

  const spinPlayState = shouldSpin ? 'running' : 'paused';

  const activePreviewId =
    !isInView || prefersReducedMotion || activeReel
      ? null
      : isMobilePreview
        ? mobilePreviewId
        : hoveredId || focusedId;

  const getPointerAngle = (clientX, clientY) => {
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI);
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    suppressClickRef.current = false;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastAngle: getPointerAngle(e.clientX, e.clientY),
      movedEnough: false,
    };
  };

  const handlePointerMove = (e) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const dist = Math.hypot(e.clientX - state.startX, e.clientY - state.startY);
    if (!state.movedEnough) {
      if (dist < 6) return;
      state.movedEnough = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      wheelRef.current?.setPointerCapture?.(e.pointerId);
    }

    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    const delta = normalizeAngleDelta(currentAngle - state.lastAngle);
    state.lastAngle = currentAngle;
    setDragAngle((prev) => prev + delta);
  };

  const endDrag = (e) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    if (state.movedEnough && wheelRef.current?.hasPointerCapture?.(e.pointerId)) {
      wheelRef.current.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
    setIsDragging(false);
    if (state.movedEnough) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  };

  const openReel = (reel, event) => {
    const isKeyboardActivation = event.detail === 0;
    if (suppressClickRef.current && !isKeyboardActivation) {
      suppressClickRef.current = false;
      return;
    }
    suppressClickRef.current = false;
    lastTriggerRef.current = event.currentTarget;
    setVideoFailed(false);
    setActiveReel(reel);
  };

  const closeReel = () => {
    setActiveReel(null);
    lastTriggerRef.current?.focus();
  };

  return (
    <section
      ref={sectionRef}
      data-nav-section="reels"
      aria-labelledby="reels-heading"
      className="overflow-x-clip border-b border-[#EAEAEA] bg-[#FAFAF8] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-semibold tracking-[0.14em] text-[#281058] uppercase">
            Ecosystem Stories
          </span>
          <p className="mt-2 text-[15.5px] leading-[1.6] text-[#737373]">
            Founder pitches, campus deep-tech breakthroughs, and investor theses in 9:16 vertical
            stories. Hover or focus any reel to pause, drag the ring to spin, or tap to watch.
          </p>
        </div>

        {/* Flat 2D Spinning Wheel Container */}
        <div className="mt-10 flex flex-col items-center sm:mt-12">
          <div
            ref={wheelRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            aria-label="Interactive spinning wheel of STUDYLF Reels"
            className={`relative aspect-square w-[min(90vw,560px)] select-none touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
          >
            {/* Outer subtle guide ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[11.5%] rounded-full border border-dashed border-[#281058]/15"
            />

            {/* Layer 1: User drag/swipe rotation (flat 2D only) */}
            <div
              className="absolute inset-0"
              style={{ transform: `rotate(${dragAngle}deg)` }}
            >
              {/* Layer 2: Continuous 30s clockwise CSS animation */}
              <div
                className="studylf-reels-wheel absolute inset-0"
                style={{ animationPlayState: spinPlayState }}
              >
                {REELS_DATA.slice(0, 8).map((reel, index) => {
                  const angleDeg = index * 45 - 90;
                  const angleRad = (angleDeg * Math.PI) / 180;
                  const leftPct = 50 + Math.cos(angleRad) * RING_RADIUS_PCT;
                  const topPct = 50 + Math.sin(angleRad) * RING_RADIUS_PCT;
                  const isHighlighted = hoveredId === reel.id || focusedId === reel.id;
                  const posterLoaded = Boolean(loadedPosters[reel.id]);
                  const posterMissing = Boolean(failedPosters[reel.id]);
                  const isPreviewActive = activePreviewId === reel.id;
                  const previewVideoLoaded = Boolean(loadedPreviewVideos[reel.id]);
                  const previewVideoMissing = Boolean(failedPreviewVideos[reel.id]);

                  return (
                    <div
                      key={reel.id}
                      style={{
                        left: `${leftPct.toFixed(3)}%`,
                        top: `${topPct.toFixed(3)}%`,
                      }}
                      className={`absolute h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 ${isHighlighted ? 'z-20' : 'z-10'
                        }`}
                    >
                      {/* Counter-drag rotation keeps nodes upright during swipe */}
                      <div
                        className="h-full w-full"
                        style={{ transform: `rotate(${-dragAngle}deg)` }}
                      >
                        {/* Counter-spin CSS animation keeps thumbnails & faces upright */}
                        <div
                          className="studylf-reels-counter-spin h-full w-full"
                          style={{ animationPlayState: spinPlayState }}
                        >
                          <button
                            ref={(el) => {
                              reelButtonRefs.current[reel.id] = el;
                            }}
                            type="button"
                            onClick={(e) => openReel(reel, e)}
                            onMouseEnter={() => setHoveredId(reel.id)}
                            onMouseLeave={() =>
                              setHoveredId((cur) => (cur === reel.id ? null : cur))
                            }
                            onFocus={() => setFocusedId(reel.id)}
                            onBlur={() =>
                              setFocusedId((cur) => (cur === reel.id ? null : cur))
                            }
                            aria-label={`Play reel ${index + 1}: ${reel.title}`}
                            className={`group relative flex h-full w-full items-center justify-center rounded-full p-[3px] shadow-[0_10px_26px_-10px_rgba(40,16,88,0.28)] studylf-gradient-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#281058] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8] ${prefersReducedMotion ? '' : 'transition-transform duration-200'
                              } ${isHighlighted ? 'scale-[1.12]' : 'hover:scale-[1.12]'}`}
                          >
                            <span className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full bg-[#FFFFFF] text-center">
                              {/* Labelled placeholder shown whenever public/media/reels poster isn't present */}
                              <span
                                className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F5F1FA] via-[#FFFFFF] to-[#FDF2F8] px-2 transition-opacity duration-200 ${posterLoaded && !posterMissing ? 'opacity-0' : 'opacity-100'
                                  }`}
                              >
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#281058] text-white sm:h-7 sm:w-7">
                                  <Play className="ml-0.5 h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
                                </span>
                                <span className="mt-1 text-[9px] font-semibold tracking-[0.08em] text-[#D83290] uppercase sm:text-[10px]">
                                  Reel {String(index + 1).padStart(2, '0')}
                                </span>
                                <span className="mt-0.5 line-clamp-2 max-w-[92%] text-[8.5px] leading-tight font-medium text-[#16140F] sm:text-[10px]">
                                  {reel.title}
                                </span>
                              </span>

                              {/* Poster image only on the wheel (video lazy-loads only on open) */}
                              {reel.poster && !posterMissing && (
                                <img
                                  src={reel.poster}
                                  alt={reel.title}
                                  loading="lazy"
                                  draggable={false}
                                  onLoad={() =>
                                    setLoadedPosters((prev) => ({ ...prev, [reel.id]: true }))
                                  }
                                  onError={() =>
                                    setFailedPosters((prev) => ({ ...prev, [reel.id]: true }))
                                  }
                                  className={`absolute inset-0 h-full w-full rounded-full object-cover transition-opacity duration-200 ${posterLoaded ? 'opacity-100' : 'opacity-0'
                                    }`}
                                />
                              )}

                              {posterLoaded && !posterMissing && !(isPreviewActive && previewVideoLoaded) && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 flex items-center justify-center rounded-full bg-[#16140F]/20 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                                >
                                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#281058] shadow-sm">
                                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                                  </span>
                                </span>
                              )}

                              {/* Muted looping inline preview (one at a time, stops off-screen / on player open / reduced motion) */}
                              {isPreviewActive && reel.video && !previewVideoMissing && (
                                <video
                                  key={`preview-${reel.id}`}
                                  src={reel.video}
                                  poster={reel.poster && !posterMissing ? reel.poster : undefined}
                                  muted
                                  loop
                                  playsInline
                                  autoPlay
                                  preload="auto"
                                  aria-hidden="true"
                                  onLoadedData={() =>
                                    setLoadedPreviewVideos((prev) => ({
                                      ...prev,
                                      [reel.id]: true,
                                    }))
                                  }
                                  onError={() =>
                                    setFailedPreviewVideos((prev) => ({
                                      ...prev,
                                      [reel.id]: true,
                                    }))
                                  }
                                  className={`pointer-events-none absolute inset-0 h-full w-full rounded-full object-cover transition-opacity duration-200 ${
                                    previewVideoLoaded ? 'opacity-100' : 'opacity-0'
                                  }`}
                                />
                              )}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stationary Center Circle: STUDYLF Logo + "Reels" Heading */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-[33%] w-[33%] -translate-x-1/2 -translate-y-1/2 rounded-full p-[3px] shadow-[0_14px_34px_-12px_rgba(40,16,88,0.24)] studylf-gradient-bg">
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#FFFFFF] px-3 text-center">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#281058] sm:h-6 sm:w-6"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill="none">
                      <path
                        d="M7 16.5L12 6.5L17 16.5"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="12" cy="6.2" r="2.2" fill="#D83290" />
                      <circle cx="7" cy="16.8" r="1.7" fill="#D83290" />
                      <circle cx="17" cy="16.8" r="1.7" fill="#E87048" />
                    </svg>
                  </span>
                  <span className="font-sans text-[10px] font-bold tracking-[0.14em] text-[#16140F] sm:text-xs">
                    STUDYLF
                  </span>
                </span>
                <h2
                  id="reels-heading"
                  className="mt-1 font-serif text-[22px] leading-none text-[#16140F] sm:mt-1.5 sm:text-[32px]"
                >
                  Reels
                </h2>
                <span className="mt-1 hidden text-[10.5px] font-medium text-[#737373] sm:inline">
                  8 curated clips
                </span>
              </div>
            </div>
          </div>

          {/* Pause / Play Control */}
          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsPausedByUser((prev) => !prev)}
              aria-pressed={isPausedByUser}
              className="studylf-btn-secondary inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold"
            >
              {isPausedByUser ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play Wheel</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause Wheel</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 9:16 Lazy-Loaded Video Modal Player */}
      {activeReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeReel.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16140F]/75 p-4 backdrop-blur-xs"
          onClick={closeReel}
        >
          <div
            className="relative flex w-full max-w-[360px] flex-col overflow-hidden rounded-2xl p-[2.5px] shadow-2xl studylf-gradient-bg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex aspect-[9/16] max-h-[84svh] w-full flex-col overflow-hidden rounded-[14px] bg-[#16140F]">
              <button
                type="button"
                onClick={closeReel}
                aria-label="Close reel player"
                className="absolute top-3 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#16140F] shadow-md transition-colors hover:bg-[#F5F1FA] hover:text-[#281058] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#281058]"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              {!videoFailed && activeReel.video ? (
                <video
                  key={activeReel.id}
                  src={activeReel.video}
                  poster={
                    activeReel.poster && !failedPosters[activeReel.id]
                      ? activeReel.poster
                      : undefined
                  }
                  controls
                  autoPlay
                  playsInline
                  onError={() => setVideoFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#281058] via-[#281050] to-[#16140F] px-6 text-center text-white">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full p-[2px] studylf-gradient-bg">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#281058]">
                      <Film className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <span className="mt-4 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.1em] uppercase">
                    Placeholder 9:16 Reel
                  </span>
                  <h3 className="mt-3 font-serif text-2xl leading-snug text-white">
                    {activeReel.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/75">
                    Add <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">{activeReel.video}</code>{' '}
                    inside <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">public/media/reels/</code>{' '}
                    to play this video with sound.
                  </p>
                </div>
              )}

              {/* Bottom Title & Sound Caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-8 pb-4 text-white">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold leading-tight">{activeReel.title}</p>
                  <Volume2 className="h-4 w-4 shrink-0 text-white/80" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
