import React, { useCallback, useEffect, useState } from 'react';
import indiaMap from '@svg-maps/india';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  Sparkles,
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

  // Startup Profile Form State
  const [form, setForm] = useState({
    name: '',
    logoUrl: '',
    description: '',
    website: '',
    industry: STARTUP_CATEGORIES[0],
    stateId: 'ka',
    stateName: 'Karnataka',
    headquarters: '',
    foundingYear: '2024',
    founderDetails: user?.full_name || '',
    teamMembersText: '',
    businessModel: '',
    productInfo: '',
    traction: '',
    fundingStage: 'Seed',
    fundingRequirements: '',
  });

  // Apply to investor modal inline state
  const [applyingInvestorId, setApplyingInvestorId] = useState('');
  const [pitchNote, setPitchNote] = useState('');

  // Grant application state
  const [applyingGrantId, setApplyingGrantId] = useState('');
  const [grantStatement, setGrantStatement] = useState('');

  // Assignment submission state
  const [asgNotesMap, setAsgNotesMap] = useState({});
  const [asgDocMap, setAsgDocMap] = useState({});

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
          description: data.startup.description || '',
          website: data.startup.website || '',
          industry: data.startup.industry || STARTUP_CATEGORIES[0],
          stateId: data.startup.stateId || 'ka',
          stateName: data.startup.stateName || 'Karnataka',
          headquarters: data.startup.headquarters || '',
          foundingYear: String(data.startup.foundingYear || '2024'),
          founderDetails: data.startup.founders || user?.full_name || '',
          teamMembersText: (data.startup.teamMembers || []).join(', '),
          businessModel: data.startup.businessModel || '',
          productInfo: data.startup.productInfo || '',
          traction: data.startup.traction || '',
          fundingStage: data.startup.fundingStage || 'Seed',
          fundingRequirements: data.startup.fundingRequirements || '',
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
    setTimeout(() => setFeedback(''), 5000);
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
      notifyUser('Startup profile saved cleanly.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUploadDoc = async (file, category, onDone) => {
    try {
      const uploaded = await api.uploadDocument(file, category);
      if (category === 'pitch_deck') {
        await api.saveFounderStartup({
          ...form,
          pitchDeckDocId: uploaded.id,
        });
      } else if (category === 'financials') {
        await api.saveFounderStartup({
          ...form,
          financialDocId: uploaded.id,
        });
      }
      onDone?.(uploaded);
      await loadWorkspace();
      notifyUser(`Uploaded ${uploaded.originalName}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const startup = workspace?.startup || null;
  const applications = workspace?.applications || [];
  const grantApplications = workspace?.grantApplications || [];
  const assignments = workspace?.assignments || [];
  const meetings = workspace?.meetings || [];
  const offers = workspace?.offers || [];
  const documents = workspace?.documents || [];

  const grants = opportunities?.grants || [];
  const investors = opportunities?.investors || [];
  const mentors = opportunities?.mentors || [];
  const experts = opportunities?.experts || [];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#16140F]">
      <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden rounded-full border border-[#F26522]/30 bg-[#F26522]/10 px-2.5 py-0.5 text-xs font-semibold text-[#b5440f] sm:inline-block">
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
              <span>Public Site</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#737373] hover:text-[#F26522]"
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
              <p className="text-xs text-[#737373]">{startup?.name || 'Founder Account'}</p>
            </div>
            <nav className="flex flex-wrap gap-1 lg:flex-col">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'bg-[#16140F] text-white'
                        : 'text-[#16140F]/80 hover:bg-[#F5F5F0]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#F26522]' : 'text-[#737373]'}`} />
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
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-[#EAEAEA] bg-white p-8 text-sm text-[#737373]">
              Loading founder workspace...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { label: 'Investor Apps', value: applications.length },
                      { label: 'Assignments', value: assignments.length },
                      { label: 'Meetings', value: meetings.length },
                      { label: 'Offer Letters', value: offers.length },
                    ].map((k) => (
                      <div key={k.label} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <p className="text-xs font-semibold text-[#737373] uppercase">{k.label}</p>
                        <p className="mt-1 font-sans text-2xl font-bold text-[#16140F] tabular-nums">
                          {k.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
                    <h2 className="font-serif text-2xl text-[#000000]">
                      {startup?.name || 'Complete Your Startup Profile'}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#737373]">
                      {startup?.description ||
                        'Fill out your startup profile, pitch deck, and funding requirements to apply to investors.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="rounded-lg bg-[#16140F] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Edit Startup Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('investors')}
                        className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Discover &amp; Apply to Investors
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-6"
                >
                  <h2 className="font-serif text-2xl text-[#000000]">My Startup Profile</h2>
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
                        Founding Year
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

                  <div>
                    <label className="block text-xs font-semibold text-[#737373] uppercase">
                      Description *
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
                        Traction
                      </label>
                      <input
                        type="text"
                        value={form.traction}
                        onChange={(e) => setForm((f) => ({ ...f, traction: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#737373] uppercase">
                      Funding Requirements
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

                  <div className="grid grid-cols-1 gap-4 border-t border-[#EAEAEA] pt-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Upload Pitch Deck (PDF)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadDoc(f, 'pitch_deck');
                        }}
                        className="mt-1 w-full text-xs text-[#737373]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Upload Financial Documents
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.xlsx,.csv,.docx"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadDoc(f, 'financials');
                        }}
                        className="mt-1 w-full text-xs text-[#737373]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="rounded-lg bg-[#F26522] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#dc5617]"
                  >
                    Save Startup Profile
                  </button>
                </form>
              )}

              {activeTab === 'applications' && (
                <div className="space-y-3">
                  {applications.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                      No applications submitted yet. Visit the Investors tab to apply.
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
                          <span className="rounded-full bg-[#F5F5F0] px-3 py-1 text-xs font-semibold text-[#16140F]">
                            {a.status}
                          </span>
                        </div>
                        {a.decision_reason && (
                          <p className="mt-2 rounded-lg bg-[#FAFAF8] p-2.5 text-xs text-[#16140F]">
                            <strong>Investor Note:</strong> {a.decision_reason}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'investors' && (
                <div className="space-y-4">
                  {investors.map((inv) => (
                    <div key={inv.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-[#16140F]">
                            {inv.organization || inv.name}
                          </h3>
                          <p className="text-xs text-[#737373]">
                            {inv.investorType} · {inv.location} · Focus:{' '}
                            {(inv.preferredIndustries || []).join(', ')}
                          </p>
                          <p className="mt-2 text-sm text-[#737373]">
                            {inv.investmentPreferences || inv.portfolioInfo}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setApplyingInvestorId(inv.id)}
                          className="rounded-lg bg-[#F26522] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Apply to Investor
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
                              notifyUser('Application submitted to investor.');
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
                            placeholder="Write a brief pitch note highlighting why your startup matches this investor..."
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

              {activeTab === 'grants' && (
                <div className="space-y-4">
                  {grants.map((g) => (
                    <div key={g.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#F26522]">{g.grant_type}</p>
                          <h3 className="mt-0.5 font-bold text-[#16140F]">{g.title}</h3>
                          <p className="text-xs text-[#737373]">
                            {g.provider} · Deadline: {g.deadline}
                          </p>
                          <p className="mt-2 text-sm text-[#737373]">{g.eligibility}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setApplyingGrantId(g.id)}
                          className="rounded-lg bg-[#16140F] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Apply
                        </button>
                      </div>

                      {applyingGrantId === g.id && (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                              await api.applyToGrant(g.id, { statement: grantStatement });
                              setGrantStatement('');
                              setApplyingGrantId('');
                              await loadWorkspace();
                              notifyUser('Grant application submitted.');
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                          className="mt-4 space-y-2.5 border-t border-[#EAEAEA] pt-3"
                        >
                          <textarea
                            rows={2}
                            required
                            value={grantStatement}
                            onChange={(e) => setGrantStatement(e.target.value)}
                            placeholder="Explain eligibility and how grant support will advance your prototype/commercialization..."
                            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-[#F26522] px-4 py-1.5 text-xs font-semibold text-white"
                          >
                            Submit Grant Application
                          </button>
                        </form>
                      )}
                    </div>
                  ))}

                  {grantApplications.length > 0 && (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="font-serif text-xl text-[#16140F]">
                        Your Grant Applications
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm">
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

              {activeTab === 'network' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[
                    ...mentors.map((m) => ({ ...m, _type: 'mentor' })),
                    ...experts.map((e) => ({ ...e, _type: 'expert' })),
                  ].map((person) => (
                    <div key={person.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <span className="rounded bg-[#F5F5F0] px-2 py-0.5 text-[11px] font-semibold uppercase">
                        {person._type} {person.category ? `· ${person.category}` : ''}
                      </span>
                      <h4 className="mt-2 font-bold text-[#16140F]">{person.name}</h4>
                      <p className="text-xs text-[#737373]">{person.expertise}</p>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.requestNetworkSession({
                            targetType: person._type,
                            targetId: person.id,
                            topic: `Advisory session requested by ${startup?.name || user.full_name}`,
                            preferredTime: person.availability,
                          });
                          await loadWorkspace();
                          notifyUser(`Session requested with ${person.name}.`);
                        }}
                        className="mt-3 rounded-lg bg-[#16140F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#F26522]"
                      >
                        Request Session
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'assignments' && (
                <div className="space-y-4">
                  {assignments.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                      No investor assignments yet.
                    </div>
                  ) : (
                    assignments.map((asg) => (
                      <div key={asg.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-[#16140F]">{asg.title}</h4>
                            <p className="text-xs text-[#737373]">
                              From {asg.investor_org || asg.investor_name} · Due {asg.due_date}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-xs font-semibold">
                            {asg.status}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[#737373]">{asg.description}</p>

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
                            placeholder="Write submission notes..."
                            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <input
                              type="file"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const up = await api.uploadDocument(f, 'assignment_submission');
                                setAsgDocMap((prev) => ({ ...prev, [asg.id]: up.id }));
                                notifyUser(`Attached ${up.originalName}`);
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
                                notifyUser('Assignment work submitted.');
                              }}
                              className="rounded-lg bg-[#F26522] px-4 py-1.5 text-xs font-semibold text-white"
                            >
                              Submit Assignment
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'meetings' && (
                <div className="space-y-3">
                  {meetings.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                      No meetings scheduled yet.
                    </div>
                  ) : (
                    meetings.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                      >
                        <div>
                          <p className="font-bold text-[#16140F]">{m.title}</p>
                          <p className="text-xs text-[#737373]">
                            {m.investor_org || m.investor_name} · {m.scheduled_at} · Status:{' '}
                            <strong>{m.status}</strong>
                          </p>
                          {m.meeting_link && (
                            <a
                              href={m.meeting_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-block text-xs font-semibold text-[#F26522] underline"
                            >
                              Open Meeting Link
                            </a>
                          )}
                        </div>
                        <div className="flex gap-2">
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
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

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
                              {o.investor_org || o.investor_name} — {o.proposed_amount}
                            </p>
                            <p className="text-xs text-[#737373]">
                              Status: <strong>{o.status}</strong> · Expires {o.expiry_date}
                            </p>
                            <p className="mt-2 text-sm text-[#16140F]/80">
                              {o.terms_and_conditions}
                            </p>
                          </div>
                          <a
                            href={api.getOfferPdfUrl(o.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F]"
                          >
                            Download Offer PDF
                          </a>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EAEAEA] pt-3">
                          <button
                            type="button"
                            onClick={async () => {
                              await api.respondOfferFounder(o.id, { action: 'accept' });
                              await loadWorkspace();
                              notifyUser('Offer accepted.');
                            }}
                            className="rounded-lg bg-[#138808] px-3.5 py-1.5 text-xs font-semibold text-white"
                          >
                            Accept Offer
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
                                responseNote: 'Clarification requested on terms.',
                              });
                              await loadWorkspace();
                              notifyUser('Clarification request sent to investor.');
                            }}
                            className="rounded-lg border border-[#EAEAEA] px-3.5 py-1.5 text-xs font-semibold"
                          >
                            Request Clarification
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                  <h3 className="font-serif text-xl text-[#16140F]">Uploaded Documents</h3>
                  {documents.length === 0 ? (
                    <p className="mt-2 text-sm text-[#737373]">No documents uploaded yet.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-[#EAEAEA]">
                      {documents.map((d) => (
                        <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                          <div>
                            <p className="font-semibold text-[#16140F]">{d.original_name}</p>
                            <p className="text-xs text-[#737373]">
                              {d.category} · {Math.round(d.size_bytes / 1024)} KB
                            </p>
                          </div>
                          <a
                            href={api.getDocumentUrl(d.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#F26522] hover:underline"
                          >
                            Open File
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {activeTab === 'ai' && (
                <StudylfAiPanel
                  userRole="founder"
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
