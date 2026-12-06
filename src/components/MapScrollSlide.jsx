import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STORY_LINES = [
  {
    id: 'line-1',
    words: [
      { text: 'Building' },
      { text: 'a' },
      { text: 'Startup', highlight: true },
      { text: 'is' },
      { text: 'hard.' },
    ],
  },
  {
    id: 'line-2',
    words: [
      { text: 'Finding' },
      { text: 'the' },
      { text: 'right' },
      { text: 'opportunities', highlight: true },
      { text: "shouldn't" },
      { text: 'be.' },
    ],
  },
  {
    id: 'line-3',
    words: [
      { text: 'One' },
      { text: 'place' },
      { text: 'to' },
      { text: 'discover', highlight: true },
      { text: 'what' },
      { text: 'comes' },
      { text: 'next.' },
    ],
  },
];

export function MapScrollSlide() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const labelEl = sectionEl.querySelector('.studylf-reveal-label');
      const words = gsap.utils.toArray('.studylf-reveal-word');
      const brandWord = sectionEl.querySelector('.studylf-reveal-brand');

      if (labelEl) {
        gsap.set(labelEl, { opacity: 0.15, letterSpacing: '0.32em', y: 10 });
      }
      gsap.set(words, { opacity: 0.12, y: 16, filter: 'blur(5px)' });
      if (brandWord) {
        gsap.set(brandWord, { opacity: 0.1, y: 20, scale: 0.92, filter: 'blur(6px)' });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 78%',
          end: 'bottom 78%',
          scrub: 0.6,
        },
      });

      if (labelEl) {
        tl.to(
          labelEl,
          {
            opacity: 1,
            letterSpacing: '0.18em',
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
          },
          0
        );
      }

      tl.to(
        words,
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.08,
          duration: 0.4,
          ease: 'power2.out',
        },
        0.1
      );

      if (brandWord) {
        tl.to(
          brandWord,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.55,
            ease: 'power3.out',
          },
          '>-0.05'
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      data-nav-section="map-story"
      className="relative flex min-h-[90svh] items-center justify-center overflow-hidden border-b border-[#EAEAEA] bg-[#F7F7F3] px-4 py-24 text-center text-[#171717] sm:px-6 lg:px-8"
    >
      {/* Subtle StudLyf orange ambient radial warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(241,107,69,0.08)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center justify-center text-center">
        <span
          id="map-story"
          className="studylf-section-anchor studylf-reveal-label inline-block font-sans text-xs font-semibold tracking-[0.18em] text-[#F16B45] uppercase sm:text-[13px]"
        >
          INDIA STARTUP NETWORK
        </span>

        <div className="mt-7 space-y-4 sm:space-y-5">
          {STORY_LINES.map((line) => (
            <p
              key={line.id}
              className="font-serif text-[28px] leading-[1.24] tracking-[-0.015em] text-[#171717] sm:text-[40px] lg:text-[46px]"
            >
              {line.words.map((word, idx) => (
                <span
                  key={`${line.id}-${idx}`}
                  className={`studylf-reveal-word mr-[0.26em] inline-block last:mr-0 ${
                    word.highlight ? 'text-[#F16B45]' : ''
                  }`}
                >
                  {word.text}
                </span>
              ))}
            </p>
          ))}

          <p className="pt-3 sm:pt-4">
            <span className="studylf-reveal-brand inline-block bg-gradient-to-r from-[#FF7A45] via-[#F16B45] to-[#D85C34] bg-clip-text font-serif text-[42px] leading-none text-transparent sm:text-[56px]">
              StudLyf.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
