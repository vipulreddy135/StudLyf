import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, LayoutDashboard, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { id: 'investors', label: 'For Investors', href: '/investors' },
  { id: 'founders', label: 'For Founders', href: '/founders' },
  { id: 'about', label: 'About Us', href: '/#about' },
];

export function Navbar({
  visible,
  activeSection,
  showBackHome = false,
  onNavigateSection,
  onOpenAuth,
  userSession,
  onOpenWorkspace,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const topBarRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible && mobileOpen) {
      setMobileOpen(false);
    }
  }, [visible, mobileOpen]);

  useEffect(() => {
    if (!visible || !topBarRef.current) return;
    const barEl = topBarRef.current;
    const syncNavbarHeight = () => {
      const h = Math.round(barEl.getBoundingClientRect().height) + 1;
      if (h > 0) {
        document.documentElement.style.setProperty('--navbar-height', `${h}px`);
      }
    };
    syncNavbarHeight();
    const ro = new ResizeObserver(syncNavbarHeight);
    ro.observe(barEl);
    return () => ro.disconnect();
  }, [visible]);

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
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-0 right-0 left-0 z-40 border-b border-[#EAEAEA] bg-[#FAFAF8]/95 shadow-[0_6px_24px_-16px_rgba(22,20,15,0.14)] backdrop-blur-md"
        >
          <div
            ref={topBarRef}
            className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
          >
            {/* Left: STUDYLF Logo + Optional Back to Home */}
            <div className="flex items-center gap-3">
              <a
                href="/"
                onClick={(e) => handleNavClick(e, 'top')}
                className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#281058]"
                aria-label="STUDYLF Home"
              >
                <BrandLogo />
              </a>
              {showBackHome && (
                <a
                  href="/"
                  onClick={(e) => handleNavClick(e, 'top')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEA] bg-white px-2.5 py-1 text-xs font-semibold text-[#16140F] transition-colors hover:border-[#E87048] hover:text-[#E87048]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Back to Home</span>
                  <span className="sm:hidden">Home</span>
                </a>
              )}
            </div>

            {/* Center: Section Links */}
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary Navigation">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative py-2 text-[14.5px] font-medium transition-colors focus:outline-none focus-visible:text-[#281058] ${
                      isActive ? 'font-semibold text-[#281058]' : 'text-[#16140F]/80 hover:text-[#281058]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="studylf-gradient-line absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Right: Sign In / Join STUDYLF */}
            <div className="hidden items-center gap-2.5 lg:flex">
              {userSession ? (
                <div className="flex items-center gap-3">
                  {['investor', 'founder', 'mentor', 'expert', 'admin'].includes(userSession.role) && (
                    <button
                      type="button"
                      onClick={onOpenWorkspace}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#281058] px-3.5 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#D83290]"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      <span className="capitalize">{userSession.role} Workspace</span>
                    </button>
                  )}
                  <span className="rounded-full border border-[#EAEAEA] bg-[#F5F5F0] px-3 py-1.5 text-[13px] font-medium text-[#16140F] capitalize">
                    {userSession.full_name} · {userSession.role}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-[14px] font-medium text-[#737373] transition-colors hover:text-[#281058]"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signin')}
                    className="rounded-lg border border-transparent px-3.5 py-2 text-[14.5px] font-medium text-[#16140F] transition-colors hover:border-[#281058]/20 hover:bg-[#F5F1FA] hover:text-[#281058] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#281058]"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('founder')}
                    className="studylf-btn-primary rounded-lg px-4.5 py-2.5 text-[14.5px] font-semibold"
                  >
                    Join STUDYLF
                  </button>
                </>
              )}
            </div>

            {/* Mobile Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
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
                          ? 'bg-[#F5F1FA] font-semibold text-[#281058]'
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
                  <div className="space-y-2.5">
                    {['investor', 'founder', 'mentor', 'expert', 'admin'].includes(userSession.role) && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onOpenWorkspace();
                        }}
                        className="w-full rounded-lg bg-[#281058] px-4 py-2.5 text-[14.5px] font-semibold text-white capitalize"
                      >
                        Open {userSession.role} Workspace
                      </button>
                    )}
                    <div className="flex items-center justify-between px-1">
                      <span className="text-sm font-medium text-[#16140F] capitalize">
                        {userSession.full_name} ({userSession.role})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSignOut();
                          setMobileOpen(false);
                        }}
                        className="text-sm font-medium text-[#D83290]"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth('signin');
                      }}
                      className="studylf-btn-secondary w-full rounded-lg px-4 py-2.5 text-[15px] font-semibold"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth('founder');
                      }}
                      className="studylf-btn-primary w-full rounded-lg px-4 py-2.5 text-[15px] font-semibold"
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
