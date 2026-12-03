import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLE_STARTUPS } from './data/ecosystemData';
import { api, getStoredToken, setStoredToken } from './services/api';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StartupDiscovery } from './components/StartupDiscovery';
import { InvestorsSection } from './components/InvestorsSection';
import { FoundersSection } from './components/FoundersSection';
import { OpportunitiesNetwork } from './components/OpportunitiesNetwork';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { AuthJoinModal, LegalInfoModal, StartupDetailModal } from './components/Modals';

const InvestorWorkspace = lazy(() =>
  import('./components/workspaces/InvestorWorkspace').then((m) => ({
    default: m.InvestorWorkspace,
  }))
);
const FounderWorkspace = lazy(() =>
  import('./components/workspaces/FounderWorkspace').then((m) => ({
    default: m.FounderWorkspace,
  }))
);

const NAV_SECTION_IDS = ['discover', 'investors', 'founders', 'about'];

export default function App() {
  const [startups, setStartups] = useState(SAMPLE_STARTUPS);
  const [opportunities, setOpportunities] = useState({
    grants: [],
    investors: [],
    mentors: [],
    experts: [],
  });
  const [savedIds, setSavedIds] = useState(['razorpay']);
  const [viewCounts, setViewCounts] = useState({});
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [authModalMode, setAuthModalMode] = useState(null);
  const [legalModalType, setLegalModalType] = useState(null);
  const [userSession, setUserSession] = useState(null);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [cityFilter, setCityFilter] = useState('');

  // Scroll-triggered navigation: hidden at top while India Map Hero fills 100svh
  const heroRef = useRef(null);
  const [navVisible, setNavVisible] = useState(false);
  const [activeSection, setActiveSection] = useState('discover');

  const savedStartups = useMemo(
    () => startups.filter((s) => savedIds.includes(s.id)),
    [startups, savedIds]
  );

  // Hydrate startups, opportunities, and existing JWT session from backend
  const refreshPublicData = useCallback(async () => {
    try {
      const [stpRes, oppRes] = await Promise.all([
        api.getStartups({ limit: 100 }),
        api.getOpportunities(),
      ]);
      if (stpRes?.startups?.length > 0) setStartups(stpRes.startups);
      if (oppRes) setOpportunities(oppRes);
    } catch {
      // Static build fallback when backend isn't running
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
    const token = getStoredToken();
    if (token) {
      api
        .me()
        .then((res) => {
          if (res?.user) setUserSession(res.user);
        })
        .catch(() => setStoredToken(''));
    }
  }, [refreshPublicData]);

  // Reveal sticky navigation when visitor scrolls past the 100svh Hero
  useEffect(() => {
    if (workspaceOpen) return;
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
  }, [workspaceOpen]);

  // Active section highlight
  useEffect(() => {
    if (workspaceOpen) return;
    const observedIds = ['discover', 'investors', 'founders', 'opportunities', 'about'];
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
        } else if (topId === 'opportunities') {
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
  }, [workspaceOpen]);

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

  const handleAuthSuccess = (token, user) => {
    setStoredToken(token);
    setUserSession(user);
    refreshPublicData();
    if (user.role === 'investor' || user.role === 'founder') {
      setWorkspaceOpen(true);
    }
  };

  const handleSignOut = () => {
    setStoredToken('');
    setUserSession(null);
    setWorkspaceOpen(false);
  };

  // Render dedicated SaaS Workspace when open
  if (workspaceOpen && userSession?.role === 'investor') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#FAFAF8] text-sm text-[#737373]">
            Loading Investor Workspace...
          </div>
        }
      >
        <InvestorWorkspace
          user={userSession}
          startups={startups}
          onCloseWorkspace={() => setWorkspaceOpen(false)}
          onSignOut={handleSignOut}
          onViewStartup={handleViewDetails}
        />
      </Suspense>
    );
  }

  if (workspaceOpen && userSession?.role === 'founder') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#FAFAF8] text-sm text-[#737373]">
            Loading Founder Workspace...
          </div>
        }
      >
        <FounderWorkspace
          user={userSession}
          opportunities={opportunities}
          onCloseWorkspace={() => setWorkspaceOpen(false)}
          onSignOut={handleSignOut}
          onStartupUpdated={refreshPublicData}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#16140F]">
      {/* Scroll-triggered sticky navigation bar (Saved removed from header) */}
      <Navbar
        visible={navVisible}
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
        userSession={userSession}
        onOpenWorkspace={() => setWorkspaceOpen(true)}
        onSignOut={handleSignOut}
      />

      <main>
        {/* 1. Initial Viewport (100svh): Interactive Animated Map of India ONLY */}
        <Hero
          ref={heroRef}
          startups={startups}
          savedIds={savedIds}
          viewCounts={viewCounts}
          onToggleSave={handleToggleSave}
          onViewDetails={handleViewDetails}
          onOpenFounderJoin={() => setAuthModalMode('founder')}
        />

        {/* 2. Discover Startups (Paginated) */}
        <StartupDiscovery
          startups={startups}
          savedIds={savedIds}
          viewCounts={viewCounts}
          onToggleSave={handleToggleSave}
          onViewDetails={handleViewDetails}
          onOpenFounderJoin={() =>
            userSession?.role === 'founder'
              ? setWorkspaceOpen(true)
              : setAuthModalMode('founder')
          }
          externalCityFilter={cityFilter}
          onClearExternalCityFilter={() => setCityFilter('')}
        />

        {/* 3. For Investors */}
        <InvestorsSection
          savedStartups={savedStartups}
          onViewDetails={handleViewDetails}
          onJoinInvestor={() =>
            userSession?.role === 'investor'
              ? setWorkspaceOpen(true)
              : setAuthModalMode('investor')
          }
        />

        {/* 4. For Founders */}
        <FoundersSection
          onBringStartup={() =>
            userSession?.role === 'founder'
              ? setWorkspaceOpen(true)
              : setAuthModalMode('founder')
          }
        />

        {/* 5. Unified Opportunities & Network (Grants, Investors, Mentors, Experts) */}
        <OpportunitiesNetwork
          opportunities={opportunities}
          userSession={userSession}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
          onOpenWorkspace={() => setWorkspaceOpen(true)}
          onApplyGrant={() => {
            if (userSession?.role === 'founder') setWorkspaceOpen(true);
            else setAuthModalMode('founder');
          }}
          onApplyInvestor={() => {
            if (userSession?.role === 'founder') setWorkspaceOpen(true);
            else setAuthModalMode('founder');
          }}
          onRequestNetwork={() => {
            if (userSession) setWorkspaceOpen(true);
            else setAuthModalMode('founder');
          }}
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

      {/* Modals */}
      <StartupDetailModal
        startup={selectedStartup}
        isSaved={selectedStartup ? savedIds.includes(selectedStartup.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setSelectedStartup(null)}
        userSession={userSession}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
      />

      <AuthJoinModal
        mode={authModalMode}
        onClose={() => setAuthModalMode(null)}
        onAuthSuccess={handleAuthSuccess}
      />

      <LegalInfoModal infoType={legalModalType} onClose={() => setLegalModalType(null)} />
    </div>
  );
}
