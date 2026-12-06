import React, { useCallback, useEffect, useState } from 'react';
import indiaMap from '@svg-maps/india';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';
import { STARTUP_CATEGORIES } from '../../data/ecosystemData';
import { BrandLogo } from '../BrandLogo';
import { StartupLogo } from '../StartupLogo';
import { StudylfAiPanel } from './StudylfAiPanel';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'applications', label: 'Startup Applications', icon: Inbox },
  { id: 'discovery', label: 'Startup Discovery', icon: Compass },
  { id: 'shortlists', label: 'Shortlists', icon: Bookmark },
  { id: 'offers', label: 'Offer Letters', icon: FileText },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'meetings', label: 'Meetings', icon: Calendar },
  { id: 'ai', label: 'STUDYLF AI', icon: Sparkles },
];

const APP_STATUSES = [
  'Received',
  'Under Review',
  'Shortlisted',
  'Meeting Scheduled',
  'Due Diligence',
  'Offer Sent',
  'Accepted',
  'Rejected',
  'Withdrawn',
];

export function InvestorWorkspace({ user, onCloseWorkspace, onSignOut, onViewStartup }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Startup Applications State
  const [selectedAppId, setSelectedAppId] = useState('');
  const [appStatusInput, setAppStatusInput] = useState('');
  const [decisionReason, setDecisionReason] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [infoRequestMsg, setInfoRequestMsg] = useState('');
  const [newTagInput, setNewTagInput] = useState('');

  // Discovery Database Query State
  const [discFilters, setDiscFilters] = useState({
    q: '',
    industry: 'All',
    subIndustry: '',
    stateId: '',
    city: '',
    stage: 'All Stages',
    businessModel: '',
    b2bB2c: '',
    foundedYear: '',
    dpiit: '',
    revenueRange: '',
    fundingReq: '',
    techCategory: '',
    sort: 'popular',
    page: 1,
  });
  const [discResults, setDiscResults] = useState({ total: 0, startups: [] });
  const [discLoading, setDiscLoading] = useState(false);

  // Shortlists State
  const [newShortlistName, setNewShortlistName] = useState('');
  const [shortlistFilter, setShortlistFilter] = useState('');
  const [shortlistSort, setShortlistSort] = useState('added');
  const [compareIds, setCompareIds] = useState([]);

  // Offer Builder State
  const [offerAppId, setOfferAppId] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [proposedAmount, setProposedAmount] = useState('');
  const [valuation, setValuation] = useState('');
  const [instrumentType, setInstrumentType] = useState('CCPS');
  const [equityTerms, setEquityTerms] = useState('');
  const [terms, setTerms] = useState('');
  const [additionalConditions, setAdditionalConditions] = useState('');
  const [investorLegalDetails, setInvestorLegalDetails] = useState('');
  const [startupLegalDetails, setStartupLegalDetails] = useState('');
  const [recipientEmailOverride, setRecipientEmailOverride] = useState('');
  const [expiryDate, setExpiryDate] = useState(
    new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10)
  );
  const [signatureName, setSignatureName] = useState(user?.full_name || '');
  const [confirmOfferSend, setConfirmOfferSend] = useState(false);
  const [offerAttachmentId, setOfferAttachmentId] = useState(null);
  const [showOfferPreview, setShowOfferPreview] = useState(false);

  // Assignments State
  const [asgAppId, setAsgAppId] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgInstructions, setAsgInstructions] = useState('');
  const [asgRequirements, setAsgRequirements] = useState('');
  const [asgPriority, setAsgPriority] = useState('Medium');
  const [asgDueDate, setAsgDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [asgAttachId, setAsgAttachId] = useState(null);
  const [reviewCommentsMap, setReviewCommentsMap] = useState({});
  const [commentInputMap, setCommentInputMap] = useState({});

  // Meetings State
  const [mtgAppId, setMtgAppId] = useState('');
  const [mtgTitle, setMtgTitle] = useState('');
  const [mtgAgenda, setMtgAgenda] = useState('');
  const [mtgDesc, setMtgDesc] = useState('');
  const [mtgScheduledAt, setMtgScheduledAt] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16)
  );
  const [mtgTimezone, setMtgTimezone] = useState('Asia/Kolkata (IST)');
  const [mtgDuration, setMtgDuration] = useState('30');
  const [mtgLink, setMtgLink] = useState('');
  const [mtgSyncCalendar, setMtgSyncCalendar] = useState(false);
  const [mtgNotesMap, setMtgNotesMap] = useState({});

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getInvestorWorkspace();
      setWorkspace(data);
      if (data.applications?.length > 0) {
        const first = data.applications[0];
        setSelectedAppId((prev) => prev || first.id);
        setOfferAppId((prev) => prev || first.id);
        setAsgAppId((prev) => prev || first.id);
        setMtgAppId((prev) => prev || first.id);
        setRecipientEmailOverride((prev) => prev || first.founder_email || '');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const runDiscoveryQuery = useCallback(async (filtersObj = discFilters) => {
    setDiscLoading(true);
    try {
      const res = await api.getStartups({ ...filtersObj, limit: 12 });
      setDiscResults({ total: res.total || 0, startups: res.startups || [] });
    } catch (err) {
      setError(err.message);
    } finally {
      setDiscLoading(false);
    }
  }, [discFilters]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    if (activeTab === 'discovery') {
      runDiscoveryQuery(discFilters);
    }
  }, [activeTab, discFilters.page, discFilters.sort]);

  const applications = workspace?.applications || [];
  const shortlists = workspace?.shortlists || [];
  const offers = workspace?.offers || [];
  const assignments = workspace?.assignments || [];
  const meetings = workspace?.meetings || [];
  const notifications = workspace?.notifications || [];
  const overview = workspace?.overview || {};
  const recentActivity = workspace?.recentActivity || [];

  const activeApp = applications.find((a) => a.id === selectedAppId) || applications[0] || null;

  useEffect(() => {
    if (activeApp) {
      setAppStatusInput(activeApp.status);
      setDecisionReason(activeApp.decision_reason || '');
      setInternalNotes(activeApp.internal_notes || '');
    }
  }, [activeApp?.id]);

  const notifyUser = (msg) => {
    setFeedback(msg);
    setError('');
    setTimeout(() => setFeedback(''), 5500);
  };

  const handleSaveAppReview = async (e) => {
    e.preventDefault();
    if (!activeApp) return;
    try {
      await api.updateApplicationStatus(activeApp.id, {
        status: appStatusInput,
        decisionReason,
        internalNotes,
      });
      await loadWorkspace();
      notifyUser('Application status & notes saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRequestInfo = async (e) => {
    e.preventDefault();
    if (!activeApp || !infoRequestMsg.trim()) return;
    try {
      await api.requestApplicationInfo(activeApp.id, infoRequestMsg.trim());
      setInfoRequestMsg('');
      await loadWorkspace();
      notifyUser('Information request sent to founder.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateOffer = async (sendNow) => {
    setError('');
    try {
      const res = await api.createOffer({
        applicationId: offerAppId,
        currency,
        proposedAmount,
        valuation,
        instrumentType,
        equityTerms,
        termsAndConditions: terms,
        additionalConditions,
        investorLegalDetails,
        startupLegalDetails,
        recipientEmailOverride,
        attachmentDocId: offerAttachmentId,
        expiryDate,
        signatureName,
        confirmSend: sendNow,
      });
      await loadWorkspace();
      if (sendNow && res.emailResult && !res.emailResult.sent) {
        setError(
          `Offer delivered to founder's STUDYLF Workspace (external email NOT sent: ${res.emailResult.error}). Downloadable PDF is ready.`
        );
      } else {
        notifyUser(
          sendNow
            ? 'Offer letter generated and sent via email provider.'
            : 'Offer letter saved as Draft. PDF ready.'
        );
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const savedStartupIds = shortlists.flatMap((sl) => sl.items.map((i) => i.id));
  const handleToggleShortlistPrimary = async (startupId) => {
    try {
      let targetSl = shortlists[0];
      if (!targetSl) targetSl = await api.createShortlist('Primary Watchlist');
      const exists = targetSl.items?.some((i) => i.id === startupId);
      if (exists) await api.removeShortlistItem(targetSl.id, startupId);
      else await api.addShortlistItems(targetSl.id, { startupId });
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  const nowIso = new Date().toISOString().slice(0, 16);
  const upcomingMeetings = meetings.filter(
    (m) => m.scheduled_at >= nowIso && !['Cancelled', 'Declined', 'Completed'].includes(m.status)
  );
  const pastMeetings = meetings.filter((m) => !upcomingMeetings.includes(m));

  const allShortlistStartups = Array.from(
    new Map(shortlists.flatMap((sl) => sl.items).map((s) => [s.id, s])).values()
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#16140F]">
      <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden rounded-full border border-[#138808]/25 bg-[#138808]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0f6806] sm:inline-block">
              Investor Workspace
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
                {workspace?.profile?.organization || 'Investor Account'}
              </p>
            </div>
            <nav className="flex flex-wrap gap-1 lg:flex-col" aria-label="Investor Workspace Navigation">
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
                  <div>
                    <h1 className="font-serif text-2xl text-[#000000] sm:text-3xl">
                      Investor Overview
                    </h1>
                    <p className="mt-1 text-sm text-[#737373]">
                      Live metrics calculated from applications, shortlists, meetings, and offers
                      belonging to your investor account.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                    {[
                      { label: 'Applications Received', value: overview.totalApplications ?? 0 },
                      { label: 'Awaiting Review', value: overview.awaitingReview ?? 0 },
                      { label: 'Shortlisted Startups', value: overview.shortlistedStartups ?? 0 },
                      { label: 'Meetings Scheduled', value: overview.meetingsScheduled ?? 0 },
                      { label: 'Offers Sent', value: overview.offersSent ?? 0 },
                      { label: 'Offers Accepted', value: overview.offersAccepted ?? 0 },
                      { label: 'Pending Founder Replies', value: overview.pendingFounderResponses ?? 0 },
                    ].map((kpi) => (
                      <div key={kpi.label} className="rounded-xl border border-[#EAEAEA] bg-white p-4">
                        <p className="text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
                          {kpi.label}
                        </p>
                        <p className="mt-1 font-sans text-2xl font-bold text-[#16140F] tabular-nums">
                          {kpi.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                        <h3 className="text-sm font-bold text-[#16140F]">Recent Applications</h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('applications')}
                          className="text-xs font-semibold text-[#281058] hover:text-[#D83290] hover:underline"
                        >
                          Open Pipeline
                        </button>
                      </div>
                      {applications.length === 0 ? (
                        <p className="mt-3 text-sm text-[#737373]">
                          No applications submitted to your fund yet.
                        </p>
                      ) : (
                        <ul className="mt-3 divide-y divide-[#EAEAEA] text-sm">
                          {applications.slice(0, 4).map((a) => (
                            <li key={a.id} className="flex items-center justify-between py-2.5">
                              <div>
                                <p className="font-semibold text-[#16140F]">{a.startup_name}</p>
                                <p className="text-xs text-[#737373]">
                                  {a.startup_industry} · {a.startup_hq}
                                </p>
                              </div>
                              <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-xs font-semibold">
                                {a.status}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                        <h3 className="text-sm font-bold text-[#16140F]">Upcoming Meetings</h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('meetings')}
                          className="text-xs font-semibold text-[#281058] hover:text-[#D83290] hover:underline"
                        >
                          Manage
                        </button>
                      </div>
                      {upcomingMeetings.length === 0 ? (
                        <p className="mt-3 text-sm text-[#737373]">No upcoming meetings scheduled.</p>
                      ) : (
                        <ul className="mt-3 divide-y divide-[#EAEAEA] text-sm">
                          {upcomingMeetings.slice(0, 4).map((m) => (
                            <li key={m.id} className="py-2.5">
                              <p className="font-semibold text-[#16140F]">{m.title}</p>
                              <p className="text-xs text-[#737373]">
                                {m.startup_name} · {m.scheduled_at} ({m.status})
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Integration Status + Activity + Notifications */}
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
                      <h3 className="border-b border-[#EAEAEA] pb-3 text-sm font-bold text-[#16140F]">
                        Recent Activity &amp; Integrations
                      </h3>
                      <div className="mt-3 space-y-2 text-xs text-[#737373]">
                        <p>
                          <strong className="text-[#16140F]">Email Provider:</strong>{' '}
                          {workspace?.emailConfig?.configured
                            ? `Configured (${workspace.emailConfig.provider})`
                            : 'Not configured (SMTP / Resend API key required)'}
                        </p>
                        <p>
                          <strong className="text-[#16140F]">STUDYLF AI:</strong>{' '}
                          {workspace?.aiConfig?.configured
                            ? `Connected (${workspace.aiConfig.provider})`
                            : 'Not configured (GEMINI_API_KEY / OPENAI_API_KEY required)'}
                        </p>
                        <p>
                          <strong className="text-[#16140F]">Google Calendar:</strong>{' '}
                          {workspace?.calendarConfig?.configured
                            ? 'Authorized'
                            : 'Not configured'}
                        </p>
                      </div>
                      {recentActivity.length > 0 && (
                        <ul className="mt-3 space-y-1.5 border-t border-[#EAEAEA] pt-3 text-xs text-[#737373]">
                          {recentActivity.slice(0, 4).map((act) => (
                            <li key={act.id}>
                              <strong className="text-[#16140F]">{act.action}:</strong> {act.details}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* B. STARTUP APPLICATIONS */}
              {activeTab === 'applications' && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-5">
                    {applications.length === 0 ? (
                      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                        No startup applications have been submitted to your account yet.
                      </div>
                    ) : (
                      applications.map((appItem) => (
                        <button
                          key={appItem.id}
                          type="button"
                          onClick={() => setSelectedAppId(appItem.id)}
                          className={`w-full rounded-xl border p-4 text-left transition-colors ${
                            activeApp?.id === appItem.id
                              ? 'border-[#D83290] bg-[#FDF2F8]/45 shadow-xs'
                              : 'border-[#EAEAEA] bg-white hover:border-[#281058]/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-[#16140F]">{appItem.startup_name}</p>
                            <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-[11px] font-semibold">
                              {appItem.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#737373]">
                            {appItem.startup_industry} · {appItem.startup_hq} · {appItem.founder_name}
                          </p>
                        </button>
                      ))
                    )}
                  </div>

                  {activeApp && (
                    <div className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 lg:col-span-7">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] pb-4">
                        <div>
                          <h2 className="font-serif text-2xl text-[#000000]">
                            {activeApp.startup_name}
                          </h2>
                          <p className="text-xs font-medium text-[#737373]">
                            Founder: {activeApp.founder_name} ({activeApp.founder_email}
                            {activeApp.founder_phone ? ` · ${activeApp.founder_phone}` : ''})
                          </p>
                          <p className="mt-0.5 text-xs text-[#737373]">
                            {activeApp.startup_industry}
                            {activeApp.startup_sub_industry ? ` (${activeApp.startup_sub_industry})` : ''} ·{' '}
                            {activeApp.startup_hq}, {activeApp.startup_state} · {activeApp.startup_stage}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleShortlistPrimary(activeApp.startup_id)}
                            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F]"
                          >
                            {savedStartupIds.includes(activeApp.startup_id)
                              ? 'Remove from Watchlist'
                              : 'Add to Shortlist'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMtgAppId(activeApp.id);
                              setMtgTitle(`Diligence Call — ${activeApp.startup_name}`);
                              setActiveTab('meetings');
                            }}
                            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F]"
                          >
                            Schedule Meeting
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('ai')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#FDF2F8] px-3 py-1.5 text-xs font-semibold text-[#D83290] hover:bg-[#D83290]/15"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>AI Analysis</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#16140F]/85">
                        {activeApp.startup_description}
                      </p>

                      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-4 text-xs sm:grid-cols-2">
                        <p>
                          <strong>Business Model:</strong> {activeApp.startup_business_model || 'Not disclosed'}
                        </p>
                        <p>
                          <strong>Funding Requirement:</strong> {activeApp.startup_funding_req || 'Not disclosed'}
                        </p>
                        <p>
                          <strong>Traction / Revenue:</strong>{' '}
                          {activeApp.startup_revenue_range || activeApp.startup_traction || 'Not disclosed'}
                        </p>
                        <p>
                          <strong>DPIIT Status:</strong>{' '}
                          {activeApp.startup_dpiit ? 'DPIIT Recognized' : 'Not disclosed'}
                        </p>
                      </div>

                      {activeApp.pitch_note && (
                        <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-xs">
                          <strong>Founder Pitch Message:</strong> {activeApp.pitch_note}
                        </div>
                      )}

                      {activeApp.founder_response_message && (
                        <div className="rounded-lg border border-[#138808]/30 bg-[#138808]/8 p-3 text-xs text-[#0f6806]">
                          <strong>Founder Reply to Info Request:</strong>{' '}
                          {activeApp.founder_response_message}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-3 text-xs">
                        {(activeApp.pitch_deck_doc_id || activeApp.startup_pitch_deck_id) && (
                          <a
                            href={api.getDocumentUrl(
                              activeApp.pitch_deck_doc_id || activeApp.startup_pitch_deck_id
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#281058] hover:text-[#D83290] hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Review Pitch Deck</span>
                          </a>
                        )}
                        {activeApp.startup_financial_doc_id && (
                          <a
                            href={api.getDocumentUrl(activeApp.startup_financial_doc_id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#138808] hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Review Financials</span>
                          </a>
                        )}
                      </div>

                      {/* Tags */}
                      <div>
                        <p className="text-xs font-semibold text-[#737373] uppercase">Review Tags</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(activeApp.tags || []).map((t) => (
                            <span
                              key={t.id}
                              className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-0.5 text-xs font-medium"
                            >
                              <span>{t.tag}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.deleteTag(t.id);
                                  await loadWorkspace();
                                }}
                                className="text-[#737373] hover:text-[#D83290]"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (!newTagInput.trim()) return;
                            await api.createTag({
                              startupId: activeApp.startup_id,
                              applicationId: activeApp.id,
                              tag: newTagInput.trim(),
                              source: 'manual',
                              approved: 1,
                            });
                            setNewTagInput('');
                            await loadWorkspace();
                          }}
                          className="mt-2 flex gap-2"
                        >
                          <input
                            type="text"
                            value={newTagInput}
                            onChange={(e) => setNewTagInput(e.target.value)}
                            placeholder="Add tag..."
                            className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-[#16140F] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Add Tag
                          </button>
                        </form>
                      </div>

                      {/* Request Additional Information */}
                      <form onSubmit={handleRequestInfo} className="space-y-2 border-t border-[#EAEAEA] pt-4">
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Request Additional Information from Founder
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={infoRequestMsg}
                            onChange={(e) => setInfoRequestMsg(e.target.value)}
                            placeholder="Ask for updated cohort retention, cap table, or compliance docs..."
                            className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs"
                          />
                          <button
                            type="submit"
                            className="rounded-lg border border-[#16140F] px-3 py-2 text-xs font-semibold text-[#16140F]"
                          >
                            Send Request
                          </button>
                        </div>
                      </form>

                      {/* Status & Decision Form */}
                      <form onSubmit={handleSaveAppReview} className="space-y-3 border-t border-[#EAEAEA] pt-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-[#737373] uppercase">
                              Application Status
                            </label>
                            <select
                              value={appStatusInput}
                              onChange={(e) => setAppStatusInput(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm font-medium"
                            >
                              {APP_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#737373] uppercase">
                              Decision Reason (Required for Accept/Reject)
                            </label>
                            <input
                              type="text"
                              value={decisionReason}
                              onChange={(e) => setDecisionReason(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#737373] uppercase">
                            Private Internal Notes
                          </label>
                          <textarea
                            rows={2}
                            value={internalNotes}
                            onChange={(e) => setInternalNotes(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                          />
                        </div>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                        >
                          Save Status &amp; Notes
                        </button>
                      </form>

                      {/* Application History */}
                      {activeApp.history?.length > 0 && (
                        <div className="border-t border-[#EAEAEA] pt-4">
                          <h4 className="text-xs font-semibold text-[#737373] uppercase">
                            Application History
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-xs text-[#737373]">
                            {activeApp.history.map((h) => (
                              <li key={h.id}>
                                <strong className="text-[#16140F]">{h.action}</strong> ({h.created_at.slice(0, 16)}):{' '}
                                {h.details}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* C. STARTUP DISCOVERY */}
              {activeTab === 'discovery' && (
                <div className="space-y-5">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const next = { ...discFilters, page: 1 };
                      setDiscFilters(next);
                      runDiscoveryQuery(next);
                    }}
                    className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                        <input
                          type="text"
                          value={discFilters.q}
                          onChange={(e) => setDiscFilters((f) => ({ ...f, q: e.target.value }))}
                          placeholder="Keywords, startup name, founder, or sector..."
                          className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] py-2 pr-3 pl-9 text-sm"
                        />
                      </div>
                      <select
                        value={discFilters.industry}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, industry: e.target.value }))}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        <option value="All">All Industries</option>
                        {STARTUP_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <select
                        value={discFilters.stateId}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, stateId: e.target.value }))}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      >
                        <option value="">All States</option>
                        {indiaMap.locations
                          .slice()
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((loc) => (
                            <option key={loc.id} value={loc.id}>
                              {loc.name}
                            </option>
                          ))}
                      </select>
                      <input
                        type="text"
                        value={discFilters.city}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, city: e.target.value }))}
                        placeholder="City"
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      />
                      <select
                        value={discFilters.stage}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, stage: e.target.value }))}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      >
                        {['All Stages', 'Pre-Seed', 'Seed', 'Series A', 'Growth / Public'].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <select
                        value={discFilters.b2bB2c}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, b2bB2c: e.target.value }))}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      >
                        <option value="">B2B / B2C</option>
                        <option value="B2B">B2B</option>
                        <option value="B2C">B2C</option>
                        <option value="B2B2C">B2B2C</option>
                      </select>
                      <input
                        type="text"
                        value={discFilters.subIndustry}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, subIndustry: e.target.value }))}
                        placeholder="Sub-industry"
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={discFilters.businessModel}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, businessModel: e.target.value }))}
                        placeholder="Business model"
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={discFilters.foundedYear}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, foundedYear: e.target.value }))}
                        placeholder="Founded year"
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      />
                      <select
                        value={discFilters.dpiit}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, dpiit: e.target.value }))}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-2 text-xs"
                      >
                        <option value="">DPIIT Status (Any)</option>
                        <option value="true">DPIIT Recognized Only</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <select
                        value={discFilters.sort}
                        onChange={(e) => setDiscFilters((f) => ({ ...f, sort: e.target.value }))}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-medium"
                      >
                        <option value="popular">Sort: Prominence</option>
                        <option value="newest">Sort: Recently Added</option>
                        <option value="name">Sort: Name A–Z</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                      >
                        {discLoading ? 'Filtering...' : 'Apply Filters'}
                      </button>
                    </div>
                  </form>

                  {discResults.startups.length === 0 ? (
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-10 text-center">
                      <p className="font-serif text-xl text-[#16140F]">No verified records match</p>
                      <p className="mt-1 text-sm text-[#737373]">
                        Adjust your filters or clear search keywords.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {discResults.startups.map((st) => (
                        <div
                          key={st.id}
                          className="flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-white p-5"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <StartupLogo startup={st} size="sm" />
                                <div>
                                  <h3 className="font-bold text-[#16140F]">{st.name}</h3>
                                  <p className="text-xs text-[#737373]">
                                    {st.industry} · {st.location} · {st.fundingStage || 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                  st.isVerified
                                    ? 'bg-[#138808]/10 text-[#0f6806]'
                                    : 'bg-[#F5F5F0] text-[#737373]'
                                }`}
                              >
                                <ShieldCheck className="h-3 w-3" />
                                {st.verificationStatus}
                              </span>
                            </div>

                            <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#737373]">
                              {st.shortDescription}
                            </p>

                            <div className="mt-3 space-y-1 text-[11px] text-[#737373]">
                              {st.fundingRequirements && (
                                <p>
                                  <strong className="text-[#16140F]">Funding Ask:</strong>{' '}
                                  {st.fundingRequirements}
                                </p>
                              )}
                              <p>
                                <strong className="text-[#16140F]">Source:</strong> {st.sourceName}
                                {st.lastVerifiedAt ? ` · Verified ${st.lastVerifiedAt}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAEAEA] pt-3">
                            {st.website && (
                              <a
                                href={st.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#737373] hover:text-[#281058]"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>Website</span>
                              </a>
                            )}
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleShortlistPrimary(st.id)}
                                className="rounded-lg border border-[#EAEAEA] px-2.5 py-1 text-xs font-semibold text-[#16140F] hover:border-[#281058] hover:text-[#281058]"
                              >
                                {savedStartupIds.includes(st.id) ? 'Shortlisted' : '+ Shortlist'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onViewStartup(st)}
                                className="rounded-lg bg-[#16140F] px-2.5 py-1 text-xs font-semibold text-white"
                              >
                                Profile
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {discResults.total > 12 && (
                    <div className="flex items-center justify-between pt-2 text-xs text-[#737373]">
                      <span>
                        Page {discFilters.page} of {Math.ceil(discResults.total / 12)} ({discResults.total}{' '}
                        total)
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={discFilters.page <= 1}
                          onClick={() => setDiscFilters((f) => ({ ...f, page: f.page - 1 }))}
                          className="rounded border border-[#EAEAEA] bg-white px-3 py-1 disabled:opacity-40"
                        >
                          Prev
                        </button>
                        <button
                          type="button"
                          disabled={discFilters.page >= Math.ceil(discResults.total / 12)}
                          onClick={() => setDiscFilters((f) => ({ ...f, page: f.page + 1 }))}
                          className="rounded border border-[#EAEAEA] bg-white px-3 py-1 disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* D. SHORTLISTS */}
              {activeTab === 'shortlists' && (
                <div className="space-y-5">
                  <div className="flex flex-col gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4 sm:flex-row">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!newShortlistName.trim()) return;
                        await api.createShortlist(newShortlistName.trim());
                        setNewShortlistName('');
                        await loadWorkspace();
                      }}
                      className="flex flex-1 gap-2"
                    >
                      <input
                        type="text"
                        value={newShortlistName}
                        onChange={(e) => setNewShortlistName(e.target.value)}
                        placeholder="Create named shortlist (e.g., Q4 DeepTech Cohort)..."
                        className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#16140F] px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Create</span>
                      </button>
                    </form>
                    <input
                      type="text"
                      value={shortlistFilter}
                      onChange={(e) => setShortlistFilter(e.target.value)}
                      placeholder="Filter shortlisted..."
                      className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs"
                    />
                    <select
                      value={shortlistSort}
                      onChange={(e) => setShortlistSort(e.target.value)}
                      className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-xs"
                    >
                      <option value="added">Sort: Recently Added</option>
                      <option value="name">Sort: Name A–Z</option>
                    </select>
                  </div>

                  {shortlists.map((sl) => {
                    const items = sl.items
                      .filter(
                        (i) =>
                          !shortlistFilter.trim() ||
                          i.name.toLowerCase().includes(shortlistFilter.toLowerCase()) ||
                          i.industry.toLowerCase().includes(shortlistFilter.toLowerCase())
                      )
                      .sort((a, b) =>
                        shortlistSort === 'name'
                          ? a.name.localeCompare(b.name)
                          : (b.addedAt || '').localeCompare(a.addedAt || '')
                      );

                    return (
                      <div key={sl.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] pb-3">
                          <div>
                            <h3 className="font-serif text-xl text-[#16140F]">{sl.name}</h3>
                            <p className="text-xs text-[#737373]">{items.length} startups</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveTab('ai')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#FDF2F8] px-3 py-1.5 text-xs font-semibold text-[#D83290]"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>AI Analyse</span>
                            </button>
                            <a
                              href={api.getShortlistExportUrl(sl.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F]"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Export CSV</span>
                            </a>
                          </div>
                        </div>

                        {items.length === 0 ? (
                          <p className="mt-3 text-sm text-[#737373]">No startups in this shortlist.</p>
                        ) : (
                          <div className="mt-3 space-y-3">
                            {items.map((item) => (
                              <div
                                key={item.id}
                                className="flex flex-col justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3.5 sm:flex-row sm:items-center"
                              >
                                <div className="flex-1">
                                  <p className="font-bold text-[#16140F]">{item.name}</p>
                                  <p className="text-xs text-[#737373]">
                                    {item.industry} · {item.headquarters} · {item.stage}
                                  </p>
                                  <input
                                    type="text"
                                    defaultValue={item.privateNotes || ''}
                                    onBlur={(e) =>
                                      api.updateShortlistNote(sl.id, item.id, e.target.value)
                                    }
                                    placeholder="Private investor note (auto-saved)..."
                                    className="mt-2 w-full rounded border border-[#EAEAEA] bg-white px-2.5 py-1 text-xs sm:w-80"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onViewStartup(item)}
                                    className="rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1 text-xs font-semibold"
                                  >
                                    Profile
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setCompareIds((prev) =>
                                        prev.includes(item.id)
                                          ? prev.filter((x) => x !== item.id)
                                          : [...prev.slice(-2), item.id]
                                      )
                                    }
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                                      compareIds.includes(item.id)
                                        ? 'border-[#D83290] bg-[#FDF2F8] text-[#D83290]'
                                        : 'border-[#EAEAEA] bg-white text-[#16140F]'
                                    }`}
                                  >
                                    {compareIds.includes(item.id) ? 'Comparing' : 'Compare'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await api.removeShortlistItem(sl.id, item.id);
                                      await loadWorkspace();
                                    }}
                                    className="rounded p-1 text-[#737373] hover:text-red-600"
                                    aria-label="Remove from shortlist"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {compareIds.length >= 2 && (
                    <div className="overflow-x-auto rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="mb-3 font-serif text-xl text-[#16140F]">
                        Shortlisted Startup Comparison
                      </h3>
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#EAEAEA] text-[#737373]">
                            <th className="py-2">Startup</th>
                            <th className="py-2">Industry</th>
                            <th className="py-2">Location</th>
                            <th className="py-2">Stage</th>
                            <th className="py-2">Verification</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allShortlistStartups
                            .filter((s) => compareIds.includes(s.id))
                            .map((s) => (
                              <tr key={s.id} className="border-b border-[#EAEAEA]/60">
                                <td className="py-2 font-bold">{s.name}</td>
                                <td className="py-2">{s.industry}</td>
                                <td className="py-2">{s.location}</td>
                                <td className="py-2">{s.stage}</td>
                                <td className="py-2">{s.verificationStatus}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* E. OFFER LETTERS */}
              {activeTab === 'offers' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
                    <h2 className="font-serif text-2xl text-[#000000]">
                      Proposed Investment Offer Builder
                    </h2>
                    <p className="mt-1 text-xs text-[#737373]">
                      Generates a non-binding investment offer PDF for review. It is not a legally
                      binding agreement until definitive documents are executed by both parties.
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Application *
                        </label>
                        <select
                          value={offerAppId}
                          onChange={(e) => {
                            setOfferAppId(e.target.value);
                            const found = applications.find((a) => a.id === e.target.value);
                            if (found) setRecipientEmailOverride(found.founder_email);
                          }}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        >
                          {applications.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.startup_name} — {a.founder_name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Confirm Recipient Email *
                        </label>
                        <input
                          type="email"
                          value={recipientEmailOverride}
                          onChange={(e) => setRecipientEmailOverride(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="w-24">
                          <label className="block text-xs font-semibold text-[#737373] uppercase">
                            Currency
                          </label>
                          <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-2 py-2 text-sm"
                          >
                            <option value="INR">INR</option>
                            <option value="USD">USD</option>
                          </select>
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs font-semibold text-[#737373] uppercase">
                            Investment Amount *
                          </label>
                          <input
                            type="text"
                            value={proposedAmount}
                            onChange={(e) => setProposedAmount(e.target.value)}
                            placeholder="e.g., 2,50,00,000"
                            className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Instrument Type
                        </label>
                        <select
                          value={instrumentType}
                          onChange={(e) => setInstrumentType(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        >
                          <option value="CCPS">CCPS</option>
                          <option value="iSAFE / SAFE">iSAFE / SAFE</option>
                          <option value="CCD">CCD</option>
                          <option value="Equity Shares">Equity Shares</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Valuation / Cap
                        </label>
                        <input
                          type="text"
                          value={valuation}
                          onChange={(e) => setValuation(e.target.value)}
                          placeholder="e.g., ₹25 Cr Pre-Money"
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Equity / Ownership Terms
                        </label>
                        <input
                          type="text"
                          value={equityTerms}
                          onChange={(e) => setEquityTerms(e.target.value)}
                          placeholder="e.g., 10% post-money, pro-rata rights"
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Investor Legal Entity Details
                        </label>
                        <input
                          type="text"
                          value={investorLegalDetails}
                          onChange={(e) => setInvestorLegalDetails(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Startup Legal Entity Details
                        </label>
                        <input
                          type="text"
                          value={startupLegalDetails}
                          onChange={(e) => setStartupLegalDetails(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Proposed Terms &amp; Conditions *
                      </label>
                      <textarea
                        rows={3}
                        value={terms}
                        onChange={(e) => setTerms(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Offer Expiry Date *
                        </label>
                        <input
                          type="date"
                          value={expiryDate}
                          onChange={(e) => setExpiryDate(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Authorized Signature *
                        </label>
                        <input
                          type="text"
                          value={signatureName}
                          onChange={(e) => setSignatureName(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Supporting Attachment
                        </label>
                        <input
                          type="file"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const up = await api.uploadDocument(f, 'offer_attachment');
                            setOfferAttachmentId(up.id);
                          }}
                          className="mt-1 w-full text-xs text-[#737373]"
                        />
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Additional Conditions &amp; Closing Due Dates
                      </label>
                      <input
                        type="text"
                        value={additionalConditions}
                        onChange={(e) => setAdditionalConditions(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>

                    <label className="mt-4 flex items-center gap-2 text-xs font-medium text-[#16140F]">
                      <input
                        type="checkbox"
                        checked={confirmOfferSend}
                        onChange={(e) => setConfirmOfferSend(e.target.checked)}
                      />
                      <span>
                        I confirm this non-binding investment proposal and authorize email dispatch
                        to {recipientEmailOverride || 'the founder'}.
                      </span>
                    </label>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowOfferPreview((p) => !p)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-4 py-2 text-xs font-semibold text-[#16140F]"
                      >
                        {showOfferPreview ? 'Hide Preview' : 'Preview Offer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreateOffer(false)}
                        className="rounded-lg border border-[#16140F] bg-white px-4 py-2 text-xs font-semibold text-[#16140F]"
                      >
                        Save Draft &amp; Generate PDF
                      </button>
                      <button
                        type="button"
                        disabled={!confirmOfferSend}
                        onClick={() => handleCreateOffer(true)}
                        className="studylf-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-40"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Send via Email Provider</span>
                      </button>
                    </div>

                    {showOfferPreview && (
                      <div className="mt-4 rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-5 text-xs">
                        <p className="font-bold text-[#281058] uppercase">
                          Non-Binding Proposed Investment Offer Preview
                        </p>
                        <p className="mt-2">
                          <strong>Amount:</strong> {currency} {proposedAmount || 'TBD'} ({instrumentType})
                        </p>
                        <p className="mt-1">
                          <strong>Valuation / Equity:</strong> {valuation || 'TBD'} ·{' '}
                          {equityTerms || 'TBD'}
                        </p>
                        <p className="mt-1">
                          <strong>Terms:</strong> {terms || 'TBD'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Offer History */}
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                    <h3 className="font-serif text-xl text-[#16140F]">Offer History &amp; Status</h3>
                    {offers.length === 0 ? (
                      <p className="mt-2 text-sm text-[#737373]">No offers created yet.</p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {offers.map((o) => (
                          <div key={o.id} className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="font-bold text-[#16140F]">
                                  {o.startup_name} — {o.currency} {o.proposed_amount} ({o.instrument_type})
                                </p>
                                <p className="text-xs text-[#737373]">
                                  Status: <strong className="text-[#16140F]">{o.status}</strong> ·
                                  Expires {o.expiry_date} · Recipient: {o.founder_email}
                                </p>
                                {o.email_error && (
                                  <p className="mt-1 text-[11px] text-amber-700">{o.email_error}</p>
                                )}
                                {o.founder_response_note && (
                                  <p className="mt-1 text-xs text-[#138808]">
                                    Founder Note: {o.founder_response_note}
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <a
                                  href={api.getOfferPdfUrl(o.id)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-semibold text-[#16140F]"
                                >
                                  <FileText className="h-3.5 w-3.5 text-[#281058]" />
                                  <span>Download PDF</span>
                                </a>
                                {!['Accepted', 'Declined', 'Withdrawn'].includes(o.status) && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await api.withdrawOffer(o.id, 'Withdrawn by investor');
                                      await loadWorkspace();
                                    }}
                                    className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#737373] hover:text-red-600"
                                  >
                                    Withdraw
                                  </button>
                                )}
                              </div>
                            </div>
                            {o.history?.length > 0 && (
                              <div className="mt-2 border-t border-[#EAEAEA] pt-2 text-[11px] text-[#737373]">
                                {o.history.map((h) => `${h.status} (${h.created_at.slice(0, 10)})`).join(' → ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* F. ASSIGNMENTS */}
              {activeTab === 'assignments' && (
                <div className="space-y-5">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await api.createAssignment({
                          applicationId: asgAppId,
                          title: asgTitle,
                          description: asgDesc,
                          instructions: asgInstructions,
                          submissionRequirements: asgRequirements,
                          priority: asgPriority,
                          dueDate: asgDueDate,
                          attachmentDocId: asgAttachId,
                        });
                        setAsgTitle('');
                        setAsgDesc('');
                        setAsgInstructions('');
                        setAsgRequirements('');
                        setAsgAttachId(null);
                        await loadWorkspace();
                        notifyUser('Assignment created.');
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                    className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                  >
                    <h2 className="font-serif text-xl text-[#16140F]">Assign Diligence Task</h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <select
                        value={asgAppId}
                        onChange={(e) => setAsgAppId(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        {applications.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.startup_name} ({a.founder_name})
                          </option>
                        ))}
                      </select>
                      <select
                        value={asgPriority}
                        onChange={(e) => setAsgPriority(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        <option value="High">Priority: High</option>
                        <option value="Medium">Priority: Medium</option>
                        <option value="Low">Priority: Low</option>
                      </select>
                      <input
                        type="date"
                        required
                        value={asgDueDate}
                        onChange={(e) => setAsgDueDate(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={asgTitle}
                      onChange={(e) => setAsgTitle(e.target.value)}
                      placeholder="Assignment title *"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      value={asgDesc}
                      onChange={(e) => setAsgDesc(e.target.value)}
                      placeholder="Description *"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={asgInstructions}
                        onChange={(e) => setAsgInstructions(e.target.value)}
                        placeholder="Instructions (optional)"
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={asgRequirements}
                        onChange={(e) => setAsgRequirements(e.target.value)}
                        placeholder="Submission requirements (e.g., PDF + Excel)"
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="file"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const up = await api.uploadDocument(f, 'assignment_attachment');
                          setAsgAttachId(up.id);
                        }}
                        className="text-xs text-[#737373]"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                      >
                        Create Assignment
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {assignments.map((asg) => (
                      <div key={asg.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#16140F]">{asg.title}</p>
                            <p className="text-xs text-[#737373]">
                              {asg.startup_name} · Priority: {asg.priority} · Due {asg.due_date} ·
                              Status: <strong className="text-[#D83290]">{asg.status}</strong>
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await api.reviewAssignment(asg.id, {
                                  status: 'Revision Requested',
                                  reviewComments: reviewCommentsMap[asg.id] || 'Please revise and resubmit.',
                                });
                                await loadWorkspace();
                              }}
                              className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#16140F]"
                            >
                              Request Revisions
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.reviewAssignment(asg.id, {
                                  status: 'Completed',
                                  reviewComments: reviewCommentsMap[asg.id] || 'Reviewed and accepted.',
                                });
                                await loadWorkspace();
                              }}
                              className="rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Mark Completed
                            </button>
                          </div>
                        </div>

                        <p className="mt-2 text-sm text-[#737373]">{asg.description}</p>
                        {asg.instructions && (
                          <p className="mt-1 text-xs text-[#737373]">
                            <strong>Instructions:</strong> {asg.instructions}
                          </p>
                        )}
                        {asg.submission_notes && (
                          <div className="mt-3 rounded-lg bg-[#FAFAF8] p-3 text-xs">
                            <strong>Founder Submission:</strong> {asg.submission_notes}
                            {asg.submission_doc_id && (
                              <a
                                href={api.getDocumentUrl(asg.submission_doc_id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 font-semibold text-[#281058] underline"
                              >
                                View Attachment
                              </a>
                            )}
                          </div>
                        )}

                        <input
                          type="text"
                          value={reviewCommentsMap[asg.id] ?? (asg.review_comments || '')}
                          onChange={(e) =>
                            setReviewCommentsMap((prev) => ({ ...prev, [asg.id]: e.target.value }))
                          }
                          placeholder="Review comments..."
                          className="mt-3 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs"
                        />

                        {/* Discussion comments */}
                        <div className="mt-3 border-t border-[#EAEAEA] pt-3">
                          {(asg.comments || []).map((c) => (
                            <p key={c.id} className="mb-1 text-xs text-[#737373]">
                              <strong className="text-[#16140F]">{c.author_name}:</strong> {c.comment}
                            </p>
                          ))}
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const txt = commentInputMap[asg.id];
                              if (!txt?.trim()) return;
                              await api.addAssignmentComment(asg.id, txt.trim());
                              setCommentInputMap((prev) => ({ ...prev, [asg.id]: '' }));
                              await loadWorkspace();
                            }}
                            className="mt-2 flex gap-2"
                          >
                            <input
                              type="text"
                              value={commentInputMap[asg.id] || ''}
                              onChange={(e) =>
                                setCommentInputMap((prev) => ({ ...prev, [asg.id]: e.target.value }))
                              }
                              placeholder="Add comment or question..."
                              className="flex-1 rounded border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-1 text-xs"
                            />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 rounded bg-[#16140F] px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              <MessageSquare className="h-3 w-3" />
                              <span>Post</span>
                            </button>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* G. MEETINGS */}
              {activeTab === 'meetings' && (
                <div className="space-y-5">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const res = await api.scheduleMeeting({
                          applicationId: mtgAppId,
                          title: mtgTitle,
                          agenda: mtgAgenda,
                          description: mtgDesc,
                          scheduledAt: mtgScheduledAt,
                          timezone: mtgTimezone,
                          durationMinutes: Number(mtgDuration),
                          meetingLink: mtgLink,
                          syncCalendar: mtgSyncCalendar,
                        });
                        setMtgTitle('');
                        setMtgAgenda('');
                        setMtgDesc('');
                        setMtgLink('');
                        await loadWorkspace();
                        notifyUser(
                          res.calendarResult?.synced
                            ? 'Meeting scheduled and synced to Google Calendar.'
                            : 'Meeting scheduled and invitation recorded.'
                        );
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                    className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                  >
                    <h2 className="font-serif text-xl text-[#16140F]">Schedule Meeting</h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <select
                        value={mtgAppId}
                        onChange={(e) => setMtgAppId(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        {applications.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.startup_name} ({a.founder_name})
                          </option>
                        ))}
                      </select>
                      <input
                        type="datetime-local"
                        required
                        value={mtgScheduledAt}
                        onChange={(e) => setMtgScheduledAt(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                      <select
                        value={mtgTimezone}
                        onChange={(e) => setMtgTimezone(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        <option>Asia/Kolkata (IST)</option>
                        <option>UTC</option>
                        <option>America/New_York (EST)</option>
                        <option>Europe/London (GMT)</option>
                      </select>
                      <select
                        value={mtgDuration}
                        onChange={(e) => setMtgDuration(e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      >
                        <option value="15">15 minutes</option>
                        <option value="30">30 minutes</option>
                        <option value="45">45 minutes</option>
                        <option value="60">60 minutes</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      value={mtgTitle}
                      onChange={(e) => setMtgTitle(e.target.value)}
                      placeholder="Meeting title *"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={mtgAgenda}
                      onChange={(e) => setMtgAgenda(e.target.value)}
                      placeholder="Agenda / key discussion topics"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <input
                      type="url"
                      value={mtgLink}
                      onChange={(e) => setMtgLink(e.target.value)}
                      placeholder="Online meeting URL (paste your Zoom / Google Meet link)"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    {workspace?.calendarConfig?.configured ? (
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={mtgSyncCalendar}
                          onChange={(e) => setMtgSyncCalendar(e.target.checked)}
                        />
                        <span>Sync event to Google Calendar</span>
                      </label>
                    ) : (
                      <p className="text-[11px] text-[#737373]">
                        Google Calendar sync requires GOOGLE_CALENDAR_ACCESS_TOKEN and
                        GOOGLE_CALENDAR_ID in server .env.
                      </p>
                    )}
                    <button
                      type="submit"
                      className="rounded-lg bg-[#281058] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                    >
                      Schedule &amp; Notify Founder
                    </button>
                  </form>

                  {/* Upcoming & Past Meetings */}
                  <div className="space-y-4">
                    <h3 className="font-serif text-xl text-[#16140F]">
                      Upcoming Meetings ({upcomingMeetings.length})
                    </h3>
                    {upcomingMeetings.map((m) => (
                      <div key={m.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-[#16140F]">{m.title}</p>
                            <p className="text-xs text-[#737373]">
                              {m.startup_name} · {m.scheduled_at} ({m.timezone}, {m.duration_minutes}m) ·
                              Status: <strong>{m.status}</strong> · Attendance: {m.attendance_status}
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
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await api.updateMeetingInvestor(m.id, {
                                  status: 'Completed',
                                  attendanceStatus: 'Attended',
                                  notes: mtgNotesMap[m.id] || m.notes || '',
                                });
                                await loadWorkspace();
                              }}
                              className="rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Mark Completed
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.updateMeetingInvestor(m.id, { status: 'Cancelled' });
                                await loadWorkspace();
                              }}
                              className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#737373]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          value={mtgNotesMap[m.id] ?? (m.notes || '')}
                          onChange={(e) =>
                            setMtgNotesMap((prev) => ({ ...prev, [m.id]: e.target.value }))
                          }
                          onBlur={() =>
                            api.updateMeetingInvestor(m.id, { notes: mtgNotesMap[m.id] || '' })
                          }
                          placeholder="Record meeting notes (auto-saves on blur)..."
                          className="mt-3 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}

                    {pastMeetings.length > 0 && (
                      <>
                        <h3 className="pt-2 font-serif text-xl text-[#16140F]">
                          Past &amp; Completed Meetings ({pastMeetings.length})
                        </h3>
                        {pastMeetings.map((m) => (
                          <div key={m.id} className="rounded-xl border border-[#EAEAEA] bg-white p-4 text-xs">
                            <p className="font-bold text-[#16140F]">
                              {m.title} ({m.status})
                            </p>
                            <p className="text-[#737373]">
                              {m.startup_name} · {m.scheduled_at}
                            </p>
                            {m.notes && <p className="mt-1 text-[#16140F]">Notes: {m.notes}</p>}
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* H. STUDYLF AI */}
              {activeTab === 'ai' && (
                <StudylfAiPanel
                  userRole="investor"
                  aiConfig={workspace?.aiConfig}
                  startups={
                    discResults.startups.length > 0
                      ? discResults.startups
                      : allShortlistStartups
                  }
                  applications={applications}
                  shortlists={shortlists}
                  conversations={workspace?.aiConversations || []}
                  initialStartupId={activeApp?.startup_id || ''}
                  initialApplicationId={activeApp?.id || ''}
                  onRefreshWorkspace={loadWorkspace}
                  onUseDraftText={(draft) => {
                    setTerms(draft);
                    setActiveTab('offers');
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
