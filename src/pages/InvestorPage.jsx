import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Bookmark,
  Bot,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  Filter,
  GitCompare,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { STARTUP_CATEGORIES } from '../data/ecosystemData';
import {
  INDIAN_STATES,
  INVESTMENT_RANGES,
  INVESTOR_BENEFITS,
  STAGE_OPTIONS,
} from '../data/pagesData';
import { api } from '../services/api';
import { StartupLogo } from '../components/StartupLogo';
import { AnimatedCounter, CardSkeleton, SectionReveal } from '../components/PageWidgets';
import { getVerificationBadge } from './StartupProfilePage';

const PORTAL_INVESTOR_CATEGORIES = [
  'Angel Investor',
  'Venture Capital',
  'Private Equity',
  'Corporate Investor',
  'Family Office',
  'Institutional Investor',
];

const AI_ANALYSIS_MODES = [
  'Business Analysis',
  'Revenue Analysis',
  'Growth Analysis',
  'Competitor Analysis',
  'Market Opportunity',
  'Financial Risk',
  'Startup Comparison',
  'Pitch Deck Summary',
  'Due Diligence Questions',
];

function parseFundingScore(reqText = '') {
  const txt = String(reqText).toLowerCase();
  if (!txt) return 0;
  const num = parseFloat(txt.replace(/[^0-9.]/g, '')) || 0;
  if (txt.includes('cr')) return num * 100;
  if (txt.includes('m') || txt.includes('million')) return num * 83;
  if (txt.includes('l') || txt.includes('lakh')) return num;
  return num;
}

function buildDeterministicAnalysis(startup, mode) {
  if (!startup) return null;
  const name = startup.name || 'Selected Startup';
  const stage = startup.stage || 'Early Stage';
  const hasRevenue = Boolean(startup.revenueRange);
  const hasTraction = Boolean(startup.traction);

  return {
    summary: `${mode} for ${name} (${startup.industry}, ${stage}) based on submitted public fields.`,
    strengths: [
      `Operating in ${startup.industry} from ${startup.headquarters}, ${startup.stateName}.`,
      startup.solutionUvp || startup.shortDescription || 'Defined product focus.',
      startup.dpiitRecognized
        ? 'DPIIT-recognized startup status listed.'
        : `Clear ${stage} positioning.`,
    ],
    weaknesses: [
      !hasRevenue ? 'Detailed monthly/annual revenue breakdown not publicly disclosed.' : 'Revenue durability requires cohort verification.',
      !startup.pitchDeckDocId ? 'Supporting pitch deck authorization not yet requested.' : 'Independent financial audit pending partner review.',
    ],
    growthIndicators: [
      hasTraction ? startup.traction : `Ecosystem engagement score: ${startup.popularityScore || 60}/100.`,
      `Target market focus: ${startup.targetCustomers || startup.b2bB2c || 'India market'}.`,
    ],
    potentialRisks: [
      'Competitive intensity in core category and customer acquisition payback.',
      'Working capital / burn efficiency ahead of next institutional milestone.',
    ],
    financialObservations: [
      `Funding requirement: ${startup.fundingRequirements || 'On founder request'}.`,
      `Revenue range: ${startup.revenueRange || 'Private — requires dataroom authorization'}.`,
    ],
    missingInformation: [
      !startup.revenueRange && 'Monthly burn rate & net revenue retention',
      !startup.marketInfo && 'Bottom-up TAM / SAM sizing',
      'Audited cap table & unit-economics sensitivity model',
    ].filter(Boolean),
    suggestedQuestions: [
      `What are ${name}'s 6-month customer retention and gross margin trends?`,
      `How will the ${startup.fundingRequirements || 'target'} round extend runway across key milestones?`,
      'What is the defensible moat against incumbent or well-funded competitors?',
    ],
  };
}

