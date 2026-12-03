import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLE_STARTUPS } from './data/ecosystemData';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StartupDiscovery } from './components/StartupDiscovery';
import { InvestorsSection } from './components/InvestorsSection';
import { FoundersSection } from './components/FoundersSection';
import { EcosystemMapSection } from './components/EcosystemMapSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import {
  AuthJoinModal,
  LegalInfoModal,
  SavedDrawerModal,
  StartupDetailModal,
} from './components/Modals';

const NAV_SECTION_IDS = ['discover', 'investors', 'founders', 'about'];

export default function App() {
  const [startups, setStartups] = useState(SAMPLE_STARTUPS);
  const [savedIds, setSavedIds] = useState(['razorpay']);
  const [viewCounts, setViewCounts] = useState({});
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [authModalMode, setAuthModalMode] = useState(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState(null);
  const [userSession, setUserSession] = useState(null);
  const [cityFilter, setCityFilter] = useState('');

  // Scroll-triggered navigation: completely hidden at top while India Map Hero is in view
  const heroRef = useRef(null);
  const [navVisible, setNavVisible] = useState(false);
  const [activeSection, setActiveSection] = useState('discover');

  const savedStartups = useMemo(
    () => startups.filter((s) => savedIds.includes(s.id)),
    [startups, savedIds]
  );

  // Reveal sticky navigation when visitor scrolls beyond the initial India Map Hero
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        setNavVisible(!entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    heroObserver.observe(heroEl);
    return () => heroObserver.disconnect();
  }, []);

  // Track active navigation section while scrolling
  useEffect(() => {
    const observedIds = ['discover', 'investors', 'founders', 'ecosystem', 'about'];
    const sectionEls = observedIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (sectionEls.length === 0) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length === 0) return;

        visibleEntries.sort(
          (a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top)
        );
        const topId = visibleEntries[0].target.id;
        if (NAV_SECTION_IDS.includes(topId)) {
          setActiveSection(topId);
        } else if (topId === 'ecosystem') {
          setActiveSection('founders');
        }
      },
      {
        rootMargin: '-28% 0px -52% 0px',
        threshold: 0,
      }
    );

    sectionEls.forEach((el) => sectionObserver.observe(el));
    return () => sectionObserver.disconnect();
  }, []);

  const handleNavigateSection = useCallback((sectionId) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const handleViewDetails = useCallback((startup) => {
    setSelectedStartup(startup);
    setViewCounts((prev) => ({
      ...prev,
      [startup.id]: (prev[startup.id] || 0) + 1,
    }));
  }, []);

  const handleToggleSave = (startupId) => {
    setSavedIds((prev) =>
      prev.includes(startupId) ? prev.filter((id) => id !== startupId) : [...prev, startupId]
    );
  };

  const handleAddFounderStartup = (newStartup) => {
    setStartups((prev) => [newStartup, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#16140F]">
      {/* Scroll-triggered sticky navigation bar */}
      <Navbar
        visible={navVisible}
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
        savedCount={savedIds.length}
        onOpenSavedDrawer={() => setSavedDrawerOpen(true)}
        userSession={userSession}
        onSignOut={() => setUserSession(null)}
      />

      <main>
        {/* 1. Initial Viewport: Interactive Animated Map of India ONLY */}
        <Hero
          ref={heroRef}
          startups={startups}
          savedIds={savedIds}
          viewCounts={viewCounts}
          onToggleSave={handleToggleSave}
          onViewDetails={handleViewDetails}
          onOpenFounderJoin={() => setAuthModalMode('founder')}
        />

        {/* 2. Discover Startups */}
        <StartupDiscovery
          startups={startups}
          savedIds={savedIds}
          viewCounts={viewCounts}
          onToggleSave={handleToggleSave}
          onViewDetails={handleViewDetails}
          onOpenFounderJoin={() => setAuthModalMode('founder')}
          externalCityFilter={cityFilter}
          onClearExternalCityFilter={() => setCityFilter('')}
        />

        {/* 3. For Investors */}
        <InvestorsSection
          savedStartups={savedStartups}
          onViewDetails={handleViewDetails}
          onJoinInvestor={() => setAuthModalMode('investor')}
        />

        {/* 4. For Founders */}
        <FoundersSection onBringStartup={() => setAuthModalMode('founder')} />

        {/* 5. Interactive India Startup Ecosystem State-by-State Map */}
        <EcosystemMapSection
          startups={startups}
          savedIds={savedIds}
          viewCounts={viewCounts}
          onToggleSave={handleToggleSave}
          onViewDetails={handleViewDetails}
          onOpenFounderJoin={() => setAuthModalMode('founder')}
        />

        {/* 6. About STUDYLF */}
        <AboutSection
          onJoinFounder={() => setAuthModalMode('founder')}
          onJoinInvestor={() => setAuthModalMode('investor')}
        />
      </main>

      <Footer
        onOpenInfo={(type) => setLegalModalType(type)}
        onNavigateSection={handleNavigateSection}
      />

      {/* Interactive Modals */}
      <StartupDetailModal
        startup={selectedStartup}
        isSaved={selectedStartup ? savedIds.includes(selectedStartup.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setSelectedStartup(null)}
      />

      <AuthJoinModal
        mode={authModalMode}
        onClose={() => setAuthModalMode(null)}
        onSignInSuccess={(session) => setUserSession(session)}
        onAddFounderStartup={handleAddFounderStartup}
      />

      <SavedDrawerModal
        open={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedStartups={savedStartups}
        onViewDetails={handleViewDetails}
        onToggleSave={handleToggleSave}
      />

      <LegalInfoModal infoType={legalModalType} onClose={() => setLegalModalType(null)} />
    </div>
  );
}
