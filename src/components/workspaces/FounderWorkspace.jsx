import React, { useCallback, useEffect, useMemo, useState } from 'react';
import indiaMap from '@svg-maps/india';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';
import { STARTUP_CATEGORIES } from '../../data/ecosystemData';
import { BrandLogo } from '../BrandLogo';
import { StudylfAiPanel } from './StudylfAiPanel';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Startup Profile', icon: Building2 },
  { id: 'applications', label: 'Applications', icon: Inbox },
  { id: 'investors', label: 'Investors', icon: Briefcase },
  { id: 'grants', label: 'Grants', icon: Award },
  { id: 'network', label: 'Mentors & Experts', icon: Users },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'meetings', label: 'Meetings', icon: Calendar },
  { id: 'offers', label: 'Offer Letters', icon: FileText },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
  { id: 'ai', label: 'STUDYLF AI', icon: Sparkles },
];

const DOCUMENT_CATEGORIES = [
  { value: 'pitch_deck', label: 'Pitch Deck' },
  { value: 'business_plan', label: 'Business Plan' },
  { value: 'financials', label: 'Financial Statements' },
  { value: 'incorporation', label: 'Incorporation Documents' },
  { value: 'dpiit_certificate', label: 'DPIIT Certificate' },
  { value: 'product_doc', label: 'Product Documents' },
  { value: 'investor_requested', label: 'Investor-Requested Files' },
];

const NETWORK_CATEGORIES = [
  'All',
  'Business strategy',
  'Fundraising',
  'Legal and compliance',
  'Finance and accounting',
  'Marketing and growth',
  'Product management',
  'Technology and engineering',
  'Sales',
  'HR and hiring',
  'Operations',
  'Export and international expansion',
];

