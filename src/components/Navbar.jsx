import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { id: 'discover', label: 'Discover Startups', href: '#discover' },
  { id: 'investors', label: 'For Investors', href: '#investors' },
  { id: 'founders', label: 'For Founders', href: '#founders' },
  { id: 'about', label: 'About Us', href: '#about' },
];

export function Navbar({
  visible,
  activeSection,
  onNavigateSection,
  onOpenAuth,
  savedCount,
  onOpenSavedDrawer,
  userSession,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible && mobileOpen) {
      setMobileOpen(false);
    }
  }, [visible, mobileOpen]);

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.header
          key="studylf-sticky-navbar"
          initial={shouldReduceMotion ? { opacity: 0 } : { y: -76, opacity: 0 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { y: -76, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-0 right-0 left-0 z-40 border-b border-[#EAEAEA] bg-[#FAFAF8]/95 shadow-[0_6px_24px_-16px_rgba(22,20,15,0.16)] backdrop-blur-md"
        >
          <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            {/* Left: STUDYLF Logo */}
            <a
              href="#top"
              onClick={(e) => handleNavClick(e, 'top')}
              className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26522]"
              aria-label="STUDYLF Top"
            >
              <BrandLogo />
            </a>

            {/* Center: Section Links with Active Section Highlight */}
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative py-2 text-[14.5px] font-medium transition-colors focus:outline-none focus-visible:text-[#F26522] ${
                      isActive
                        ? 'text-[#F26522] font-semibold'
                        : 'text-[#16140F]/80 hover:text-[#F26522]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#F26522]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Right: Saved, Sign In & Join STUDYLF */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <button
                type="button"
                onClick={onOpenSavedDrawer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-[13.5px] font-medium text-[#16140F] transition-colors hover:border-[#16140F]/30 hover:bg-[#F5F5F0]"
                aria-label={`Saved startups (${savedCount})`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    savedCount > 0 ? 'fill-[#F26522] text-[#F26522]' : 'text-[#737373]'
                  }`}
                />
                <span>Saved</span>
                <span className="rounded-full bg-[#F5F5F0] px-1.5 py-0.5 text-[11px] font-semibold text-[#16140F] tabular-nums">
                  {savedCount}
                </span>
              </button>

              {userSession ? (
                <div className="flex items-center gap-3 pl-1">
                  <span className="rounded-full border border-[#EAEAEA] bg-[#F5F5F0] px-3 py-1.5 text-[13px] font-medium text-[#16140F]">
                    {userSession.name} · {userSession.role}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-[14px] font-medium text-[#737373] transition-colors hover:text-[#16140F]"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signin')}
                    className="rounded-lg px-3.5 py-2 text-[14.5px] font-medium text-[#16140F] transition-colors hover:bg-[#F5F5F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16140F]"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('join')}
                    className="rounded-lg bg-[#F26522] px-4.5 py-2.5 text-[14.5px] font-semibold text-white transition-all hover:bg-[#dc5617] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26522] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]"
                  >
                    Join STUDYLF
                  </button>
                </>
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={onOpenSavedDrawer}
                aria-label={`Saved startups (${savedCount})`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-xs font-medium text-[#16140F]"
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    savedCount > 0 ? 'fill-[#F26522] text-[#F26522]' : 'text-[#737373]'
                  }`}
                />
                <span>Saved ({savedCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#16140F] transition-colors hover:bg-[#F5F5F0]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="border-t border-[#EAEAEA] bg-[#FAFAF8] px-4 pt-3 pb-6 lg:hidden">
              <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.id)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#F26522]/10 font-semibold text-[#F26522]'
                          : 'text-[#16140F] hover:bg-[#F5F5F0]'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>

              <div className="mt-4 flex flex-col gap-2.5 border-t border-[#EAEAEA] pt-4">
                {userSession ? (
                  <div className="flex items-center justify-between px-1">
                    <span className="text-sm font-medium text-[#16140F]">
                      {userSession.name} ({userSession.role})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSignOut();
                        setMobileOpen(false);
                      }}
                      className="text-sm font-medium text-[#F26522]"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth('signin');
                      }}
                      className="w-full rounded-lg border border-[#EAEAEA] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#16140F] transition-colors hover:bg-[#F5F5F0]"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth('join');
                      }}
                      className="w-full rounded-lg bg-[#F26522] px-4 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#dc5617]"
                    >
                      Join STUDYLF
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </motion.header>
      )}
    </AnimatePresence>
  );
}
