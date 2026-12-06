import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const NAV_LINKS = [
  { id: 'ecosystem', label: 'Ecosystem', href: '/#ecosystem' },
  { id: 'investors', label: 'For Investors', href: '/investors' },
  { id: 'founders', label: 'For Founders', href: '/founders' },
  { id: 'opportunities', label: 'Opportunities', href: '/#opportunities' },
  { id: 'reels', label: 'Stories', href: '/#reels' },
  { id: 'about', label: 'About Us', href: '/#about' },
];

<<<<<<< Updated upstream
function StudlyfGlassMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-[28px] w-[28px] shrink-0 text-[#16140F]"
    >
      <path
        d="M14 2.5L23.5 6.2V13.3C23.5 19.05 19.45 23.95 14 25.5C8.55 23.95 4.5 19.05 4.5 13.3V6.2L14 2.5Z"
        fill="currentColor"
      />
      <path
        d="M8.4 10.6L14 8.5L19.6 10.6M8.9 14.3L14 12.4L19.1 14.3M9.8 18L14 16.4L18.2 18"
        stroke="#FFFFFF"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar({
  visible = true,
  activeSection,
  onNavigateSection,
}) {
=======
export function Navbar({ visible = true, activeSection, onNavigateSection }) {
>>>>>>> Stashed changes
  const shouldReduceMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState(null);

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <AnimatePresence>
      {visible && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[12px] z-50 flex justify-center md:bottom-[36px]">
          <motion.header
            key="studylf-bottom-glass-navbar"
            initial={shouldReduceMotion ? { opacity: 0 } : { y: 12, opacity: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: 12, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            style={{
<<<<<<< Updated upstream
              background: 'rgba(255, 255, 255, 0.86)',
              backdropFilter: 'blur(16px) saturate(160%)',
              WebkitBackdropFilter: 'blur(16px) saturate(160%)',
              border: '1px solid rgba(22, 20, 15, 0.09)',
              borderRadius: '16px',
              boxShadow: '0 10px 30px -10px rgba(22, 20, 15, 0.14)',
=======
              background: 'rgba(250, 248, 241, 0.78)',
              backdropFilter: 'blur(16px) saturate(140%)',
              WebkitBackdropFilter: 'blur(16px) saturate(140%)',
              border: '1px solid rgba(32, 8, 13, 0.14)',
              borderRadius: '16px',
              boxShadow:
                '0 10px 30px rgba(32, 8, 13, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
              fontFamily: 'var(--font-body)',
>>>>>>> Stashed changes
            }}
            className="pointer-events-auto flex h-[48px] w-[calc(100%-24px)] items-center justify-center px-3 md:w-fit md:px-5"
          >
<<<<<<< Updated upstream
            {/* Fixed Brand Mark (~28px) */}
            <a
              href="/"
              onClick={(e) => handleNavClick(e, 'top')}
              aria-label="StudLyf Home"
              className="mr-5 flex shrink-0 items-center justify-center rounded-[10px] transition-all duration-[250ms] hover:bg-[#16140F]/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87048] md:mr-[36px]"
            >
              <StudlyfGlassMark />
            </a>

            {/* Single-Row Navigation Links */}
=======
            {/* Single-Row Minimal Navigation Links */}
>>>>>>> Stashed changes
            <nav
              aria-label="Primary Navigation"
              onMouseLeave={() => setHoveredId(null)}
              className="flex min-w-0 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-3 md:overflow-visible"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                const isHovered = hoveredId === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.id)}
                    onMouseEnter={() => setHoveredId(link.id)}
                    aria-current={isActive ? 'location' : undefined}
<<<<<<< Updated upstream
                    className={`shrink-0 rounded-[10px] px-2 py-1 font-sans text-[12.5px] font-medium tracking-[0.04em] uppercase whitespace-nowrap transition-all duration-[250ms] hover:bg-[#16140F]/[0.06] hover:text-[#16140F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87048] ${
                      isActive ? 'bg-[#16140F]/[0.07] text-[#E87048]' : 'text-[#16140F]/85'
=======
                    className={`group relative shrink-0 rounded-[10px] px-3 py-1.5 font-sans text-[12px] tracking-[0.05em] text-[var(--text-ink)] uppercase whitespace-nowrap transition-colors duration-[250ms] hover:text-[var(--text-ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-ink)]/30 sm:text-[12.5px] ${
                      isActive ? 'bg-[#20080D]/[0.08] font-semibold' : 'font-medium'
>>>>>>> Stashed changes
                    }`}
                  >
                    {/* Subtle hover pill */}
                    {isHovered && !isActive && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : 'studylf-nav-hover-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-[10px] bg-[#20080D]/[0.06]"
                      />
                    )}

                    <span className="relative z-10">{link.label}</span>

                    {/* Subtle underline on active item */}
                    {isActive && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : 'studylf-nav-active-bar'}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 bottom-[3px] left-3 h-[1.5px] rounded-full bg-[var(--text-ink)]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>
          </motion.header>
        </div>
      )}
    </AnimatePresence>
  );
}