export function FounderWorkspace({
  user,
  opportunities,
  onCloseWorkspace,
  onSignOut,
  onStartupUpdated,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Startup Profile Form
  const [form, setForm] = useState({
    name: '',
    logoUrl: '',
    shortDescription: '',
    description: '',
    website: '',
    industry: STARTUP_CATEGORIES[0],
    subIndustry: '',
    stateId: 'ka',
    stateName: 'Karnataka',
    headquarters: '',
    foundingYear: '',
    legalEntityType: '',
    founderDetails: user?.full_name || '',
    teamMembersText: '',
    problemStatement: '',
    solutionUvp: '',
    businessModel: '',
    targetCustomers: '',
    marketInfo: '',
    productInfo: '',
    traction: '',
    revenueRange: '',
    customerMetrics: '',
    fundingStage: 'Pre-Seed',
    fundingRequirements: '',
    previousFunding: '',
    b2bB2c: 'B2B',
    dpiitRecognized: false,
  });

  // Investor discovery & apply
  const [invSearch, setInvSearch] = useState('');
  const [invStageFilter, setInvStageFilter] = useState('All');
  const [applyingInvestorId, setApplyingInvestorId] = useState('');
  const [pitchNote, setPitchNote] = useState('');

  // Application response
  const [appReplyMap, setAppReplyMap] = useState({});

  // Grants
  const [grantSearch, setGrantSearch] = useState('');
  const [applyingGrantId, setApplyingGrantId] = useState('');
  const [grantStatement, setGrantStatement] = useState('');
  const [grantDocId, setGrantDocId] = useState(null);

  // Mentors & Experts
  const [networkSearch, setNetworkSearch] = useState('');
  const [networkCat, setNetworkCat] = useState('All');
  const [requestTarget, setRequestTarget] = useState(null);
  const [reqTopic, setReqTopic] = useState('');
  const [reqDetails, setReqDetails] = useState('');
  const [reqTime, setReqTime] = useState('');

  // Assignments
  const [asgNotesMap, setAsgNotesMap] = useState({});
  const [asgDocMap, setAsgDocMap] = useState({});
  const [asgCommentMap, setAsgCommentMap] = useState({});

  // Offer Letters
  const [previewOfferId, setPreviewOfferId] = useState(null);
  const [acceptingOfferId, setAcceptingOfferId] = useState(null);
  const [founderSignature, setFounderSignature] = useState(user?.full_name || '');
  const [offerResponseNote, setOfferResponseNote] = useState('');

  // Documents upload
  const [uploadCat, setUploadCat] = useState('pitch_deck');

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getFounderWorkspace();
      setWorkspace(data);
      if (data.startup) {
        setForm({
          name: data.startup.name || '',
          logoUrl: data.startup.logo || '',
          shortDescription: data.startup.shortDescription || '',
          description: data.startup.description || '',
          website: data.startup.website || '',
          industry: data.startup.industry || STARTUP_CATEGORIES[0],
          subIndustry: data.startup.subIndustry || '',
          stateId: data.startup.stateId || 'ka',
          stateName: data.startup.stateName || 'Karnataka',
          headquarters: data.startup.headquarters || '',
          foundingYear: data.startup.foundingYear ? String(data.startup.foundingYear) : '',
          legalEntityType: data.startup.legalEntityType || '',
          founderDetails: data.startup.founders || user?.full_name || '',
          teamMembersText: (data.startup.teamMembers || []).join(', '),
          problemStatement: data.startup.problemStatement || '',
          solutionUvp: data.startup.solutionUvp || '',
          businessModel: data.startup.businessModel || '',
          targetCustomers: data.startup.targetCustomers || '',
          marketInfo: data.startup.marketInfo || '',
          productInfo: data.startup.productInfo || '',
          traction: data.startup.traction || '',
          revenueRange: data.startup.revenueRange || '',
          customerMetrics: data.startup.customerMetrics || '',
          fundingStage: data.startup.fundingStage || 'Pre-Seed',
          fundingRequirements: data.startup.fundingRequirements || '',
          previousFunding: data.startup.previousFunding || '',
          b2bB2c: data.startup.b2bB2c || 'B2B',
          dpiitRecognized: Boolean(data.startup.dpiitRecognized),
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.full_name]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const notifyUser = (msg) => {
    setFeedback(msg);
    setError('');
    setTimeout(() => setFeedback(''), 5500);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const matched = indiaMap.locations.find((l) => l.id === form.stateId);
      const res = await api.saveFounderStartup({
        ...form,
        stateName: matched ? matched.name : form.stateName,
        teamMembers: form.teamMembersText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      await loadWorkspace();
      onStartupUpdated?.(res.startup);
      notifyUser('Startup profile saved to database.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUploadDoc = async (file, category, linkToStartup = true) => {
    try {
      const uploaded = await api.uploadDocument(file, category);
      if (linkToStartup && form.name.trim() && form.description.trim() && form.headquarters.trim()) {
        const patch = { ...form };
        if (category === 'pitch_deck') patch.pitchDeckDocId = uploaded.id;
        else if (category === 'financials') patch.financialDocId = uploaded.id;
        else if (category === 'dpiit_certificate') patch.dpiitCertificateDocId = uploaded.id;
        else if (category === 'startup_logo') patch.logoDocId = uploaded.id;
        await api.saveFounderStartup(patch);
      }
      await loadWorkspace();
      notifyUser(`Uploaded ${uploaded.originalName}`);
      return uploaded;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const startup = workspace?.startup || null;
  const overview = workspace?.overview || {};
  const applications = workspace?.applications || [];
  const grantApplications = workspace?.grantApplications || [];
  const savedGrantIds = workspace?.savedGrantIds || [];
  const assignments = workspace?.assignments || [];
  const meetings = workspace?.meetings || [];
  const offers = workspace?.offers || [];
  const documents = workspace?.documents || [];
  const mentorshipRequests = workspace?.mentorshipRequests || [];
  const notifications = workspace?.notifications || [];

  const grants = opportunities?.grants || [];
  const investors = opportunities?.investors || [];
  const mentors = opportunities?.mentors || [];
  const experts = opportunities?.experts || [];

  const filteredInvestors = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return investors.filter((inv) => {
      const matchStage =
        invStageFilter === 'All' || (inv.investmentStages || []).includes(invStageFilter);
      const matchQ =
        !q ||
        inv.name.toLowerCase().includes(q) ||
        (inv.organization || '').toLowerCase().includes(q) ||
        (inv.location || '').toLowerCase().includes(q) ||
        (inv.preferredIndustries || []).join(' ').toLowerCase().includes(q);
      return matchStage && matchQ;
    });
  }, [investors, invSearch, invStageFilter]);

  const grantsWithEligibility = useMemo(() => {
    const q = grantSearch.trim().toLowerCase();
    return grants
      .filter(
        (g) =>
          !q ||
          g.title.toLowerCase().includes(q) ||
          g.provider.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
      )
      .map((g) => {
        const indMatch =
          g.industry === 'All Sectors' ||
          (startup?.industry && g.industry.toLowerCase().includes(startup.industry.toLowerCase()));
        const stageMatch =
          !startup?.fundingStage ||
          g.startup_stage.toLowerCase().includes(startup.fundingStage.toLowerCase()) ||
          g.startup_stage.toLowerCase().includes('early');
        const dpiitNote =
          g.eligibility.toLowerCase().includes('dpiit') && !startup?.dpiitRecognized
            ? 'Requires DPIIT recognition'
            : 'Check official criteria';
        return {
          ...g,
          likelyFit: Boolean(startup && indMatch && stageMatch),
          dpiitNote,
        };
      });
  }, [grants, grantSearch, startup]);

  const networkList = useMemo(() => {
    const q = networkSearch.trim().toLowerCase();
    const combined = [
      ...mentors.map((m) => ({ ...m, _type: 'mentor' })),
      ...experts.map((e) => ({ ...e, _type: 'expert' })),
    ];
    return combined.filter((p) => {
      const matchCat =
        networkCat === 'All' ||
        (p.category || '').toLowerCase().includes(networkCat.toLowerCase()) ||
        (p.expertise || '').toLowerCase().includes(networkCat.toLowerCase());
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.expertise.toLowerCase().includes(q) ||
        (p.organization || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [mentors, experts, networkSearch, networkCat]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#16140F]">
      <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden rounded-full border border-[#D83290]/30 bg-[#FDF2F8] px-2.5 py-0.5 text-xs font-semibold text-[#9E1C66] sm:inline-block">
              Founder Workspace
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCloseWorkspace}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Public Platform</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#737373] hover:text-[#D83290]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-3">
            <div className="mb-3 border-b border-[#EAEAEA] px-3 pb-3">
              <p className="text-sm font-bold text-[#16140F]">{user.full_name}</p>
              <p className="text-xs text-[#737373]">
                {startup?.name || 'Complete your startup profile'}
              </p>
            </div>
            <nav className="flex flex-wrap gap-1 lg:flex-col" aria-label="Founder Workspace Navigation">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                      active ? 'bg-[#281058] text-white' : 'text-[#16140F]/80 hover:bg-[#F5F1FA]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#E87048]' : 'text-[#737373]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="space-y-5 lg:col-span-9">
          {feedback && (
            <div className="flex items-center gap-2 rounded-xl border border-[#138808]/30 bg-[#138808]/8 p-3.5 text-sm font-medium text-[#0f6806]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={loadWorkspace}
                className="inline-flex items-center gap-1 rounded border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-24 animate-pulse rounded-xl border border-[#EAEAEA] bg-white" />
                ))}
              </div>
              <div className="h-48 animate-pulse rounded-xl border border-[#EAEAEA] bg-white" />
            </div>
          ) : (
            <>
              {/* A. OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  {/* Profile Completion Alert when incomplete */}
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-semibold tracking-wider text-[#D83290] uppercase">
                          Startup Profile
                        </span>
                        <h1 className="mt-1 font-serif text-2xl text-[#000000] sm:text-3xl">
                          {startup?.name || 'Complete your startup profile'}
                        </h1>
                        <p className="mt-1 text-sm text-[#737373]">
                          {startup?.description ||
                            'Complete your startup profile so verified investors can evaluate your business.'}
                        </p>
                      </div>
                      <span className="rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1 text-xs font-semibold text-[#16140F]">
                        {startup?.verificationStatus || 'Incomplete'}
                      </span>
                    </div>

                    {/* Profile Completion Progress */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#737373]">Profile Completion</span>
                        <span className="text-[#16140F] tabular-nums">
                          {overview.profileCompletion ?? 0}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F5F5F0]">
                        <div
                          className="studylf-gradient-bg h-full rounded-full transition-all"
                          style={{ width: `${overview.profileCompletion ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#281050]"
                      >
                        {(overview.profileCompletion ?? 0) < 100
                          ? 'Complete Your Startup Profile'
                          : 'Edit Startup Profile'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('investors')}
                        className="studylf-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
                      >
                        Discover &amp; Apply to Investors
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                    {[
                      { label: 'Applications Submitted', value: overview.applicationsSubmitted ?? 0 },
                      { label: 'Under Review', value: overview.applicationsUnderReview ?? 0 },
                      { label: 'Shortlisted', value: overview.shortlistedApplications ?? 0 },
                      { label: 'Investor Connections', value: overview.investorConnections ?? 0 },
                      { label: 'Upcoming Meetings', value: overview.upcomingMeetings ?? 0 },
                      { label: 'Pending Assignments', value: overview.pendingAssignments ?? 0 },
                      { label: 'Offers Received', value: overview.offersReceived ?? 0 },
                    ].map((k) => (
                      <div key={k.label} className="rounded-xl border border-[#EAEAEA] bg-white p-4">
                        <p className="text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
                          {k.label}
                        </p>
                        <p className="mt-1 font-sans text-2xl font-bold text-[#16140F] tabular-nums">
                          {k.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3">
                        <Bell className="h-4 w-4 text-[#D83290]" />
                        <h3 className="text-sm font-bold text-[#16140F]">Notifications</h3>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="mt-3 text-sm text-[#737373]">No notifications yet.</p>
                      ) : (
                        <ul className="mt-3 divide-y divide-[#EAEAEA] text-xs">
                          {notifications.slice(0, 5).map((n) => (
                            <li key={n.id} className="py-2.5">
                              <p className="font-semibold text-[#16140F]">{n.title}</p>
                              <p className="text-[#737373]">{n.body}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                        <h3 className="text-sm font-bold text-[#16140F]">
                          Recommended Public Grants
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('grants')}
                          className="text-xs font-semibold text-[#281058] hover:text-[#D83290] hover:underline"
                        >
                          View All
                        </button>
                      </div>
                      <ul className="mt-3 divide-y divide-[#EAEAEA] text-xs">
                        {grantsWithEligibility.slice(0, 3).map((g) => (
                          <li key={g.id} className="py-2.5">
                            <p className="font-semibold text-[#16140F]">{g.title}</p>
                            <p className="text-[#737373]">
                              {g.provider} · {g.likelyFit ? 'Matches industry/stage' : g.dpiitNote}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* B. MY STARTUP PROFILE */}
              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] pb-4">
                    <div>
                      <h2 className="font-serif text-2xl text-[#000000]">My Startup Profile</h2>
                      <p className="text-xs text-[#737373]">
                        All saved details persist to your database record and reflect across
                        applications.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F5F5F0] px-3 py-1 text-xs font-semibold">
                      {overview.profileCompletion ?? 0}% Complete
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Startup Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Website
                      </label>
                      <input
                        type="text"
                        value={form.website}
                        onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Industry *
                      </label>
                      <select
                        value={form.industry}
                        onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        {STARTUP_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Sub-Industry
                      </label>
                      <input
                        type="text"
                        value={form.subIndustry}
                        onChange={(e) => setForm((f) => ({ ...f, subIndustry: e.target.value }))}
                        placeholder="e.g., Conversational Voice AI"
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        State
                      </label>
                      <select
                        value={form.stateId}
                        onChange={(e) => setForm((f) => ({ ...f, stateId: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        {indiaMap.locations
                          .slice()
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((loc) => (
                            <option key={loc.id} value={loc.id}>
                              {loc.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Headquarters City *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.headquarters}
                        onChange={(e) => setForm((f) => ({ ...f, headquarters: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Founded Year
                      </label>
                      <input
                        type="number"
                        value={form.foundingYear}
                        onChange={(e) => setForm((f) => ({ ...f, foundingYear: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Legal Entity Type
                      </label>
                      <input
                        type="text"
                        value={form.legalEntityType}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, legalEntityType: e.target.value }))
                        }
                        placeholder="e.g., Private Limited, LLP"
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Funding Stage
                      </label>
                      <select
                        value={form.fundingStage}
                        onChange={(e) => setForm((f) => ({ ...f, fundingStage: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        <option value="Pre-Seed">Pre-Seed</option>
                        <option value="Seed">Seed</option>
                        <option value="Series A">Series A</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Customer Segment (B2B / B2C)
                      </label>
                      <select
                        value={form.b2bB2c}
                        onChange={(e) => setForm((f) => ({ ...f, b2bB2c: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        <option value="B2B">B2B</option>
                        <option value="B2C">B2C</option>
                        <option value="B2B2C">B2B2C</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#737373] uppercase">
                      Short Description
                    </label>
                    <input
                      type="text"
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, shortDescription: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#737373] uppercase">
                      Detailed Company Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Problem Statement
                      </label>
                      <textarea
                        rows={2}
                        value={form.problemStatement}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, problemStatement: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Solution &amp; Unique Value Proposition
                      </label>
                      <textarea
                        rows={2}
                        value={form.solutionUvp}
                        onChange={(e) => setForm((f) => ({ ...f, solutionUvp: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Business Model
                      </label>
                      <input
                        type="text"
                        value={form.businessModel}
                        onChange={(e) => setForm((f) => ({ ...f, businessModel: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Target Customers
                      </label>
                      <input
                        type="text"
                        value={form.targetCustomers}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, targetCustomers: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Traction (Disclosed)
                      </label>
                      <input
                        type="text"
                        value={form.traction}
                        onChange={(e) => setForm((f) => ({ ...f, traction: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Funding Requirement
                      </label>
                      <input
                        type="text"
                        value={form.fundingRequirements}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, fundingRequirements: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Revenue Range (If Disclosed)
                      </label>
                      <input
                        type="text"
                        value={form.revenueRange}
                        onChange={(e) => setForm((f) => ({ ...f, revenueRange: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Team Members (comma separated)
                      </label>
                      <input
                        type="text"
                        value={form.teamMembersText}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, teamMembersText: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-[#16140F]">
                    <input
                      type="checkbox"
                      checked={form.dpiitRecognized}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, dpiitRecognized: e.target.checked }))
                      }
                    />
                    <span>DPIIT Recognized Startup</span>
                  </label>

                  <div className="grid grid-cols-1 gap-4 border-t border-[#EAEAEA] pt-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Company Logo
                      </label>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.svg,.webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadDoc(f, 'startup_logo');
                        }}
                        className="mt-1 w-full text-xs text-[#737373]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Pitch Deck (PDF)
                      </label>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadDoc(f, 'pitch_deck');
                        }}
                        className="mt-1 w-full text-xs text-[#737373]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        DPIIT / Financials
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.xlsx,.csv"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadDoc(f, form.dpiitRecognized ? 'dpiit_certificate' : 'financials');
                        }}
                        className="mt-1 w-full text-xs text-[#737373]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="studylf-btn-primary rounded-lg px-5 py-2.5 text-sm font-semibold"
                  >
                    Save Startup Profile
                  </button>
                </form>
              )}

              {/* C. APPLICATIONS */}
              {activeTab === 'applications' && (
                <div className="space-y-4">
                  {applications.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-8 text-center">
                      <p className="font-serif text-xl text-[#16140F]">No Applications Yet</p>
                      <p className="mt-1 text-sm text-[#737373]">
                        Explore registered investors and submit your startup application.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('investors')}
                        className="studylf-btn-primary mt-4 rounded-lg px-4 py-2 text-xs font-semibold"
                      >
                        Browse Investors
                      </button>
                    </div>
                  ) : (
                    applications.map((a) => (
                      <div key={a.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#16140F]">
                              {a.investor_org || a.investor_name}
                            </p>
                            <p className="text-xs text-[#737373]">
                              Partner: {a.investor_name} · Submitted {a.created_at.slice(0, 10)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#F5F5F0] px-3 py-1 text-xs font-semibold">
                              {a.status}
                            </span>
                            {!['Accepted', 'Rejected', 'Withdrawn'].includes(a.status) && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.withdrawApplication(a.id);
                                  await loadWorkspace();
                                  notifyUser('Application withdrawn.');
                                }}
                                className="rounded-lg border border-[#EAEAEA] px-2.5 py-1 text-xs font-semibold text-[#737373] hover:text-red-600"
                              >
                                Withdraw
                              </button>
                            )}
                          </div>
                        </div>

                        {a.info_request_message && (
                          <div className="mt-3 rounded-lg border border-[#D83290]/30 bg-[#FDF2F8] p-3 text-xs">
                            <p className="font-semibold text-[#9E1C66]">
                              Investor Requested Information: {a.info_request_message}
                            </p>
                            <form
                              onSubmit={async (e) => {
                                e.preventDefault();
                                const txt = appReplyMap[a.id];
                                if (!txt?.trim()) return;
                                await api.respondApplicationInfo(a.id, txt.trim());
                                setAppReplyMap((p) => ({ ...p, [a.id]: '' }));
                                await loadWorkspace();
                                notifyUser('Response sent to investor.');
                              }}
                              className="mt-2 flex gap-2"
                            >
                              <input
                                type="text"
                                value={appReplyMap[a.id] || ''}
                                onChange={(e) =>
                                  setAppReplyMap((p) => ({ ...p, [a.id]: e.target.value }))
                                }
                                placeholder="Write your response..."
                                className="flex-1 rounded border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-xs"
                              />
                              <button
                                type="submit"
                                className="rounded bg-[#16140F] px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Reply
                              </button>
                            </form>
                          </div>
                        )}

                        {a.decision_reason && (
                          <p className="mt-2 rounded bg-[#FAFAF8] p-2.5 text-xs">
                            <strong>Decision Note:</strong> {a.decision_reason}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* D. INVESTORS */}
              {activeTab === 'investors' && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4 sm:flex-row">
                    <input
                      type="text"
                      value={invSearch}
                      onChange={(e) => setInvSearch(e.target.value)}
                      placeholder="Filter investors by name, firm, location, or sector..."
                      className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2 text-sm"
                    />
                    <select
                      value={invStageFilter}
                      onChange={(e) => setInvStageFilter(e.target.value)}
                      className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    >
                      <option value="All">All Stages</option>
                      <option value="Pre-Seed">Pre-Seed</option>
                      <option value="Seed">Seed</option>
                      <option value="Series A">Series A</option>
                    </select>
                  </div>

                  {filteredInvestors.map((inv) => (
                    <div key={inv.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-[#16140F]">
                              {inv.organization || inv.name}
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#138808]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#0f6806]">
                              <ShieldCheck className="h-3 w-3" />
                              {inv.isVerified ? 'Verified Investor' : 'Registered'}
                            </span>
                          </div>
                          <p className="text-xs text-[#737373]">
                            {inv.investorType} · {inv.location} · Sectors:{' '}
                            {(inv.preferredIndustries || []).join(', ') || 'Multi-sector'} · Stages:{' '}
                            {(inv.investmentStages || []).join(', ') || 'All'}
                          </p>
                          <p className="mt-2 text-sm text-[#737373]">
                            {inv.investmentPreferences || inv.portfolioInfo}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setApplyingInvestorId(inv.id)}
                          className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                        >
                          Apply / Connect
                        </button>
                      </div>

                      {applyingInvestorId === inv.id && (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                              await api.applyToInvestor({
                                investorUserId: inv.id,
                                pitchNote,
                              });
                              setPitchNote('');
                              setApplyingInvestorId('');
                              await loadWorkspace();
                              notifyUser('Application submitted cleanly.');
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                          className="mt-4 space-y-2.5 border-t border-[#EAEAEA] pt-3"
                        >
                          <textarea
                            rows={2}
                            required
                            value={pitchNote}
                            onChange={(e) => setPitchNote(e.target.value)}
                            placeholder="Personalized message explaining startup-investor fit..."
                            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="rounded-lg bg-[#16140F] px-4 py-1.5 text-xs font-semibold text-white"
                            >
                              Submit Application
                            </button>
                            <button
                              type="button"
                              onClick={() => setApplyingInvestorId('')}
                              className="text-xs text-[#737373]"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* E. GRANTS */}
              {activeTab === 'grants' && (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={grantSearch}
                    onChange={(e) => setGrantSearch(e.target.value)}
                    placeholder="Search verified government grants & schemes..."
                    className="w-full rounded-xl border border-[#EAEAEA] bg-white px-4 py-2.5 text-sm"
                  />

                  {grantsWithEligibility.map((g) => {
                    const isSaved = savedGrantIds.includes(g.id);
                    return (
                      <div key={g.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-[#FDF2F8] px-2 py-0.5 text-[11px] font-semibold text-[#9E1C66]">
                                {g.grant_type}
                              </span>
                              <span className="rounded bg-[#138808]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0f6806]">
                                {g.verification_status}
                              </span>
                              {g.likelyFit && (
                                <span className="rounded bg-[#16140F] px-2 py-0.5 text-[11px] font-semibold text-white">
                                  Profile Match
                                </span>
                              )}
                            </div>
                            <h3 className="mt-2 font-bold text-[#16140F]">{g.title}</h3>
                            <p className="text-xs text-[#737373]">
                              {g.provider} · Last verified {g.last_verified_at}
                            </p>
                            <p className="mt-2 text-sm text-[#16140F]/80">{g.description}</p>
                            <div className="mt-3 space-y-1 text-xs text-[#737373]">
                              <p>
                                <strong className="text-[#16140F]">Eligibility:</strong>{' '}
                                {g.eligibility}
                              </p>
                              <p>
                                <strong className="text-[#16140F]">Required Documents:</strong>{' '}
                                {g.required_documents}
                              </p>
                              <p>
                                <strong className="text-[#16140F]">Dates / Schedule:</strong>{' '}
                                {g.deadline}
                              </p>
                              <a
                                href={g.source_url || g.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#281058] hover:text-[#D83290] hover:underline"
                              >
                                <span>Official Source ({g.source_name || 'Portal'})</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                if (isSaved) await api.unsaveGrant(g.id);
                                else await api.saveGrant(g.id);
                                await loadWorkspace();
                              }}
                              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                                isSaved
                                  ? 'border-[#D83290] bg-[#FDF2F8] text-[#D83290]'
                                  : 'border-[#EAEAEA] bg-white text-[#16140F]'
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setApplyingGrantId(g.id)}
                              className="rounded-lg bg-[#16140F] px-3.5 py-1.5 text-xs font-semibold text-white"
                            >
                              Track / Apply
                            </button>
                          </div>
                        </div>

                        {applyingGrantId === g.id && (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              await api.applyToGrant(g.id, {
                                statement: grantStatement,
                                documentId: grantDocId,
                              });
                              setGrantStatement('');
                              setGrantDocId(null);
                              setApplyingGrantId('');
                              await loadWorkspace();
                              notifyUser('Grant application tracked in workspace.');
                            }}
                            className="mt-4 space-y-2.5 border-t border-[#EAEAEA] pt-3"
                          >
                            <textarea
                              rows={2}
                              required
                              value={grantStatement}
                              onChange={(e) => setGrantStatement(e.target.value)}
                              placeholder="Summarize project eligibility & proposal..."
                              className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <input
                                type="file"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const up = await handleUploadDoc(f, 'grant_doc', false);
                                  if (up) setGrantDocId(up.id);
                                }}
                                className="text-xs text-[#737373]"
                              />
                              <button
                                type="submit"
                                className="studylf-btn-primary rounded-lg px-4 py-1.5 text-xs font-semibold"
                              >
                                Save Grant Application
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}

                  {grantApplications.length > 0 && (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="font-serif text-xl text-[#16140F]">Tracked Grant Applications</h3>
                      <ul className="mt-3 space-y-2 text-xs">
                        {grantApplications.map((ga) => (
                          <li
                            key={ga.id}
                            className="flex items-center justify-between rounded-lg bg-[#FAFAF8] p-3"
                          >
                            <span>{ga.grant_title}</span>
                            <span className="font-semibold text-[#138808]">{ga.status}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* F. MENTORS & EXPERTS */}
              {activeTab === 'network' && (
                <div className="space-y-4">
                  <div className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-4">
                    <input
                      type="text"
                      value={networkSearch}
                      onChange={(e) => setNetworkSearch(e.target.value)}
                      placeholder="Search mentors and domain experts..."
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {NETWORK_CATEGORIES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNetworkCat(c)}
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            networkCat === c
                              ? 'bg-[#16140F] text-white'
                              : 'border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {networkList.map((person) => (
                      <div key={person.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <span className="rounded bg-[#F5F5F0] px-2 py-0.5 text-[11px] font-semibold uppercase">
                          {person._type}
                          {person.category ? ` · ${person.category}` : ''}
                        </span>
                        <h4 className="mt-2 font-bold text-[#16140F]">{person.name}</h4>
                        <p className="text-xs text-[#D83290]">{person.organization}</p>
                        <p className="mt-1 text-xs font-semibold text-[#16140F]">
                          {person.expertise}
                        </p>
                        <p className="mt-1 text-xs text-[#737373]">{person.description}</p>
                        <p className="mt-2 text-[11px] text-[#737373]">
                          Availability: {person.availability}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setRequestTarget(person);
                            setReqTime(person.availability || '');
                          }}
                          className="mt-3 rounded-lg bg-[#281058] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                        >
                          Request Session
                        </button>
                      </div>
                    ))}
                  </div>

                  {requestTarget && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.requestNetworkSession({
                          targetType: requestTarget._type,
                          targetId: requestTarget.id,
                          topic: reqTopic,
                          requirements: reqDetails,
                          preferredTime: reqTime,
                        });
                        setRequestTarget(null);
                        setReqTopic('');
                        setReqDetails('');
                        await loadWorkspace();
                        notifyUser('Session request submitted.');
                      }}
                      className="space-y-3 rounded-xl border border-[#281058] bg-white p-5"
                    >
                      <h3 className="font-serif text-xl text-[#16140F]">
                        Request {requestTarget._type} session with {requestTarget.name}
                      </h3>
                      <input
                        type="text"
                        required
                        value={reqTopic}
                        onChange={(e) => setReqTopic(e.target.value)}
                        placeholder="Topic *"
                        className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={2}
                        value={reqDetails}
                        onChange={(e) => setReqDetails(e.target.value)}
                        placeholder="Explain your specific questions or requirements..."
                        className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={reqTime}
                        onChange={(e) => setReqTime(e.target.value)}
                        placeholder="Preferred time slot"
                        className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="studylf-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
                        >
                          Send Request
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequestTarget(null)}
                          className="text-xs text-[#737373]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {mentorshipRequests.length > 0 && (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="font-serif text-xl text-[#16140F]">Your Session Requests</h3>
                      <ul className="mt-3 space-y-2 text-xs">
                        {mentorshipRequests.map((r) => (
                          <li key={r.id} className="rounded-lg bg-[#FAFAF8] p-3">
                            <div className="flex items-center justify-between">
                              <strong>
                                {r.target_name || r.target_type} — {r.topic}
                              </strong>
                              <span className="font-semibold text-[#D83290]">{r.status}</span>
                            </div>
                            {r.meeting_link && (
                              <a
                                href={r.meeting_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-block text-[#138808] underline"
                              >
                                Join Session Link
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* G. ASSIGNMENTS */}
              {activeTab === 'assignments' && (
                <div className="space-y-4">
                  {assignments.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                      No assignments received from investors yet.
                    </div>
                  ) : (
                    assignments.map((asg) => (
                      <div key={asg.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-[#16140F]">{asg.title}</h4>
                            <p className="text-xs text-[#737373]">
                              From {asg.investor_org || asg.investor_name} · Priority: {asg.priority} ·
                              Due {asg.due_date}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-xs font-semibold">
                            {asg.status}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[#737373]">{asg.description}</p>
                        {asg.instructions && (
                          <p className="mt-1 text-xs text-[#737373]">
                            <strong>Instructions:</strong> {asg.instructions}
                          </p>
                        )}
                        {asg.review_comments && (
                          <p className="mt-2 rounded bg-[#FAFAF8] p-2.5 text-xs">
                            <strong>Investor Review:</strong> {asg.review_comments}
                          </p>
                        )}

                        <div className="mt-3 space-y-2 border-t border-[#EAEAEA] pt-3">
                          <textarea
                            rows={2}
                            value={asgNotesMap[asg.id] ?? (asg.submission_notes || '')}
                            onChange={(e) =>
                              setAsgNotesMap((prev) => ({ ...prev, [asg.id]: e.target.value }))
                            }
                            placeholder="Write your submission response..."
                            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <input
                              type="file"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const up = await handleUploadDoc(f, 'assignment_submission', false);
                                if (up) setAsgDocMap((prev) => ({ ...prev, [asg.id]: up.id }));
                              }}
                              className="text-xs text-[#737373]"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await api.submitAssignment(asg.id, {
                                  submissionNotes: asgNotesMap[asg.id] || '',
                                  submissionDocId: asgDocMap[asg.id] || null,
                                });
                                await loadWorkspace();
                                notifyUser('Assignment submitted.');
                              }}
                              className="studylf-btn-primary rounded-lg px-4 py-1.5 text-xs font-semibold"
                            >
                              Submit Work
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 border-t border-[#EAEAEA] pt-3">
                          {(asg.comments || []).map((c) => (
                            <p key={c.id} className="mb-1 text-xs text-[#737373]">
                              <strong className="text-[#16140F]">{c.author_name}:</strong> {c.comment}
                            </p>
                          ))}
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const txt = asgCommentMap[asg.id];
                              if (!txt?.trim()) return;
                              await api.addAssignmentComment(asg.id, txt.trim());
                              setAsgCommentMap((p) => ({ ...p, [asg.id]: '' }));
                              await loadWorkspace();
                            }}
                            className="mt-2 flex gap-2"
                          >
                            <input
                              type="text"
                              value={asgCommentMap[asg.id] || ''}
                              onChange={(e) =>
                                setAsgCommentMap((p) => ({ ...p, [asg.id]: e.target.value }))
                              }
                              placeholder="Ask investor a question..."
                              className="flex-1 rounded border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-1 text-xs"
                            />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 rounded bg-[#16140F] px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              <MessageSquare className="h-3 w-3" />
                              <span>Ask</span>
                            </button>
                          </form>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* H. MEETINGS */}
              {activeTab === 'meetings' && (
                <div className="space-y-3">
                  {meetings.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                      No meetings scheduled yet.
                    </div>
                  ) : (
                    meetings.map((m) => (
                      <div key={m.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-bold text-[#16140F]">{m.title}</p>
                            <p className="text-xs text-[#737373]">
                              {m.investor_org || m.investor_name} · {m.scheduled_at} ({m.timezone}) ·{' '}
                              <strong>{m.status}</strong>
                            </p>
                            {m.agenda && <p className="mt-1 text-xs text-[#737373]">Agenda: {m.agenda}</p>}
                            {m.meeting_link && (
                              <a
                                href={m.meeting_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-block text-xs font-semibold text-[#281058] underline"
                              >
                                Join Meeting Link
                              </a>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await api.respondMeetingFounder(m.id, { status: 'Accepted' });
                                await loadWorkspace();
                              }}
                              className="rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.respondMeetingFounder(m.id, {
                                  status: 'Reschedule Requested',
                                  rescheduleNote: 'Requested alternate slot',
                                });
                                await loadWorkspace();
                              }}
                              className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.respondMeetingFounder(m.id, { status: 'Declined' });
                                await loadWorkspace();
                              }}
                              className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#737373]"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* I. OFFER LETTERS */}
              {activeTab === 'offers' && (
                <div className="space-y-4">
                  {offers.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                      No investment offer letters received yet.
                    </div>
                  ) : (
                    offers.map((o) => (
                      <div key={o.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-[#16140F]">
                              {o.investor_org || o.investor_name} — {o.currency} {o.proposed_amount} (
                              {o.instrument_type})
                            </p>
                            <p className="text-xs text-[#737373]">
                              Status: <strong>{o.status}</strong> · Expires {o.expiry_date} ·
                              Investor Contact: {o.investor_email}
                            </p>
                            <p className="mt-2 text-sm text-[#16140F]/80">{o.terms_and_conditions}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewOfferId((p) => (p === o.id ? null : o.id))
                              }
                              className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold"
                            >
                              {previewOfferId === o.id ? 'Hide PDF' : 'Preview PDF'}
                            </button>
                            <a
                              href={api.getOfferPdfUrl(o.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-semibold"
                            >
                              Download PDF
                            </a>
                          </div>
                        </div>

                        {previewOfferId === o.id && (
                          <iframe
                            title={`Offer PDF Preview ${o.id}`}
                            src={api.getOfferPdfUrl(o.id, true)}
                            className="mt-4 h-[420px] w-full rounded-lg border border-[#EAEAEA]"
                          />
                        )}

                        {o.history?.length > 0 && (
                          <div className="mt-3 text-[11px] text-[#737373]">
                            History:{' '}
                            {o.history.map((h) => `${h.status} (${h.created_at.slice(0, 10)})`).join(' → ')}
                          </div>
                        )}

                        {!['Accepted', 'Declined', 'Withdrawn', 'Expired'].includes(o.status) && (
                          <div className="mt-4 border-t border-[#EAEAEA] pt-3">
                            {acceptingOfferId === o.id ? (
                              <form
                                onSubmit={async (e) => {
                                  e.preventDefault();
                                  await api.respondOfferFounder(o.id, {
                                    action: 'accept',
                                    founderSignatureName: founderSignature,
                                    responseNote: offerResponseNote,
                                  });
                                  setAcceptingOfferId(null);
                                  await loadWorkspace();
                                  notifyUser('Offer proposal accepted.');
                                }}
                                className="space-y-2.5 rounded-lg bg-[#FAFAF8] p-3"
                              >
                                <p className="text-xs font-semibold text-[#16140F]">
                                  Confirm Acceptance (Non-Binding Proposal Sign-off)
                                </p>
                                <input
                                  type="text"
                                  required
                                  value={founderSignature}
                                  onChange={(e) => setFounderSignature(e.target.value)}
                                  placeholder="Type your full name to confirm"
                                  className="w-full rounded border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs"
                                />
                                <input
                                  type="text"
                                  value={offerResponseNote}
                                  onChange={(e) => setOfferResponseNote(e.target.value)}
                                  placeholder="Optional acceptance note"
                                  className="w-full rounded border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="submit"
                                    className="rounded bg-[#138808] px-3.5 py-1.5 text-xs font-semibold text-white"
                                  >
                                    Confirm Acceptance
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setAcceptingOfferId(null)}
                                    className="text-xs text-[#737373]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => setAcceptingOfferId(o.id)}
                                  className="rounded-lg bg-[#138808] px-3.5 py-1.5 text-xs font-semibold text-white"
                                >
                                  Accept Proposal
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await api.respondOfferFounder(o.id, { action: 'decline' });
                                    await loadWorkspace();
                                  }}
                                  className="rounded-lg border border-[#EAEAEA] px-3.5 py-1.5 text-xs font-semibold text-[#737373]"
                                >
                                  Decline
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await api.respondOfferFounder(o.id, {
                                      action: 'clarify',
                                      responseNote: 'Requested clarification on proposed terms.',
                                    });
                                    await loadWorkspace();
                                    notifyUser('Clarification request sent.');
                                  }}
                                  className="rounded-lg border border-[#EAEAEA] px-3.5 py-1.5 text-xs font-semibold"
                                >
                                  Request Clarification
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* J. DOCUMENTS */}
              {activeTab === 'documents' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                    <h3 className="font-serif text-xl text-[#16140F]">Upload Private Document</h3>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <select
                        value={uploadCat}
                        onChange={(e) => setUploadCat(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs font-medium"
                      >
                        {DOCUMENT_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Select &amp; Upload File</span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadDoc(f, uploadCat);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                    <h3 className="font-serif text-xl text-[#16140F]">Private Document Vault</h3>
                    {documents.length === 0 ? (
                      <p className="mt-2 text-sm text-[#737373]">No documents uploaded yet.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-[#EAEAEA]">
                        {documents.map((d) => (
                          <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                            <div>
                              <p className="font-semibold text-[#16140F]">{d.original_name}</p>
                              <p className="text-xs text-[#737373]">
                                {d.category} · {Math.round(d.size_bytes / 1024)} KB · Private RBAC
                              </p>
                            </div>
                            <a
                              href={api.getDocumentUrl(d.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[#281058] hover:text-[#D83290] hover:underline"
                            >
                              Open Securely
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* K. STUDYLF AI */}
              {activeTab === 'ai' && (
                <StudylfAiPanel
                  userRole="founder"
                  aiConfig={workspace?.aiConfig}
                  startups={startup ? [startup] : []}
                  applications={applications}
                  initialStartupId={startup?.id || ''}
                  onRefreshWorkspace={loadWorkspace}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
