import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const NAV_LINKS = [
  { id: 'ecosystem', label: 'Ecosystem', href: '/#ecosystem' },
  { id: 'investors', label: 'For Investors', href: '/investors' },
  { id: 'founders', label: 'For Founders', href: '/founders' },
  { id: 'opportunities', label: 'Opportunities', href: '/#opportunities' },
  { id: 'reels', label: 'Stories', href: '/#reels' },
  { id: 'about', label: 'About Us', href: '/#about' },
];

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
  const shouldReduceMotion = useReducedMotion();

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
              background: 'rgba(255, 255, 255, 0.86)',
              backdropFilter: 'blur(16px) saturate(160%)',
              WebkitBackdropFilter: 'blur(16px) saturate(160%)',
              border: '1px solid rgba(22, 20, 15, 0.09)',
              borderRadius: '16px',
              boxShadow: '0 10px 30px -10px rgba(22, 20, 15, 0.14)',
            }}
            className="pointer-events-auto flex h-[48px] w-[calc(100%-24px)] items-center pl-[18px] pr-[18px] md:w-fit md:pr-[32px]"
          >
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
            <nav
              aria-label="Primary Navigation"
              className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-none md:gap-[28px] md:overflow-visible"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`shrink-0 rounded-[10px] px-2 py-1 font-sans text-[12.5px] font-medium tracking-[0.04em] uppercase whitespace-nowrap transition-all duration-[250ms] hover:bg-[#16140F]/[0.06] hover:text-[#16140F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87048] ${
                      isActive ? 'bg-[#16140F]/[0.07] text-[#E87048]' : 'text-[#16140F]/85'
                    }`}
                  >
                    {link.label}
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