export function InvestorPage({
  startups,
  opportunities,
  loadingStartups,
  savedIds,
  viewCounts,
  onToggleSave,
  userSession,
  onAuthSuccess,
  onOpenAuth,
  onOpenWorkspace,
}) {
  const shouldReduceMotion = useReducedMotion();

  // Discovery filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState('All');
  const [requirementFilter, setRequirementFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('recent');

  // Compare (up to 4 startups) & Investor Dashboard state
  const [compareIds, setCompareIds] = useState([]);
  const [workspaceData, setWorkspaceData] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileDraft, setProfileDraft] = useState({
    organization: '',
    investorType: 'Angel Investor',
    investmentRange: '₹50L – ₹2Cr',
    location: '',
    website: '',
    linkedin: '',
    investmentExperience: '',
  });

  // AI Investment Analysis state
  const [aiStartupId, setAiStartupId] = useState(() => startups[0]?.id || '');
  const [aiMode, setAiMode] = useState(AI_ANALYSIS_MODES[0]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLiveNote, setAiLiveNote] = useState('');
  const [aiLiveOutput, setAiLiveOutput] = useState(null);

  // Investor Registration form state
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    organization: '',
    investorType: 'Angel Investor',
    investmentExperience: '',
    investmentRange: '₹50L – ₹2Cr',
    preferredIndustries: ['AI', 'FinTech'],
    investmentStages: ['Pre-Seed', 'Seed'],
    preferredLocations: ['Karnataka', 'Maharashtra'],
    linkedin: '',
    website: '',
    bio: '',
  });
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regSubmitting, setRegSubmitting] = useState(false);

  useEffect(() => {
    if (!aiStartupId && startups[0]?.id) {
      setAiStartupId(startups[0].id);
    }
  }, [startups, aiStartupId]);

  useEffect(() => {
    if (userSession?.role !== 'investor') {
      setWorkspaceData(null);
      return;
    }
    api
      .getInvestorWorkspace()
      .then((res) => {
        setWorkspaceData(res);
        if (res?.profile) {
          setProfileDraft({
            organization: res.profile.organization || '',
            investorType: res.profile.investor_type || 'Angel Investor',
            investmentRange: res.profile.investment_range || '₹50L – ₹2Cr',
            location: res.profile.location || '',
            website: res.profile.website || '',
            linkedin: res.profile.linkedin || '',
            investmentExperience: res.profile.investment_experience || '',
          });
        }
      })
      .catch(() => {});
  }, [userSession]);

  const locations = useMemo(() => {
    const set = new Set(startups.map((s) => s.stateName).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [startups]);

  const verifiedStartups = useMemo(
    () => startups.filter((s) => s.isVerified),
    [startups]
  );

  const filteredStartups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = startups.filter((s) => {
      if (q) {
        const hay = `${s.name} ${s.industry} ${s.shortDescription} ${s.headquarters} ${s.stateName} ${s.founders || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (industryFilter !== 'All' && s.industry !== industryFilter) return false;
      if (locationFilter !== 'All' && s.stateName !== locationFilter) return false;
      if (stageFilter !== 'All') {
        const stg = (s.stage || '').toLowerCase();
        if (stageFilter === 'Series B' && !stg.includes('series b') && !stg.includes('growth')) {
          return false;
        } else if (stageFilter !== 'Series B' && stg !== stageFilter.toLowerCase()) {
          return false;
        }
      }
      if (requirementFilter !== 'All') {
        const score = parseFundingScore(s.fundingRequirements);
        if (requirementFilter === 'Under ₹2Cr' && (score <= 0 || score > 200)) return false;
        if (requirementFilter === '₹2Cr – ₹10Cr' && (score < 200 || score > 1000)) return false;
        if (requirementFilter === '₹10Cr+' && score < 1000) return false;
      }
      if (statusFilter === 'Verified' && !s.isVerified) return false;
      if (statusFilter === 'Founder Submitted' && s.isVerified) return false;
      return true;
    });

    list = [...list];
    if (sortBy === 'funding') {
      list.sort((a, b) => parseFundingScore(b.fundingRequirements) - parseFundingScore(a.fundingRequirements));
    } else if (sortBy === 'traction') {
      list.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
    } else if (sortBy === 'industry') {
      list.sort((a, b) => (a.industry || '').localeCompare(b.industry || ''));
    } else {
      list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    }
    return list;
  }, [
    startups,
    searchQuery,
    industryFilter,
    locationFilter,
    stageFilter,
    requirementFilter,
    statusFilter,
    sortBy,
  ]);

  // Only list confirmed/verified or explicit funding opportunities cleanly
  const confirmedOpportunities = useMemo(() => {
    return startups
      .filter((s) => Boolean(s.fundingRequirements) || s.isVerified)
      .slice(0, 6);
  }, [startups]);

  const featuredStartups = useMemo(
    () => [...startups].sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0)).slice(0, 3),
    [startups]
  );

  const sectorBreakdown = useMemo(() => {
    const counts = {};
    for (const s of startups) {
      counts[s.industry] = (counts[s.industry] || 0) + 1;
    }
    return STARTUP_CATEGORIES.map((cat) => ({
      category: cat,
      count: counts[cat] || 0,
    })).sort((a, b) => b.count - a.count);
  }, [startups]);

  const comparedStartups = useMemo(
    () => startups.filter((s) => compareIds.includes(s.id)),
    [startups, compareIds]
  );

  const selectedAiStartup = useMemo(
    () => startups.find((s) => s.id === aiStartupId) || startups[0] || null,
    [startups, aiStartupId]
  );

  const aiAnalysis = useMemo(() => {
    if (aiLiveOutput) return aiLiveOutput;
    return buildDeterministicAnalysis(selectedAiStartup, aiMode);
  }, [aiLiveOutput, selectedAiStartup, aiMode]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const toggleArrayValue = (field, value) => {
    setRegForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handleRunLiveAi = async () => {
    if (!selectedAiStartup) return;
    setAiLiveNote('');
    if (!userSession) {
      setAiLiveOutput(null);
      setAiLiveNote('Showing structured baseline analysis. Sign in as an Investor for live AI runs.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.runAiAssist({
        startupId: selectedAiStartup.id,
        mode: aiMode,
        prompt: `Provide ${aiMode} for ${selectedAiStartup.name}`,
      });
      if (res?.analysis) {
        setAiLiveOutput(res.analysis);
      }
    } catch (err) {
      setAiLiveOutput(null);
      setAiLiveNote(err?.message || 'Using structured analytical preview (AI model key not configured).');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveInvestorProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage('');
    try {
      await api.updateInvestorProfile(profileDraft);
      setProfileMessage('Investor profile updated.');
    } catch (err) {
      setProfileMessage(err?.message || 'Unable to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (!regForm.fullName.trim() || !regForm.email.trim() || regForm.password.length < 6) {
      setRegError('Full name, valid email, and a password (min 6 characters) are required.');
      return;
    }
    if (!regForm.organization.trim()) {
      setRegError('Organization / Fund name is required.');
      return;
    }

    setRegSubmitting(true);
    try {
      const res = await api.register({
        role: 'investor',
        fullName: regForm.fullName.trim(),
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
        password: regForm.password,
        organization: regForm.organization.trim(),
        investorType: regForm.investorType,
        investmentExperience: regForm.investmentExperience.trim(),
        investmentRange: regForm.investmentRange,
        preferredIndustries: regForm.preferredIndustries,
        investmentStages: regForm.investmentStages,
        preferredLocations: regForm.preferredLocations,
        location: regForm.preferredLocations.join(', ') || 'India',
        linkedin: regForm.linkedin.trim(),
        website: regForm.website.trim(),
        bio: regForm.bio.trim(),
      });
      setRegSuccess('Investor profile created and saved! Your session is now active.');
      if (res?.token && res?.user) {
        onAuthSuccess?.(res.token, res.user);
      }
    } catch (err) {
      setRegError(err?.message || 'Unable to submit investor registration.');
    } finally {
      setRegSubmitting(false);
    }
  };

  const scrollToEl = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  const maxSectorCount = Math.max(1, sectorBreakdown[0]?.count || 1);
  const viewedCount = Object.keys(viewCounts || {}).length;
  const registeredInvestorCount = opportunities?.investors?.length || 0;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.28 }}
<<<<<<< Updated upstream
      className="bg-[#FFFFFF] text-[#171717]"
=======
      className="bg-[var(--bg)] text-[var(--text)]"
>>>>>>> Stashed changes
    >
      {/* 2. Hero Section */}
      <section className="relative overflow-hidden border-b border-[#EAEAEA] bg-[#FFFFFF] py-16 sm:py-22">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E87048]/30 bg-[#FFF5F0] px-3 py-1 text-xs font-semibold tracking-[0.08em] text-[#E87048] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Investor-Only Discovery Portal
            </span>
            <h1 className="mt-4 font-serif text-[34px] leading-[1.12] text-[#000000] sm:text-[42px]">
              Discover India&apos;s Next Generation of Startups.
            </h1>
            <p className="mt-4 max-w-xl text-[16px] leading-[1.68] text-[#737373]">
              Explore promising startups, evaluate business performance, discover investment
              opportunities, and connect with ambitious entrepreneurs.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToEl('investor-search')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E87048] px-5 py-2.5 text-[14.5px] font-semibold text-white shadow-sm transition-all hover:bg-[#D85C34]"
              >
                <span>Explore Startups</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToEl('investor-opportunities')}
                className="studylf-btn-secondary inline-flex items-center gap-2 rounded-lg px-4.5 py-2.5 text-[14.5px] font-semibold"
              >
                Investment Opportunities
              </button>
              <button
                type="button"
                onClick={() => scrollToEl('investor-dashboard')}
                className="rounded-lg border border-[#EAEAEA] bg-white px-4.5 py-2.5 text-[14.5px] font-medium text-[#16140F] transition-colors hover:border-[#E87048] hover:text-[#281058]"
              >
                Investor Dashboard
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-[0_18px_48px_-22px_rgba(40,16,88,0.18)] sm:p-6">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3.5">
                <div>
                  <p className="text-xs font-semibold tracking-[0.1em] text-[#737373] uppercase">
                    Ecosystem Deal Pulse
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#16140F]">
                    {startups.length} Startups Across {locations.length - 1} States
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F1FA] px-2.5 py-1 text-[11px] font-semibold text-[#281058]">
                  <TrendingUp className="h-3.5 w-3.5 text-[#E87048]" />
                  Investor Portal
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {sectorBreakdown.slice(0, 4).map((item, idx) => {
                  const pct = Math.max(12, Math.round((item.count / maxSectorCount) * 100));
                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#16140F]">{item.category}</span>
                        <span className="tabular-nums text-[#737373]">{item.count} startups</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F5F5F0]">
                        <motion.div
                          initial={shouldReduceMotion ? { width: `${pct}%` } : { width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.08 }}
                          className="h-full rounded-full bg-gradient-to-r from-[#281058] via-[#D83290] to-[#E87048]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Startup Ecosystem Overview */}
      <section className="border-b border-[#EAEAEA] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Startups Listed', value: startups.length, icon: Compass },
              { label: 'Verified Startups', value: verifiedStartups.length, icon: ShieldCheck },
              { label: 'Active Opportunities', value: confirmedOpportunities.length, icon: TrendingUp },
              { label: 'Industries Covered', value: STARTUP_CATEGORIES.length, icon: Filter },
              { label: 'Funding Opportunities', value: confirmedOpportunities.length, icon: Layers },
              { label: 'Registered Investors', value: registeredInvestorCount, icon: Users },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-4">
                  <Icon className="h-4 w-4 text-[#E87048]" />
                  <div className="mt-2 font-serif text-2xl text-[#16140F]">
                    <AnimatedCounter value={stat.value} />
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#737373]">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Startup Search and Filters */}
      <section id="investor-search" className="border-b border-[#EAEAEA] bg-[#FFFFFF] pt-14 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
                  Startup Search & Screening
                </span>
                <h2 className="mt-2 font-serif text-[28px] leading-tight text-[#000000] sm:text-[34px]">
                  Screen Indian Ventures by Thesis
                </h2>
              </div>
              <p className="text-sm text-[#737373]">
                <span className="font-semibold text-[#16140F]">{filteredStartups.length}</span> startups
                match
              </p>
            </div>
          </SectionReveal>

          <div className="mt-6 rounded-2xl border border-[#EAEAEA] bg-white p-4 shadow-2xs sm:p-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-4">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search startups, founders, sectors..."
                  aria-label="Search startups"
                  className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] pr-3 pl-10 text-sm"
                />
              </div>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                aria-label="Filter by industry"
                className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm md:col-span-2"
              >
                <option value="All">All Industries</option>
                {STARTUP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                aria-label="Filter by location"
                className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm md:col-span-2"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>
                ))}
              </select>
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                aria-label="Filter by funding stage"
                className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm md:col-span-2"
              >
                <option value="All">All Stages</option>
                {STAGE_OPTIONS.map((stg) => (
                  <option key={stg} value={stg}>{stg}</option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort startups"
                className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm font-medium md:col-span-2"
              >
                <option value="recent">Sort: Recently Added</option>
                <option value="funding">Sort: Highest Funding</option>
                <option value="traction">Sort: Most Traction</option>
                <option value="industry">Sort: Industry</option>
              </select>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EAEAEA] pt-3">
              <select
                value={requirementFilter}
                onChange={(e) => setRequirementFilter(e.target.value)}
                aria-label="Filter by investment requirement"
                className="h-9 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs font-medium"
              >
                <option value="All">Any Requirement</option>
                <option value="Under ₹2Cr">Under ₹2Cr</option>
                <option value="₹2Cr – ₹10Cr">₹2Cr – ₹10Cr</option>
                <option value="₹10Cr+">₹10Cr+</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by verification status"
                className="h-9 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs font-medium"
              >
                <option value="All">All Verification Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Founder Submitted">Founder Submitted</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Startups */}
      <section className="border-b border-[#EAEAEA] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[26px] text-[#000000]">Featured Startups</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {featuredStartups.map((st) => {
              const badge = getVerificationBadge(st);
              return (
                <div
                  key={st.id}
                  className="flex items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <StartupLogo startup={st} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#16140F]">{st.name}</p>
                      <p className="truncate text-xs text-[#737373]">
                        {st.industry} · {badge.label}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/startups/${st.id}`}
                    className="shrink-0 text-xs font-semibold text-[#E87048] hover:underline"
                  >
                    View Profile
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Explore All Startups */}
      <section id="investor-discovery" className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] text-[#000000]">Explore All Startups</h2>

          <div className="mt-6">
            {loadingStartups ? (
              <CardSkeleton count={6} />
            ) : filteredStartups.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8D8D2] bg-white p-10 text-center">
                <p className="font-semibold text-[#16140F]">No startups match these filters</p>
                <p className="mt-1 text-sm text-[#737373]">Try adjusting your search criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredStartups.slice(0, 12).map((st) => {
                  const isSaved = savedIds.includes(st.id);
                  const isCompared = compareIds.includes(st.id);
                  const badge = getVerificationBadge(st);
                  return (
                    <motion.article
                      key={st.id}
                      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                      className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <StartupLogo startup={st} size="md" />
                            <div className="min-w-0">
                              <h3 className="truncate text-[16px] font-semibold text-[#16140F]">
                                {st.name}
                              </h3>
                              <p className="text-xs font-medium text-[#E87048]">{st.industry}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleSave(st.id)}
                            aria-label={isSaved ? `Remove ${st.name} from shortlist` : `Shortlist ${st.name}`}
                            className={`rounded-lg border p-1.5 ${
                              isSaved
                                ? 'border-[#E87048] bg-[#FFF5F0] text-[#E87048]'
                                : 'border-[#EAEAEA] text-[#737373]'
                            }`}
                          >
                            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${badge.tone}`}>
                            {badge.label}
                          </span>
                          {st.dpiitRecognized && (
                            <span className="rounded-full bg-[#F5F1FA] px-2 py-0.5 text-[10.5px] font-semibold text-[#281058]">
                              DPIIT
                            </span>
                          )}
                        </div>

                        <p className="mt-2.5 line-clamp-2 text-[13px] text-[#737373]">
                          {st.shortDescription || st.description}
                        </p>

                        <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#EAEAEA] pt-3 text-[11.5px]">
                          <div>
                            <dt className="text-[#737373]">Location & Year</dt>
                            <dd className="truncate font-medium text-[#16140F]">
                              {st.headquarters}, {st.stateName} ({st.foundingYear || 'N/A'})
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#737373]">Entity & Model</dt>
                            <dd className="truncate font-medium text-[#16140F]">
                              {st.legalEntityType || 'Startup'} · {st.businessModel || 'B2B'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#737373]">Traction & Revenue</dt>
                            <dd className="truncate font-medium text-[#16140F]">
                              {st.traction || st.revenueRange || `Score ${st.popularityScore || 60}/100`}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#737373]">Stage & Target</dt>
                            <dd className="truncate font-medium text-[#281058]">
                              {st.stage || 'Seed'} · {st.fundingRequirements || 'On Request'}
                            </dd>
                          </div>
                        </dl>

                        <p className="mt-2 truncate text-[11.5px] text-[#737373]">
                          Team: <span className="font-medium text-[#16140F]">{st.founders || 'Founding Team'}</span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2 border-t border-[#EAEAEA] pt-3.5">
                        <Link
                          to={`/startups/${st.id}`}
                          className="flex-1 rounded-lg bg-[#281058] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#3A197A]"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleCompare(st.id)}
                          aria-pressed={isCompared}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium ${
                            isCompared
                              ? 'border-[#E87048] bg-[#FFF5F0] text-[#E87048]'
                              : 'border-[#EAEAEA] text-[#16140F]'
                          }`}
                        >
                          <GitCompare className="h-3.5 w-3.5" />
                          <span>{isCompared ? 'Added' : 'Compare'}</span>
                        </button>
                        {st.website && (
                          <a
                            href={st.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit ${st.name} website`}
                            className="rounded-lg border border-[#EAEAEA] p-2 text-[#737373] hover:text-[#16140F]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. Investment Opportunities */}
      <section id="investor-opportunities" className="border-b border-[#EAEAEA] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
            Confirmed Capital Raises
          </span>
          <h2 className="mt-2 font-serif text-[28px] text-[#000000] sm:text-[34px]">
            Investment Opportunities
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {confirmedOpportunities.map((st) => (
              <div
                key={st.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#FAFAF8] p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <StartupLogo startup={st} size="sm" />
                      <div>
                        <h3 className="text-sm font-semibold text-[#16140F]">{st.name}</h3>
                        <p className="text-xs text-[#737373]">{st.industry}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#F5F1FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#281058]">
                      {st.stage || 'Seed'}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-[#EAEAEA] bg-white p-3 text-xs">
                    <div>
                      <dt className="text-[#737373]">Funding Target</dt>
                      <dd className="font-semibold text-[#16140F]">
                        {st.fundingRequirements || 'On Founder Request'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#737373]">Raised / Prior</dt>
                      <dd className="font-semibold text-[#16140F]">
                        {st.previousFunding || 'Bootstrapped'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#737373]">Equity / Valuation</dt>
                      <dd className="font-semibold text-[#16140F]">In Deal Room</dd>
                    </div>
                    <div>
                      <dt className="text-[#737373]">Use of Funds</dt>
                      <dd className="truncate font-semibold text-[#16140F]">Product & GTM</dd>
                    </div>
                  </dl>
                  <p className="mt-3 line-clamp-2 text-xs text-[#737373]">
                    {st.traction || st.shortDescription}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      userSession?.role === 'investor' ? onOpenWorkspace?.() : onOpenAuth?.('investor')
                    }
                    className="flex-1 rounded-lg bg-[#E87048] px-3 py-2 text-xs font-semibold text-white hover:bg-[#D85C34]"
                  >
                    Connect & Request Terms
                  </button>
                  <Link
                    to={`/startups/${st.id}`}
                    className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-semibold text-[#16140F]"
                  >
                    Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Industry Explorer */}
      <section className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] text-[#000000]">Industry Explorer</h2>
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {sectorBreakdown.map((item) => (
              <button
                key={item.category}
                type="button"
                onClick={() => {
                  setIndustryFilter(item.category);
                  scrollToEl('investor-search');
                }}
                className="flex items-center justify-between rounded-xl border border-[#EAEAEA] bg-white p-4 text-left hover:border-[#E87048]"
              >
                <div>
                  <p className="text-sm font-semibold text-[#16140F]">{item.category}</p>
                  <p className="mt-0.5 text-xs text-[#737373]">{item.count} startups</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#E87048]" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 9. AI Investment Analysis */}
      <section id="investor-ai" className="border-b border-[#EAEAEA] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
                <Bot className="h-4 w-4" /> AI Investment Analysis
              </span>
              <h2 className="mt-2 font-serif text-[28px] text-[#000000] sm:text-[34px]">
                Due Diligence & Risk Research Assistant
              </h2>
            </div>
            <span className="rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1 text-[11px] font-medium text-[#737373]">
              Informational AI analysis — not verified investment advice
            </span>
          </div>

          <div className="mt-6 rounded-2xl border border-[#EAEAEA] bg-[#FAFAF8] p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={aiStartupId}
                onChange={(e) => {
                  setAiStartupId(e.target.value);
                  setAiLiveOutput(null);
                }}
                aria-label="Select startup for AI analysis"
                className="h-10 rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm font-medium"
              >
                {startups.slice(0, 20).map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.industry})</option>
                ))}
              </select>

              <select
                value={aiMode}
                onChange={(e) => {
                  setAiMode(e.target.value);
                  setAiLiveOutput(null);
                }}
                aria-label="Select AI analysis mode"
                className="h-10 rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm"
              >
                {AI_ANALYSIS_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleRunLiveAi}
                disabled={aiLoading}
                className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A197A] disabled:opacity-60"
              >
                {aiLoading ? 'Analyzing...' : 'Run AI Diligence'}
              </button>
            </div>

            {aiLiveNote && (
              <p className="mt-3 text-xs font-medium text-[#E87048]">{aiLiveNote}</p>
            )}

            {aiAnalysis && (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  ['Strengths', aiAnalysis.strengths],
                  ['Weaknesses', aiAnalysis.weaknesses],
                  ['Growth Indicators', aiAnalysis.growthIndicators],
                  ['Potential Risks', aiAnalysis.potentialRisks],
                  ['Financial Observations', aiAnalysis.financialObservations],
                  ['Missing Information', aiAnalysis.missingInformation],
                ].map(([heading, items]) => (
                  <div key={heading} className="rounded-xl border border-[#EAEAEA] bg-white p-4">
                    <h3 className="text-xs font-semibold text-[#281058] uppercase">{heading}</h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#737373]">
                      {(items || []).map((line, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E87048]" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                <div className="rounded-xl border border-[#EAEAEA] bg-white p-4 md:col-span-2 lg:col-span-3">
                  <h3 className="text-xs font-semibold text-[#E87048] uppercase">
                    Suggested Founder Due Diligence Questions
                  </h3>
                  <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-[#16140F]">
                    {(aiAnalysis.suggestedQuestions || []).map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. Startup Comparison & Exclusive Investor Dashboard */}
      <section id="investor-dashboard" className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
                Comparison & Investor Dashboard
              </span>
              <h2 className="mt-2 font-serif text-[28px] text-[#000000] sm:text-[34px]">
                Compare Up to 4 Startups & Manage Pipeline
              </h2>
            </div>
            {userSession?.role === 'investor' ? (
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="studylf-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Open Full Deal-Room Workspace
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth?.('signin')}
                className="studylf-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Investor Sign In
              </button>
            )}
          </div>

          {/* Startup Comparison (up to 4) */}
          <div className="mt-6 rounded-2xl border border-[#EAEAEA] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-semibold">
                <GitCompare className="h-4 w-4 text-[#E87048]" />
                Startup Comparison Matrix ({comparedStartups.length}/4)
              </h3>
              {comparedStartups.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-xs font-medium text-[#737373] hover:text-[#16140F]"
                >
                  Clear all
                </button>
              )}
            </div>

            {comparedStartups.length === 0 ? (
              <p className="mt-3 text-sm text-[#737373]">
                Select &ldquo;Compare&rdquo; on up to 4 startup cards above to compare industry,
                stage, revenue, growth, customers, team size, business model, funding, valuation,
                and equity offered.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EAEAEA] text-[#737373]">
                      <th className="py-2 pr-4 font-semibold">Dimension</th>
                      {comparedStartups.map((st) => (
                        <th key={st.id} className="px-3 py-2 font-semibold text-[#16140F]">
                          <div className="flex items-center justify-between gap-2">
                            <span>{st.name}</span>
                            <button
                              type="button"
                              onClick={() => toggleCompare(st.id)}
                              aria-label={`Remove ${st.name}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {[
                      ['Industry', (s) => s.industry],
                      ['Funding Stage', (s) => s.stage || 'Seed'],
                      ['Revenue', (s) => s.revenueRange || 'Not Disclosed'],
                      ['Growth / Traction', (s) => s.traction || `Score ${s.popularityScore || 60}/100`],
                      ['Customer Base', (s) => s.targetCustomers || s.b2bB2c || 'B2B'],
                      ['Team Size', (s) => s.customerMetrics || 'Core Team'],
                      ['Business Model', (s) => s.businessModel || 'SaaS / Tech'],
                      ['Funding Req.', (s) => s.fundingRequirements || 'On Request'],
                      ['Valuation / Equity', () => 'In Deal Room'],
                    ].map(([label, getter]) => (
                      <tr key={label}>
                        <td className="py-2.5 pr-4 font-medium text-[#737373]">{label}</td>
                        {comparedStartups.map((st) => (
                          <td key={st.id} className="px-3 py-2.5 text-[#16140F]">{getter(st)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Investor Dashboard Stats & Profile Management */}
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ['Startups Viewed', viewedCount],
              ['Shortlisted', savedIds.length],
              ['Active Opportunities', confirmedOpportunities.length],
              ['Meeting Requests', workspaceData?.meetings?.length || 0],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border border-[#EAEAEA] bg-white p-4">
                <p className="font-serif text-2xl text-[#16140F]">{val}</p>
                <p className="text-xs text-[#737373]">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">Shortlist, Activities & Notifications</h3>
                <Bell className="h-4 w-4 text-[#E87048]" />
              </div>
              <div className="mt-3 space-y-2">
                {startups
                  .filter((s) => savedIds.includes(s.id))
                  .slice(0, 4)
                  .map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs"
                    >
                      <span className="font-semibold">{st.name} · {st.stage}</span>
                      <div className="flex items-center gap-3">
                        <Link to={`/startups/${st.id}`} className="font-semibold text-[#281058]">
                          Inspect
                        </Link>
                        <button
                          type="button"
                          onClick={() => onToggleSave(st.id)}
                          className="text-[#737373] hover:text-[#C82838]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
              {workspaceData?.recentActivity?.length > 0 && (
                <ul className="mt-4 space-y-1.5 border-t border-[#EAEAEA] pt-3 text-xs text-[#737373]">
                  {workspaceData.recentActivity.slice(0, 3).map((act) => (
                    <li key={act.id} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#E87048]" />
                      <span>{act.summary || act.action_type}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form
              onSubmit={handleSaveInvestorProfile}
              className="rounded-2xl border border-[#EAEAEA] bg-white p-5 lg:col-span-6"
            >
              <h3 className="text-base font-semibold">Manage Investor Profile</h3>
              {userSession?.role !== 'investor' ? (
                <p className="mt-2 text-xs text-[#737373]">
                  Sign in as an Investor or submit the Investor Registration form below to manage
                  your live profile, meeting requests, and connections.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={profileDraft.organization}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, organization: e.target.value }))}
                    placeholder="Organization / Fund"
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs"
                  />
                  <select
                    value={profileDraft.investorType}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, investorType: e.target.value }))}
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs"
                  >
                    {PORTAL_INVESTOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={profileDraft.investmentRange}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, investmentRange: e.target.value }))}
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs"
                  >
                    {INVESTMENT_RANGES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profileDraft.location}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, location: e.target.value }))}
                    placeholder="Preferred Location"
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs"
                  />
                  <div className="flex items-center justify-between sm:col-span-2">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white"
                    >
                      {profileSaving ? 'Saving...' : 'Save Investor Profile'}
                    </button>
                    {profileMessage && <span className="text-xs text-[#138808]">{profileMessage}</span>}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* 11. Investor Benefits */}
      <section className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] text-[#000000]">Investor Benefits</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {INVESTOR_BENEFITS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
                <div className="h-1.5 w-8 rounded-full bg-[#E87048]" />
                <h3 className="mt-3 text-[15px] font-semibold text-[#16140F]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#737373]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Investor Registration */}
      <section id="investor-registration" className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm sm:p-8">
            <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
              Investor Registration
            </span>
            <h2 className="mt-2 font-serif text-[28px] text-[#000000]">
              Create Investor Profile
            </h2>
            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={regForm.fullName}
                  onChange={(e) => setRegForm((p) => ({ ...p, fullName: e.target.value }))}
                  placeholder="Full Name *"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <input
                  type="email"
                  required
                  value={regForm.email}
                  onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Work Email *"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <input
                  type="tel"
                  value={regForm.phone}
                  onChange={(e) => setRegForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone Number"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regForm.password}
                  onChange={(e) => setRegForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Password (min 6 chars) *"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  value={regForm.organization}
                  onChange={(e) => setRegForm((p) => ({ ...p, organization: e.target.value }))}
                  placeholder="Organization / Fund *"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <select
                  value={regForm.investorType}
                  onChange={(e) => setRegForm((p) => ({ ...p, investorType: e.target.value }))}
                  aria-label="Investor category"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                >
                  {PORTAL_INVESTOR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={regForm.investmentExperience}
                  onChange={(e) => setRegForm((p) => ({ ...p, investmentExperience: e.target.value }))}
                  placeholder="Investment Experience (e.g. 10 deals)"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <select
                  value={regForm.investmentRange}
                  onChange={(e) => setRegForm((p) => ({ ...p, investmentRange: e.target.value }))}
                  aria-label="Investment range"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                >
                  {INVESTMENT_RANGES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <input
                  type="url"
                  value={regForm.linkedin}
                  onChange={(e) => setRegForm((p) => ({ ...p, linkedin: e.target.value }))}
                  placeholder="LinkedIn Profile URL"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
                <input
                  type="url"
                  value={regForm.website}
                  onChange={(e) => setRegForm((p) => ({ ...p, website: e.target.value }))}
                  placeholder="Website URL"
                  className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                />
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold">Preferred Industries</p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTUP_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleArrayValue('preferredIndustries', c)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        regForm.preferredIndustries.includes(c)
                          ? 'border-[#E87048] bg-[#FFF5F0] text-[#E87048]'
                          : 'border-[#EAEAEA] bg-[#FAFAF8] text-[#737373]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold">Preferred Funding Stages</p>
                <div className="flex flex-wrap gap-1.5">
                  {STAGE_OPTIONS.slice(0, 4).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleArrayValue('investmentStages', s)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        regForm.investmentStages.includes(s)
                          ? 'border-[#281058] bg-[#F5F1FA] text-[#281058]'
                          : 'border-[#EAEAEA] bg-[#FAFAF8] text-[#737373]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold">Preferred Locations</p>
                <div className="flex flex-wrap gap-1.5">
                  {INDIAN_STATES.slice(0, 7).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => toggleArrayValue('preferredLocations', st.name)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        regForm.preferredLocations.includes(st.name)
                          ? 'border-[#E87048] bg-[#FFF5F0] text-[#E87048]'
                          : 'border-[#EAEAEA] bg-[#FAFAF8] text-[#737373]'
                      }`}
                    >
                      {st.name}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={regForm.bio}
                onChange={(e) => setRegForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Professional Biography & Investment Thesis"
                className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-sm"
              />

              {regError && (
                <div className="rounded-lg border border-[#E84050]/30 bg-[#FFF2F3] px-3 py-2 text-xs font-medium text-[#C82838]">
                  {regError}
                </div>
              )}
              {regSuccess && (
                <div className="rounded-lg border border-[#138808]/30 bg-[#F2FBF2] px-3 py-2 text-xs font-medium text-[#138808]">
                  {regSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full rounded-lg bg-[#E87048] px-5 py-3 text-sm font-semibold text-white hover:bg-[#D85C34] disabled:opacity-60"
              >
                {regSubmitting ? 'Creating Investor Profile...' : 'Register Investor Profile'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 13. Investment Risk Disclaimer */}
      <section className="bg-[#FFFFFF] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-4 text-xs leading-relaxed text-[#737373]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E87048]" />
            <p>
              <strong className="text-[#16140F]">Investment Risk Disclaimer:</strong> Early-stage
              startup investing carries high capital risk and illiquidity. STUDYLF provides startup
              discovery tools and informational AI analysis only and does not offer SEBI-registered
              investment, legal, or tax advice. Perform independent legal and financial due diligence
              before committing capital.
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
