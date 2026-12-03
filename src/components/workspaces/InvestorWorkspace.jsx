import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';
import { BrandLogo } from '../BrandLogo';
import { StartupCard } from '../StartupCard';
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
];

export function InvestorWorkspace({ user, startups, onCloseWorkspace, onSignOut, onViewStartup }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Selected application detail
  const [selectedAppId, setSelectedAppId] = useState('');
  const [appStatusInput, setAppStatusInput] = useState('');
  const [decisionReason, setDecisionReason] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [newTagInput, setNewTagInput] = useState('');

  // Shortlist form
  const [newShortlistName, setNewShortlistName] = useState('');
  const [compareIds, setCompareIds] = useState([]);

  // Offer Letter Builder
  const [offerAppId, setOfferAppId] = useState('');
  const [proposedAmount, setProposedAmount] = useState('');
  const [terms, setTerms] = useState('');
  const [additionalConditions, setAdditionalConditions] = useState('');
  const [expiryDate, setExpiryDate] = useState(
    new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10)
  );
  const [signatureName, setSignatureName] = useState(user?.full_name || '');
  const [confirmOfferSend, setConfirmOfferSend] = useState(false);
  const [offerAttachmentId, setOfferAttachmentId] = useState(null);
  const [showOfferPreview, setShowOfferPreview] = useState(false);

  // Assignment Creator
  const [asgAppId, setAsgAppId] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgDueDate, setAsgDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [reviewCommentsMap, setReviewCommentsMap] = useState({});

  // Meeting Scheduler
  const [mtgAppId, setMtgAppId] = useState('');
  const [mtgTitle, setMtgTitle] = useState('');
  const [mtgScheduledAt, setMtgScheduledAt] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16)
  );
  const [mtgDesc, setMtgDesc] = useState('');
  const [mtgLink, setMtgLink] = useState('');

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
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const applications = workspace?.applications || [];
  const shortlists = workspace?.shortlists || [];
  const offers = workspace?.offers || [];
  const assignments = workspace?.assignments || [];
  const meetings = workspace?.meetings || [];
  const notifications = workspace?.notifications || [];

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
    setTimeout(() => setFeedback(''), 5000);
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
      notifyUser('Application review & status updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddTag = async (e) => {
    e.preventDefault();
    if (!newTagInput.trim() || !activeApp) return;
    try {
      await api.createTag({
        startupId: activeApp.startup_id,
        applicationId: activeApp.id,
        tag: newTagInput.trim(),
        source: 'manual',
        approved: 1,
      });
      setNewTagInput('');
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateOffer = async (sendNow) => {
    setError('');
    try {
      const res = await api.createOffer({
        applicationId: offerAppId,
        proposedAmount,
        termsAndConditions: terms,
        additionalConditions,
        attachmentDocId: offerAttachmentId,
        expiryDate,
        signatureName,
        confirmSend: sendNow,
      });
      await loadWorkspace();
      if (sendNow && res.emailResult && !res.emailResult.sent) {
        setError(
          `Offer saved as Draft (NOT sent): ${res.emailResult.error} You can still download the generated PDF.`
        );
      } else {
        notifyUser(
          sendNow
            ? 'Offer letter generated and sent to founder email.'
            : 'Offer letter saved as Draft. Download PDF anytime.'
        );
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.createAssignment({
        applicationId: asgAppId,
        title: asgTitle,
        description: asgDesc,
        dueDate: asgDueDate,
      });
      setAsgTitle('');
      setAsgDesc('');
      await loadWorkspace();
      notifyUser('Assignment created for founder.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();
    try {
      await api.scheduleMeeting({
        applicationId: mtgAppId,
        title: mtgTitle,
        scheduledAt: mtgScheduledAt,
        description: mtgDesc,
        meetingLink: mtgLink,
      });
      setMtgTitle('');
      setMtgDesc('');
      setMtgLink('');
      await loadWorkspace();
      notifyUser('Meeting scheduled.');
    } catch (err) {
      setError(err.message);
    }
  };

  const savedStartupIds = shortlists.flatMap((sl) => sl.items.map((i) => i.id));

  const handleToggleShortlistPrimary = async (startupId) => {
    try {
      let targetSl = shortlists[0];
      if (!targetSl) {
        targetSl = await api.createShortlist('Primary Watchlist');
      }
      const alreadyIn = targetSl.items?.some((i) => i.id === startupId);
      if (alreadyIn) {
        await api.removeShortlistItem(targetSl.id, startupId);
      } else {
        await api.addShortlistItems(targetSl.id, { startupId });
      }
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#16140F]">
      {/* Top Bar */}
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
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-3">
            <div className="mb-3 border-b border-[#EAEAEA] px-3 pb-3">
              <p className="text-sm font-bold text-[#16140F]">{user.full_name}</p>
              <p className="text-xs text-[#737373]">
                {workspace?.profile?.organization || 'Registered Investor'}
              </p>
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

        {/* Main Workspace Canvas */}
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
              Loading investor workspace...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { label: 'Applications', value: applications.length },
                      { label: 'Shortlists', value: shortlists.length },
                      { label: 'Offer Letters', value: offers.length },
                      { label: 'Meetings', value: meetings.length },
                    ].map((kpi) => (
                      <div key={kpi.label} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <p className="text-xs font-semibold text-[#737373] uppercase">{kpi.label}</p>
                        <p className="mt-1 font-sans text-2xl font-bold text-[#16140F] tabular-nums">
                          {kpi.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Integration Status Info */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
                        Email Service Status
                      </h3>
                      <p className="mt-1.5 text-sm font-semibold text-[#16140F]">
                        {workspace?.emailConfig?.configured
                          ? `Connected (${workspace.emailConfig.provider})`
                          : 'Not Configured (SMTP / Resend API key missing)'}
                      </p>
                      <p className="mt-1 text-xs text-[#737373]">
                        {workspace?.emailConfig?.configured
                          ? 'Real offer letters & status notifications will be delivered via provider.'
                          : 'Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in .env to enable real email delivery.'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
                        STUDYLF AI Status
                      </h3>
                      <p className="mt-1.5 text-sm font-semibold text-[#16140F]">
                        {workspace?.aiConfig?.configured
                          ? `Connected (${workspace.aiConfig.provider})`
                          : 'Database Heuristic Mode'}
                      </p>
                      <p className="mt-1 text-xs text-[#737373]">
                        {workspace?.aiConfig?.configured
                          ? 'Generative AI analysis enabled via secure backend.'
                          : 'Set GEMINI_API_KEY or OPENAI_API_KEY in .env for live cloud LLM synthesis.'}
                      </p>
                    </div>
                  </div>

                  {/* Notifications */}
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                    <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3">
                      <Bell className="h-4 w-4 text-[#F26522]" />
                      <h3 className="text-sm font-bold text-[#16140F]">Recent Activity &amp; Alerts</h3>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="mt-3 text-sm text-[#737373]">No notifications yet.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-[#EAEAEA]">
                        {notifications.slice(0, 6).map((n) => (
                          <li key={n.id} className="py-2.5 text-sm">
                            <p className="font-semibold text-[#16140F]">{n.title}</p>
                            <p className="text-xs text-[#737373]">{n.body}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'applications' && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* List */}
                  <div className="space-y-2.5 lg:col-span-5">
                    {applications.length === 0 ? (
                      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-sm text-[#737373]">
                        No startup applications received yet.
                      </div>
                    ) : (
                      applications.map((appItem) => (
                        <button
                          key={appItem.id}
                          type="button"
                          onClick={() => setSelectedAppId(appItem.id)}
                          className={`w-full rounded-xl border p-4 text-left transition-colors ${
                            activeApp?.id === appItem.id
                              ? 'border-[#F26522] bg-white shadow-xs'
                              : 'border-[#EAEAEA] bg-white hover:border-[#16140F]/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-[#16140F]">{appItem.startup_name}</p>
                            <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#16140F]">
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

                  {/* Detail & Review */}
                  {activeApp && (
                    <div className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 lg:col-span-7">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] pb-4">
                        <div>
                          <h3 className="font-serif text-2xl text-[#000000]">
                            {activeApp.startup_name}
                          </h3>
                          <p className="text-xs font-medium text-[#737373]">
                            Founder: {activeApp.founder_name} ({activeApp.founder_email}) ·{' '}
                            {activeApp.startup_hq}, {activeApp.startup_state}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('ai');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F26522]/10 px-3 py-1.5 text-xs font-semibold text-[#b5440f] hover:bg-[#F26522]/20"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Analyse with AI</span>
                        </button>
                      </div>

                      <p className="text-sm leading-relaxed text-[#16140F]/85">
                        {activeApp.startup_description}
                      </p>
                      {activeApp.pitch_note && (
                        <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-xs text-[#16140F]">
                          <strong>Founder Pitch Note:</strong> {activeApp.pitch_note}
                        </div>
                      )}

                      {(activeApp.pitch_deck_doc_id || activeApp.startup_pitch_deck_id) && (
                        <div>
                          <a
                            href={api.getDocumentUrl(
                              activeApp.pitch_deck_doc_id || activeApp.startup_pitch_deck_id
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F26522] hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>View Uploaded Pitch Deck</span>
                          </a>
                        </div>
                      )}

                      {/* Tags */}
                      <div>
                        <p className="text-xs font-semibold text-[#737373] uppercase">Tags</p>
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
                                className="text-[#737373] hover:text-[#F26522]"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <form onSubmit={handleAddTag} className="mt-2 flex gap-2">
                          <input
                            type="text"
                            value={newTagInput}
                            onChange={(e) => setNewTagInput(e.target.value)}
                            placeholder="Add tag (e.g., B2B, Seed)..."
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

                      {/* Review Form */}
                      <form onSubmit={handleSaveAppReview} className="space-y-3 border-t border-[#EAEAEA] pt-4">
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
                            Internal Notes
                          </label>
                          <textarea
                            rows={2}
                            value={internalNotes}
                            onChange={(e) => setInternalNotes(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#737373] uppercase">
                            Decision / Information Request Reason
                          </label>
                          <input
                            type="text"
                            value={decisionReason}
                            onChange={(e) => setDecisionReason(e.target.value)}
                            placeholder="Required if Accepting or Rejecting"
                            className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                          />
                        </div>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#16140F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F26522]"
                        >
                          Save Review &amp; Update Status
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'discovery' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {startups.map((st) => (
                    <StartupCard
                      key={st.id}
                      startup={st}
                      isSaved={savedStartupIds.includes(st.id)}
                      onToggleSave={handleToggleShortlistPrimary}
                      onViewDetails={onViewStartup}
                      compact
                    />
                  ))}
                </div>
              )}

              {activeTab === 'shortlists' && (
                <div className="space-y-5">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newShortlistName.trim()) return;
                      await api.createShortlist(newShortlistName.trim());
                      setNewShortlistName('');
                      await loadWorkspace();
                    }}
                    className="flex gap-2 rounded-xl border border-[#EAEAEA] bg-white p-4"
                  >
                    <input
                      type="text"
                      value={newShortlistName}
                      onChange={(e) => setNewShortlistName(e.target.value)}
                      placeholder="New shortlist name (e.g., Seed DeepTech Q3)..."
                      className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16140F] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create Shortlist</span>
                    </button>
                  </form>

                  {shortlists.map((sl) => (
                    <div key={sl.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                        <h3 className="font-serif text-xl text-[#16140F]">{sl.name}</h3>
                        <span className="text-xs font-semibold text-[#737373]">
                          {sl.items.length} startups
                        </span>
                      </div>
                      {sl.items.length === 0 ? (
                        <p className="mt-3 text-sm text-[#737373]">
                          Add startups from Startup Discovery or STUDYLF AI.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-3">
                          {sl.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex flex-col justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3.5 sm:flex-row sm:items-center"
                            >
                              <div>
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
                                  placeholder="Private investor note (auto-saves on blur)..."
                                  className="mt-2 w-full rounded border border-[#EAEAEA] bg-white px-2.5 py-1 text-xs sm:w-80"
                                />
                              </div>
                              <div className="flex items-center gap-2">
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
                                      ? 'border-[#F26522] bg-[#F26522]/10 text-[#F26522]'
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
                  ))}

                  {compareIds.length >= 2 && (
                    <div className="overflow-x-auto rounded-xl border border-[#EAEAEA] bg-white p-5">
                      <h3 className="mb-3 font-serif text-xl text-[#16140F]">
                        Side-by-Side Comparison
                      </h3>
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#EAEAEA] text-[#737373]">
                            <th className="py-2">Startup</th>
                            <th className="py-2">Industry</th>
                            <th className="py-2">Headquarters</th>
                            <th className="py-2">Stage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {startups
                            .filter((s) => compareIds.includes(s.id))
                            .map((s) => (
                              <tr key={s.id} className="border-b border-[#EAEAEA]/60">
                                <td className="py-2 font-bold">{s.name}</td>
                                <td className="py-2">{s.industry}</td>
                                <td className="py-2">{s.location}</td>
                                <td className="py-2">{s.stage}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'offers' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
                    <h3 className="font-serif text-2xl text-[#000000]">
                      Create Investment Offer Proposal
                    </h3>
                    <p className="mt-1 text-xs text-[#737373]">
                      Offers are non-binding proposals unless formally executed. Sending via email
                      requires SMTP or Resend configuration in backend environment variables.
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Startup Application
                        </label>
                        <select
                          value={offerAppId}
                          onChange={(e) => setOfferAppId(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        >
                          {applications.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.startup_name} ({a.founder_email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Proposed Investment Amount
                        </label>
                        <input
                          type="text"
                          value={proposedAmount}
                          onChange={(e) => setProposedAmount(e.target.value)}
                          placeholder="e.g., ₹2.5 Cr via CCPS"
                          className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <label className="block text-xs font-semibold text-[#737373] uppercase">
                        Terms &amp; Conditions
                      </label>
                      <textarea
                        rows={3}
                        value={terms}
                        onChange={(e) => setTerms(e.target.value)}
                        placeholder="Valuation cap / discount, information rights, pro-rata rights, diligence contingencies..."
                        className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#737373] uppercase">
                          Expiry Date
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
                          Authorized Signature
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
                          Supporting Doc (Optional)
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
                        Additional Conditions (Optional)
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
                        I confirm that this non-binding investment proposal has been reviewed and
                        is ready to send to the founder&apos;s registered email.
                      </span>
                    </label>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowOfferPreview((p) => !p)}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-4 py-2 text-xs font-semibold text-[#16140F]"
                      >
                        {showOfferPreview ? 'Hide Preview' : 'Preview Offer Letter'}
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
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F26522] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Send Offer Letter via Email</span>
                      </button>
                    </div>

                    {showOfferPreview && (
                      <div className="mt-4 rounded-xl border border-[#EAEAEA] bg-[#FAFAF8] p-5 text-xs">
                        <p className="font-bold text-[#F26522] uppercase">
                          Non-Binding Investment Offer Proposal Preview
                        </p>
                        <p className="mt-2">
                          <strong>Proposed Amount:</strong> {proposedAmount || 'TBD'}
                        </p>
                        <p className="mt-1">
                          <strong>Terms:</strong> {terms || 'TBD'}
                        </p>
                        <p className="mt-1">
                          <strong>Expiry:</strong> {expiryDate} · <strong>Signatory:</strong>{' '}
                          {signatureName}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Offer Records */}
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                    <h3 className="font-serif text-xl text-[#16140F]">Offer History</h3>
                    {offers.length === 0 ? (
                      <p className="mt-2 text-sm text-[#737373]">No offers created yet.</p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {offers.map((o) => (
                          <div
                            key={o.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4"
                          >
                            <div>
                              <p className="font-bold text-[#16140F]">
                                {o.startup_name} — {o.proposed_amount}
                              </p>
                              <p className="text-xs text-[#737373]">
                                Status: <strong className="text-[#16140F]">{o.status}</strong> ·
                                Expires {o.expiry_date}
                              </p>
                              {o.email_error && (
                                <p className="mt-1 text-[11px] text-amber-700">{o.email_error}</p>
                              )}
                            </div>
                            <a
                              href={api.getOfferPdfUrl(o.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F]"
                            >
                              <FileText className="h-3.5 w-3.5 text-[#F26522]" />
                              <span>Download PDF</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'assignments' && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleCreateAssignment}
                    className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                  >
                    <h3 className="font-serif text-xl text-[#16140F]">Assign Diligence Task</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                      placeholder="Assignment title (e.g., Submit updated financial statements)"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      value={asgDesc}
                      onChange={(e) => setAsgDesc(e.target.value)}
                      placeholder="Instructions & required deliverables..."
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#16140F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F26522]"
                    >
                      Create Assignment
                    </button>
                  </form>

                  <div className="space-y-3">
                    {assignments.map((asg) => (
                      <div key={asg.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#16140F]">{asg.title}</p>
                            <p className="text-xs text-[#737373]">
                              {asg.startup_name} · Due {asg.due_date} · Status:{' '}
                              <strong className="text-[#F26522]">{asg.status}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.reviewAssignment(asg.id, {
                                status: 'Completed',
                                reviewComments: reviewCommentsMap[asg.id] || 'Reviewed.',
                              });
                              await loadWorkspace();
                            }}
                            className="rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Mark Completed
                          </button>
                        </div>
                        <p className="mt-2 text-sm text-[#737373]">{asg.description}</p>
                        {asg.submission_notes && (
                          <div className="mt-3 rounded-lg bg-[#FAFAF8] p-3 text-xs">
                            <strong>Founder Submission:</strong> {asg.submission_notes}
                            {asg.submission_doc_id && (
                              <a
                                href={api.getDocumentUrl(asg.submission_doc_id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 font-semibold text-[#F26522] underline"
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
                          placeholder="Add review comments..."
                          className="mt-3 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'meetings' && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleScheduleMeeting}
                    className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                  >
                    <h3 className="font-serif text-xl text-[#16140F]">Schedule Meeting</h3>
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
                    </div>
                    <input
                      type="text"
                      required
                      value={mtgTitle}
                      onChange={(e) => setMtgTitle(e.target.value)}
                      placeholder="Meeting title"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <input
                      type="url"
                      value={mtgLink}
                      onChange={(e) => setMtgLink(e.target.value)}
                      placeholder="Online meeting URL (optional)"
                      className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#16140F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F26522]"
                    >
                      Schedule Meeting
                    </button>
                  </form>

                  <div className="space-y-3">
                    {meetings.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-5"
                      >
                        <div>
                          <p className="font-bold text-[#16140F]">{m.title}</p>
                          <p className="text-xs text-[#737373]">
                            {m.startup_name} · {m.scheduled_at} · Status: <strong>{m.status}</strong>
                          </p>
                          {m.meeting_link && (
                            <a
                              href={m.meeting_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-block text-xs font-semibold text-[#F26522] underline"
                            >
                              Join Meeting Link
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.updateMeetingInvestor(m.id, { status: 'Cancelled' });
                            await loadWorkspace();
                          }}
                          className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#737373] hover:text-red-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <StudylfAiPanel
                  userRole="investor"
                  startups={startups}
                  applications={applications}
                  shortlists={shortlists}
                  initialStartupId={activeApp?.startup_id || startups[0]?.id}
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
