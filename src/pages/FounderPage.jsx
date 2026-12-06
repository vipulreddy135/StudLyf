import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileUp,
  ImagePlus,
  Landmark,
  Lightbulb,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { STARTUP_CATEGORIES } from '../data/ecosystemData';
import {
  INDIAN_GRANT_SCHEMES,
  INDIAN_STATES,
  INVESTMENT_RANGES,
  INVESTOR_TYPES,
  SAMPLE_INVESTORS,
  SAMPLE_MENTORS_EXPERTS,
  STAGE_OPTIONS,
  STARTUP_RESOURCES,
} from '../data/pagesData';
import { api } from '../services/api';
import { AnimatedCounter, SectionReveal } from '../components/PageWidgets';

const MENTOR_TABS = [
  'All',
  'Startup mentors',
  'Business advisors',
  'Technical experts',
  'Marketing experts',
  'Legal and financial consultants',
];

export function FounderPage({
  opportunities,
  userSession,
  onAuthSuccess,
  onOpenAuth,
  onOpenWorkspace,
  onStartupCreated,
}) {
  const shouldReduceMotion = useReducedMotion();

  // Discover Investors filters
  const [invSearch, setInvSearch] = useState('');
  const [invTypeFilter, setInvTypeFilter] = useState('All');
  const [invIndustryFilter, setInvIndustryFilter] = useState('All');
  const [invRangeFilter, setInvRangeFilter] = useState('All');
  const [invStageFilter, setInvStageFilter] = useState('All');
  const [invLocationFilter, setInvLocationFilter] = useState('All');

  // Mentors & Experts category filter
  const [mentorTab, setMentorTab] = useState('All');
  const [feedbackNotice, setFeedbackNotice] = useState('');

  // Founder Workspace Dashboard data (when signed in as founder)
  const [founderDash, setFounderDash] = useState(null);

  // Startup Registration Form state
  const [form, setForm] = useState({
    startupName: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    website: '',
    industry: 'AI',
    headquarters: '',
    stateId: 'ka',
    foundingYear: String(new Date().getFullYear()),
    startupDescription: '',
    problemStatement: '',
    solutionUvp: '',
    businessModel: '',
    fundingStage: 'Pre-Seed',
    fundingRequirements: '',
    traction: '',
    teamSize: '',
  });
  const [pitchDeckDocId, setPitchDeckDocId] = useState('');
  const [pitchDeckName, setPitchDeckName] = useState('');
  const [logoDocId, setLogoDocId] = useState('');
  const [logoName, setLogoName] = useState('');
  const [uploadingField, setUploadingField] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regSubmitting, setRegSubmitting] = useState(false);

  useEffect(() => {
    if (userSession?.role !== 'founder') {
      setFounderDash(null);
      return;
    }
    api
      .getFounderWorkspace()
      .then((res) => setFounderDash(res))
      .catch(() => {});
  }, [userSession]);

  // Combine DB investors with clearly marked sample investors (deduped by org/name)
  const allInvestors = useMemo(() => {
    const live = (opportunities?.investors || []).map((inv) => ({
      ...inv,
      isSample: false,
      previousInvestments: inv.portfolioInfo || inv.investmentPreferences || 'Active ecosystem investor',
      linkedin: inv.linkedin || '',
    }));
    const seen = new Set(live.map((i) => `${i.name}|${i.organization}`.toLowerCase()));
    const extras = SAMPLE_INVESTORS.filter(
      (s) => !seen.has(`${s.name}|${s.organization}`.toLowerCase())
    );
    return [...live, ...extras];
  }, [opportunities]);

  const investorLocations = useMemo(() => {
    const set = new Set(allInvestors.map((i) => i.location).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [allInvestors]);

  const filteredInvestors = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return allInvestors.filter((inv) => {
      if (q) {
        const hay = `${inv.name} ${inv.organization} ${inv.location} ${(inv.preferredIndustries || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (invTypeFilter !== 'All' && !(inv.investorType || '').toLowerCase().includes(invTypeFilter.toLowerCase().replace(' investor', ''))) {
        return false;
      }
      if (
        invIndustryFilter !== 'All' &&
        !(inv.preferredIndustries || []).includes(invIndustryFilter)
      ) {
        return false;
      }
      if (invRangeFilter !== 'All' && inv.investmentRange !== invRangeFilter) return false;
      if (invStageFilter !== 'All' && !(inv.investmentStages || []).includes(invStageFilter)) {
        return false;
      }
      if (invLocationFilter !== 'All' && inv.location !== invLocationFilter) return false;
      return true;
    });
  }, [
    allInvestors,
    invSearch,
    invTypeFilter,
    invIndustryFilter,
    invRangeFilter,
    invStageFilter,
    invLocationFilter,
  ]);

  // Combine DB grants & verified public Indian schemes cleanly
  const allGrants = useMemo(() => {
    const rawGrants = Array.isArray(opportunities?.grants) ? opportunities.grants : [];
    const liveGrants = rawGrants.map((g) => ({
      id: g.id || `grant-${Math.random().toString(36).slice(2)}`,
      name: g.title || g.name || 'Startup Grant Program',
      organization: g.provider || g.organization || 'Public Program',
      eligibility: g.eligibility || 'Refer to official scheme guidelines.',
      fundingSupport:
        g.funding_amount || g.support_summary || g.description || 'Check official guidelines.',
      applicationProcess:
        g.required_documents || 'Submit online application on official portal.',
      officialWebsite:
        g.website || g.source_url || g.application_link || 'https://www.startupindia.gov.in/',
      deadline: g.deadline || null,
      deadlineNote: g.deadline ? '' : 'Verify active cohort dates on official portal.',
      isSample: false,
      isVerified: Boolean(g.verification_status),
    }));
    const seen = new Set(liveGrants.map((g) => String(g.name || '').toLowerCase()));
    const rest = INDIAN_GRANT_SCHEMES.filter(
      (s) => !seen.has(String(s.name || '').toLowerCase())
    );
    return [...liveGrants, ...rest];
  }, [opportunities]);

  // Combine DB mentors/experts with clearly marked sample profiles
  const allMentorsExperts = useMemo(() => {
    const rawMentors = Array.isArray(opportunities?.mentors) ? opportunities.mentors : [];
    const rawExperts = Array.isArray(opportunities?.experts) ? opportunities.experts : [];
    const liveMentors = rawMentors.map((m) => ({
      id: m.id,
      name: m.name || 'Ecosystem Mentor',
      category: 'Startup mentors',
      roleTitle: m.organization || 'Ecosystem Mentor',
      expertise: m.expertise || m.industry || 'Startup Guidance',
      experience: m.experience_years || 'Experienced Operator',
      organization: m.organization || 'STUDYLF Network',
      isSample: false,
    }));
    const liveExperts = rawExperts.map((ex) => ({
      id: ex.id,
      name: ex.name || 'Ecosystem Expert',
      category: ex.category || 'Business advisors',
      roleTitle: ex.organization || 'Domain Specialist',
      expertise: ex.expertise || ex.industry || 'Advisory',
      experience: ex.experience_years || 'Specialist',
      organization: ex.organization || 'STUDYLF Network',
      isSample: false,
    }));
    const merged = [...liveMentors, ...liveExperts];
    const seen = new Set(merged.map((m) => String(m.name || '').toLowerCase()));
    const extras = SAMPLE_MENTORS_EXPERTS.filter(
      (s) => !seen.has(String(s.name || '').toLowerCase())
    );
    return [...merged, ...extras];
  }, [opportunities]);

  const filteredMentors = useMemo(() => {
    if (mentorTab === 'All') return allMentorsExperts;
    return allMentorsExperts.filter((m) =>
      (m.category || '').toLowerCase().includes(mentorTab.toLowerCase().split(' ')[0])
    );
  }, [allMentorsExperts, mentorTab]);

  const scrollToEl = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  const handleFileUpload = async (file, kind) => {
    if (!file) return;
    setUploadingField(kind);
    setRegError('');
    try {
      const res = await api.uploadDocument(file, kind === 'pitchDeck' ? 'pitch_deck' : 'logo');
      if (res?.document?.id) {
        if (kind === 'pitchDeck') {
          setPitchDeckDocId(res.document.id);
          setPitchDeckName(file.name);
        } else {
          setLogoDocId(res.document.id);
          setLogoName(file.name);
        }
      }
    } catch (err) {
      setRegError(err?.message || `Unable to upload ${kind}.`);
    } finally {
      setUploadingField('');
    }
  };

  const handleConnectAction = (label) => {
    if (userSession?.role === 'founder') {
      onOpenWorkspace?.();
    } else {
      setFeedbackNotice(`Sign in or register as a Founder below to connect with ${label}.`);
      onOpenAuth?.('founder');
    }
  };

  const handleRegisterStartup = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (
      !form.startupName.trim() ||
      !form.fullName.trim() ||
      !form.email.trim() ||
      form.password.length < 6 ||
      !form.headquarters.trim() ||
      !form.startupDescription.trim()
    ) {
      setRegError(
        'Startup name, founder name, email, password (min 6 chars), location, and description are required.'
      );
      return;
    }

    const selectedState = INDIAN_STATES.find((s) => s.id === form.stateId) || INDIAN_STATES[0];
    setRegSubmitting(true);
    try {
      const res = await api.register({
        role: 'founder',
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        startupName: form.startupName.trim(),
        website: form.website.trim(),
        industry: form.industry,
        stateId: selectedState.id,
        stateName: selectedState.name,
        headquarters: form.headquarters.trim(),
        foundingYear: form.foundingYear,
        startupDescription: form.startupDescription.trim(),
        problemStatement: form.problemStatement.trim(),
        solutionUvp: form.solutionUvp.trim(),
        businessModel: form.businessModel.trim(),
        fundingStage: form.fundingStage,
        fundingRequirements: form.fundingRequirements.trim(),
        traction: form.traction.trim(),
        teamSize: form.teamSize.trim(),
        pitchDeckDocId: pitchDeckDocId || null,
        logoDocId: logoDocId || null,
      });
      setRegSuccess('Startup profile registered and saved! Your Founder workspace is ready.');
      onStartupCreated?.();
      if (res?.token && res?.user) {
        onAuthSuccess?.(res.token, res.user);
      }
    } catch (err) {
      setRegError(err?.message || 'Unable to register startup profile.');
    } finally {
      setRegSubmitting(false);
    }
  };

  // Profile completion calculation
  const completionPct = useMemo(() => {
    if (founderDash?.startup) {
      const s = founderDash.startup;
      const checks = [
        s.name,
        s.description,
        s.industry,
        s.headquarters,
        s.funding_stage,
        s.funding_requirements,
        s.problem_statement,
        s.business_model,
      ];
      return Math.round((checks.filter(Boolean).length / checks.length) * 100);
    }
    const draftChecks = [
      form.startupName,
      form.fullName,
      form.email,
      form.headquarters,
      form.startupDescription,
      form.problemStatement,
      form.solutionUvp,
      form.fundingRequirements,
    ];
    return Math.max(15, Math.round((draftChecks.filter(Boolean).length / draftChecks.length) * 100));
  }, [founderDash, form]);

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
              <Rocket className="h-3.5 w-3.5" />
              STUDYLF For Founders
            </span>
            <h1 className="mt-4 font-serif text-[34px] leading-[1.12] text-[#000000] sm:text-[44px]">
              Turn Your Startup Vision Into Reality.
            </h1>
            <p className="mt-4 max-w-xl text-[16px] leading-[1.68] text-[#737373]">
              Build connections, discover funding opportunities, find expert mentors, and get the
              resources you need to grow your startup.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToEl('founder-investors')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E87048] px-5 py-2.5 text-[14.5px] font-semibold text-white shadow-sm transition-all hover:bg-[#D85C34] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#281058]"
              >
                <span>Discover Investors</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToEl('founder-grants')}
                className="studylf-btn-secondary inline-flex items-center gap-2 rounded-lg px-4.5 py-2.5 text-[14.5px] font-semibold"
              >
                Explore Grants
              </button>
              <button
                type="button"
                onClick={() => scrollToEl('founder-registration')}
                className="rounded-lg border border-[#EAEAEA] bg-white px-4.5 py-2.5 text-[14.5px] font-medium text-[#16140F] transition-colors hover:border-[#E87048] hover:text-[#281058]"
              >
                Create Startup Profile
              </button>
            </div>
          </div>

          {/* Animated Founder Dashboard Illustration */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-[0_18px_48px_-22px_rgba(40,16,88,0.18)] sm:p-6">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3.5">
                <div>
                  <p className="text-xs font-semibold tracking-[0.1em] text-[#737373] uppercase">
                    Founder Readiness Hub
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#16140F]">
                    Fundraising, Grants & Mentorship Progress
                  </p>
                </div>
                <span className="rounded-full bg-[#FFF5F0] px-2.5 py-1 text-[11px] font-semibold text-[#E87048]">
                  {completionPct}% Ready
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#16140F]">Startup Profile Completion</span>
                  <span className="font-semibold text-[#281058]">{completionPct}%</span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F5F5F0]">
                  <motion.div
                    initial={shouldReduceMotion ? { width: `${completionPct}%` } : { width: 0 }}
                    animate={{ width: `${completionPct}%` }}
                    transition={{ duration: 0.65 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#281058] via-[#D83290] to-[#E87048]"
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { label: 'Active Investors', value: allInvestors.length },
                  { label: 'Grant Programs', value: allGrants.length },
                  { label: 'Mentors & Experts', value: allMentorsExperts.length },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-center"
                  >
                    <div className="font-serif text-xl text-[#16140F]">
                      <AnimatedCounter value={tile.value} />
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#737373]">{tile.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Founder Overview Statistics */}
      <section className="border-b border-[#EAEAEA] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Funding Opportunities', value: allInvestors.length + allGrants.length, icon: Sparkles },
              { label: 'Investor Connections', value: allInvestors.length, icon: Building2 },
              { label: 'Government Grants', value: allGrants.length, icon: Landmark },
              { label: 'Startup Accelerators', value: 6, icon: Rocket },
              { label: 'Mentorship Programs', value: allMentorsExperts.length, icon: Users },
              { label: 'Growth Resources', value: STARTUP_RESOURCES.length, icon: BookOpen },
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

      {/* 4. Discover Investors */}
      <section id="founder-investors" className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
              Investor Directory
            </span>
            <h2 className="mt-2 font-serif text-[30px] leading-tight text-[#000000] sm:text-[36px]">
              Discover Aligned Indian Investors
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#737373]">
              Verified investor accounts appear alongside clearly marked sample profiles for layout
              demonstration.
            </p>
          </SectionReveal>

          {feedbackNotice && (
            <div className="mt-4 rounded-xl border border-[#E87048]/30 bg-[#FFF5F0] px-4 py-2.5 text-xs font-medium text-[#16140F]">
              {feedbackNotice}
            </div>
          )}

          {/* Filters */}
          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737373]" />
              <input
                type="search"
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Search investors, funds, sectors..."
                className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] pr-3 pl-9 text-sm"
              />
            </div>
            <select
              value={invTypeFilter}
              onChange={(e) => setInvTypeFilter(e.target.value)}
              aria-label="Filter by investor type"
              className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs font-medium"
            >
              <option value="All">All Investor Types</option>
              {INVESTOR_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={invIndustryFilter}
              onChange={(e) => setInvIndustryFilter(e.target.value)}
              aria-label="Filter by preferred industry"
              className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs font-medium"
            >
              <option value="All">All Industries</option>
              {STARTUP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={invStageFilter}
              onChange={(e) => setInvStageFilter(e.target.value)}
              aria-label="Filter by funding stage"
              className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs font-medium"
            >
              <option value="All">All Stages</option>
              {STAGE_OPTIONS.slice(0, 4).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={invLocationFilter}
              onChange={(e) => setInvLocationFilter(e.target.value)}
              aria-label="Filter by investor location"
              className="h-10 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-xs font-medium"
            >
              {investorLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? 'All Locations' : loc}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {['All', ...INVESTMENT_RANGES].map((rng) => (
              <button
                key={rng}
                type="button"
                onClick={() => setInvRangeFilter(rng)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  invRangeFilter === rng
                    ? 'border-[#E87048] bg-[#FFF5F0] text-[#E87048]'
                    : 'border-[#EAEAEA] bg-white text-[#737373]'
                }`}
              >
                {rng === 'All' ? 'Any Check Size' : rng}
              </button>
            ))}
          </div>

          {filteredInvestors.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#D8D8D2] bg-white p-10 text-center">
              <p className="font-semibold text-[#16140F]">No investors match these filters</p>
              <button
                type="button"
                onClick={() => {
                  setInvSearch('');
                  setInvTypeFilter('All');
                  setInvIndustryFilter('All');
                  setInvRangeFilter('All');
                  setInvStageFilter('All');
                  setInvLocationFilter('All');
                }}
                className="mt-2 text-xs font-semibold text-[#E87048] hover:underline"
              >
                Reset investor filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredInvestors.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-2xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#281058] text-sm font-bold text-white">
                          {(inv.name || 'IN').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-[15.5px] font-semibold text-[#16140F]">{inv.name}</h3>
                          <p className="text-xs font-medium text-[#737373]">{inv.organization}</p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                          inv.isSample
                            ? 'bg-[#F5F5F0] text-[#737373]'
                            : 'bg-[#F5F1FA] text-[#281058]'
                        }`}
                      >
                        {inv.isSample ? 'Sample' : inv.investorType || 'Investor'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-[#737373]">
                      <p>
                        <span className="font-semibold text-[#16140F]">Type:</span>{' '}
                        {inv.investorType} · <span className="font-semibold text-[#16140F]">Range:</span>{' '}
                        {inv.investmentRange || 'Seed / Early'}
                      </p>
                      <p className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#E87048]" />
                        <span>{inv.location || 'India'}</span>
                      </p>
                      <p>
                        <span className="font-semibold text-[#16140F]">Stages:</span>{' '}
                        {(inv.investmentStages || []).join(', ') || 'Pre-Seed, Seed'}
                      </p>
                      <p className="line-clamp-2">
                        <span className="font-semibold text-[#16140F]">Thesis / Past:</span>{' '}
                        {inv.previousInvestments}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(inv.preferredIndustries || []).slice(0, 4).map((ind) => (
                        <span
                          key={ind}
                          className="rounded-md border border-[#EAEAEA] bg-[#FAFAF8] px-2 py-0.5 text-[11px] font-medium text-[#16140F]"
                        >
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#EAEAEA] pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleConnectAction(inv.name)}
                      className="flex-1 rounded-lg bg-[#E87048] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D85C34]"
                    >
                      Connect & Pitch
                    </button>
                    {inv.linkedin && (
                      <a
                        href={inv.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-[#EAEAEA] px-2.5 py-2 text-xs font-medium text-[#16140F] hover:border-[#16140F]"
                      >
                        LinkedIn
                      </a>
                    )}
                    {inv.website && (
                      <a
                        href={inv.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${inv.organization} website`}
                        className="rounded-lg border border-[#EAEAEA] p-2 text-[#737373] hover:text-[#16140F]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Funding Opportunities & Founder Dashboard */}
      <section className="border-b border-[#EAEAEA] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
                Founder Command Center
              </span>
              <h2 className="mt-2 font-serif text-[30px] text-[#000000] sm:text-[36px]">
                Founder Dashboard & Funding Pipeline
              </h2>
            </div>
            {userSession?.role === 'founder' ? (
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="studylf-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Open Full Founder Workspace
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth?.('signin')}
                className="studylf-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Sign In to Track Applications
              </button>
            )}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Profile Completion', value: `${completionPct}%` },
              { label: 'Investor Connections', value: founderDash?.applications?.length || 0 },
              { label: 'Funding Applications', value: founderDash?.applications?.length || 0 },
              { label: 'Available Grants', value: allGrants.length },
              { label: 'Mentorship Requests', value: founderDash?.mentorshipRequests?.length || 0 },
              {
                label: 'Recent Activities',
                value: founderDash?.recentActivity?.length || 0,
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-4">
                <p className="font-serif text-2xl text-[#16140F]">{item.value}</p>
                <p className="mt-1 text-xs font-medium text-[#737373]">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Grants & Government Schemes */}
      <section id="founder-grants" className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
            Non-Dilutive Capital
          </span>
          <h2 className="mt-2 font-serif text-[30px] leading-tight text-[#000000] sm:text-[36px]">
            Indian Government Grants & Schemes
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#737373]">
            Official public programs are linked directly to government portals. Deadlines are shown
            only when verified; confirm active application windows directly on each portal.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {allGrants.map((grant) => (
              <div
                key={grant.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-[#281058] uppercase">
                        {grant.organization}
                      </span>
                      <h3 className="mt-1 text-base font-semibold text-[#16140F]">{grant.name}</h3>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F5F1FA] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#281058]">
                      <ShieldCheck className="h-3 w-3" /> Official Portal
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2 text-xs text-[#737373]">
                    <div>
                      <dt className="font-semibold text-[#16140F]">Eligibility</dt>
                      <dd>{grant.eligibility}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#16140F]">Funding Support</dt>
                      <dd>{grant.fundingSupport}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#16140F]">Application Process</dt>
                      <dd>{grant.applicationProcess}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#16140F]">Application Deadline</dt>
                      <dd>{grant.deadline || grant.deadlineNote}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EAEAEA] pt-3.5">
                  <a
                    href={grant.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E87048] hover:underline"
                  >
                    <span>Visit Official Website</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleConnectAction(grant.name)}
                    className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#281058]"
                  >
                    Save to Tracker
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Mentors & Experts */}
      <section className="border-b border-[#EAEAEA] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
            Advisory Network
          </span>
          <h2 className="mt-2 font-serif text-[30px] text-[#000000] sm:text-[36px]">
            Mentors, Advisors & Functional Experts
          </h2>

          <div className="mt-5 flex flex-wrap gap-2">
            {MENTOR_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMentorTab(tab)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  mentorTab === tab
                    ? 'border-[#E87048] bg-[#FFF5F0] text-[#E87048]'
                    : 'border-[#EAEAEA] bg-[#FAFAF8] text-[#737373]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredMentors.map((person) => (
              <div
                key={person.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#FAFAF8] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#281058]">
                      {person.category}
                    </span>
                    {person.isSample && (
                      <span className="text-[10.5px] font-medium text-[#737373]">Sample profile</span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#16140F]">{person.name}</h3>
                  <p className="text-xs font-medium text-[#E87048]">{person.roleTitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#737373]">
                    <span className="font-semibold text-[#16140F]">Expertise:</span>{' '}
                    {person.expertise}
                  </p>
                  <p className="mt-1 text-xs text-[#737373]">
                    <span className="font-semibold text-[#16140F]">Experience:</span>{' '}
                    {person.experience}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleConnectAction(person.name)}
                  className="mt-4 w-full rounded-lg border border-[#281058] bg-white px-3 py-2 text-xs font-semibold text-[#281058] transition-colors hover:bg-[#F5F1FA]"
                >
                  Request Mentorship Session
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Startup Resources */}
      <section className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] text-[#000000]">Business Growth Resources</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STARTUP_RESOURCES.map((res) => (
              <div key={res.title} className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E87048] uppercase">
                  <Lightbulb className="h-3.5 w-3.5" /> {res.tag}
                </span>
                <h3 className="mt-2 text-[15px] font-semibold text-[#16140F]">{res.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#737373]">{res.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Startup Registration Form */}
      <section id="founder-registration" className="bg-[#FFFFFF] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm sm:p-8">
            <span className="text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase">
              Founder Onboarding
            </span>
            <h2 className="mt-2 font-serif text-[28px] text-[#000000] sm:text-[32px]">
              Register Your Startup on STUDYLF
            </h2>
            <p className="mt-1.5 text-sm text-[#737373]">
              Submit your venture details, pitch deck, and logo to get discovered by Indian angels,
              VCs, and mentors.
            </p>

            <form onSubmit={handleRegisterStartup} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Startup Name *</label>
                  <input
                    type="text"
                    required
                    value={form.startupName}
                    onChange={(e) => setForm((p) => ({ ...p, startupName: e.target.value }))}
                    placeholder="VaaniStack AI"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Founder Name *</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="Aarav Kulkarni"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="aarav@vaanistack.in"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98450 00000"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Account Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Minimum 6 characters"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Website</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                    placeholder="https://vaanistack.in"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Industry *</label>
                  <select
                    value={form.industry}
                    onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  >
                    {STARTUP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">City *</label>
                    <input
                      type="text"
                      required
                      value={form.headquarters}
                      onChange={(e) => setForm((p) => ({ ...p, headquarters: e.target.value }))}
                      placeholder="Bengaluru"
                      className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">State</label>
                    <select
                      value={form.stateId}
                      onChange={(e) => setForm((p) => ({ ...p, stateId: e.target.value }))}
                      className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Founded Year</label>
                  <input
                    type="number"
                    min="1990"
                    max="2027"
                    value={form.foundingYear}
                    onChange={(e) => setForm((p) => ({ ...p, foundingYear: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Current Funding Stage</label>
                  <select
                    value={form.fundingStage}
                    onChange={(e) => setForm((p) => ({ ...p, fundingStage: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  >
                    {STAGE_OPTIONS.slice(0, 4).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Funding Requirement</label>
                  <input
                    type="text"
                    value={form.fundingRequirements}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, fundingRequirements: e.target.value }))
                    }
                    placeholder="e.g., ₹2 Cr Seed"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Revenue / Traction</label>
                  <input
                    type="text"
                    value={form.traction}
                    onChange={(e) => setForm((p) => ({ ...p, traction: e.target.value }))}
                    placeholder="e.g., ₹18L ARR, 14 enterprise pilots"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Business Model</label>
                  <input
                    type="text"
                    value={form.businessModel}
                    onChange={(e) => setForm((p) => ({ ...p, businessModel: e.target.value }))}
                    placeholder="B2B SaaS / Usage-based"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Team Size</label>
                  <input
                    type="text"
                    value={form.teamSize}
                    onChange={(e) => setForm((p) => ({ ...p, teamSize: e.target.value }))}
                    placeholder="e.g., 8 full-time"
                    className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Startup Description *</label>
                <textarea
                  rows={2}
                  required
                  value={form.startupDescription}
                  onChange={(e) => setForm((p) => ({ ...p, startupDescription: e.target.value }))}
                  placeholder="Concise summary of what your startup builds and for whom."
                  className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Problem Statement</label>
                  <textarea
                    rows={2}
                    value={form.problemStatement}
                    onChange={(e) => setForm((p) => ({ ...p, problemStatement: e.target.value }))}
                    placeholder="Core customer pain point you are solving."
                    className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Solution</label>
                  <textarea
                    rows={2}
                    value={form.solutionUvp}
                    onChange={(e) => setForm((p) => ({ ...p, solutionUvp: e.target.value }))}
                    placeholder="How your product solves it 10x better."
                    className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-sm"
                  />
                </div>
              </div>

              {/* Pitch Deck & Logo Uploads */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#D8D8D2] bg-[#FAFAF8] px-4 py-3 text-xs hover:border-[#E87048]">
                  <span className="flex items-center gap-2 font-medium text-[#16140F]">
                    <FileUp className="h-4 w-4 text-[#E87048]" />
                    {uploadingField === 'pitchDeck'
                      ? 'Uploading pitch deck...'
                      : pitchDeckName || 'Upload Pitch Deck (PDF)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.ppt,.pptx"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'pitchDeck')}
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#D8D8D2] bg-[#FAFAF8] px-4 py-3 text-xs hover:border-[#E87048]">
                  <span className="flex items-center gap-2 font-medium text-[#16140F]">
                    <ImagePlus className="h-4 w-4 text-[#281058]" />
                    {uploadingField === 'logo'
                      ? 'Uploading logo...'
                      : logoName || 'Upload Startup Logo (PNG/SVG)'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'logo')}
                  />
                </label>
              </div>

              {regError && (
                <div className="rounded-lg border border-[#E84050]/30 bg-[#FFF2F3] px-3.5 py-2.5 text-xs font-medium text-[#C82838]">
                  {regError}
                </div>
              )}
              {regSuccess && (
                <div className="rounded-lg border border-[#138808]/30 bg-[#F2FBF2] px-3.5 py-2.5 text-xs font-medium text-[#138808]">
                  {regSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full rounded-lg bg-[#E87048] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D85C34] disabled:opacity-60"
              >
                {regSubmitting ? 'Submitting Startup Profile...' : 'Register Startup Profile'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
