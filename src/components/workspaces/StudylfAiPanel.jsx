import React, { useState } from 'react';
import { AlertCircle, BookmarkPlus, Check, Send, Sparkles, Tag } from 'lucide-react';
import { api } from '../../services/api';

const INVESTOR_PROMPTS = [
  'Find AI startups seeking seed funding.',
  'Show FinTech startups headquartered in Bengaluru.',
  'Compare the startups in my shortlist.',
  'Summarize my pending applications.',
  'Which applicants best match my investment preferences?',
  'Prepare due diligence questions for this startup.',
];

const FOUNDER_PROMPTS = [
  'Analyze my startup profile.',
  'What information is missing from my investor application?',
  'Find investors matching my funding stage and industry.',
  'Which grants may fit my startup?',
  'Review my pitch deck and identify weaknesses.',
  'Help me prepare for an investor meeting.',
];

export function StudylfAiPanel({
  userRole,
  aiConfig,
  startups = [],
  applications = [],
  shortlists = [],
  conversations = [],
  initialStartupId = '',
  initialApplicationId = '',
  onRefreshWorkspace,
  onUseDraftText,
}) {
  const [selectedStartupId, setSelectedStartupId] = useState(
    initialStartupId || startups[0]?.id || ''
  );
  const [selectedAppId, setSelectedAppId] = useState(
    initialApplicationId || applications[0]?.id || ''
  );
  const [selectedShortlistId, setSelectedShortlistId] = useState(shortlists[0]?.id || '');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [approvedTags, setApprovedTags] = useState([]);
  const [savingTag, setSavingTag] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const runTask = async (taskType, customPrompt = prompt) => {
    setLoading(true);
    setError('');
    setStatusMsg('');
    try {
      const data = await api.runAiAssist({
        taskType,
        prompt: customPrompt,
        startupId: selectedStartupId || null,
        applicationId: selectedAppId || null,
        shortlistId: selectedShortlistId || null,
      });
      setResult(data);
      setApprovedTags(data.suggestedTags || []);
      await onRefreshWorkspace?.();
    } catch (err) {
      setResult(null);
      setError(err.message || 'Unable to reach STUDYLF AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApprovedTags = async () => {
    if (!selectedStartupId && !selectedAppId) return;
    setSavingTag(true);
    setError('');
    try {
      for (const tag of approvedTags) {
        await api.createTag({
          startupId: selectedStartupId || null,
          applicationId: selectedAppId || null,
          tag,
          source: 'ai',
          approved: 1,
        });
      }
      await onRefreshWorkspace?.();
      setStatusMsg('Approved tags saved to database.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingTag(false);
    }
  };

  const handleSaveMatchedToShortlist = async () => {
    if (!result?.matchedStartups?.length) return;
    let slId = selectedShortlistId;
    try {
      if (!slId) {
        const created = await api.createShortlist('AI Shortlist');
        slId = created.id;
        setSelectedShortlistId(slId);
      }
      await api.addShortlistItems(slId, {
        startupIds: result.matchedStartups.map((m) => m.id),
        privateNotes: `AI Recommendation: "${prompt || 'Shortlist match'}"`,
      });
      await onRefreshWorkspace?.();
      setStatusMsg(`Saved ${result.matchedStartups.length} matched startups to shortlist.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const suggestions = userRole === 'investor' ? INVESTOR_PROMPTS : FOUNDER_PROMPTS;
  const isConfigured = Boolean(aiConfig?.configured);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] pb-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#D83290]" />
              <span className="studylf-gradient-text font-bold">STUDYLF AI</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl text-[#000000]">
              Startup &amp; Diligence Intelligence Assistant
            </h2>
            <p className="mt-1 text-xs text-[#737373]">
              Operates strictly on authorized workspace database records. Supports human decisions
              and never auto-approves or auto-rejects investments.
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${isConfigured
              ? 'border-[#138808]/30 bg-[#138808]/10 text-[#0f6806]'
              : 'border-amber-300 bg-amber-50 text-amber-800'
              }`}
          >
            {isConfigured
              ? `Connected: ${aiConfig.provider} (${aiConfig.model})`
              : 'Not Configured (API Key Required)'}
          </span>
        </div>

        {!isConfigured && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">AI Model Provider Not Configured</p>
              <p className="mt-1 leading-relaxed">
                Set <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">GEMINI_API_KEY</code>{' '}
                or <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">OPENAI_API_KEY</code>{' '}
                in your server <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env</code>{' '}
                file and restart the backend. STUDYLF AI does not generate fake heuristic answers
                when disconnected.
              </p>
            </div>
          </div>
        )}

        {/* Context Selectors */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
              Startup Context
            </label>
            <select
              value={selectedStartupId}
              onChange={(e) => setSelectedStartupId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm text-[#16140F]"
            >
              <option value="">All Authorized Startups</option>
              {startups.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.industry})
                </option>
              ))}
            </select>
          </div>

          {applications.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
                Application Context
              </label>
              <select
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm text-[#16140F]"
              >
                <option value="">None selected</option>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.startup_name || 'Application'} — {a.status}
                  </option>
                ))}
              </select>
            </div>
          )}

          {shortlists.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
                Shortlist Context
              </label>
              <select
                value={selectedShortlistId}
                onChange={(e) => setSelectedShortlistId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm text-[#16140F]"
              >
                <option value="">Create New Shortlist</option>
                {shortlists.map((sl) => (
                  <option key={sl.id} value={sl.id}>
                    {sl.name} ({sl.items?.length || 0})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading || !selectedStartupId}
            onClick={() => runTask('startup_analysis', 'Analyze startup profile, business model, market opportunity, and risks.')}
            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
          >
            Startup Analysis
          </button>
          <button
            type="button"
            disabled={loading || !selectedStartupId}
            onClick={() => runTask('auto_tag', 'Generate relevant classification tags for human review.')}
            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
          >
            Auto-Tagging
          </button>
          {applications.length > 0 && (
            <button
              type="button"
              disabled={loading || !selectedAppId}
              onClick={() => runTask('application_analysis', 'Summarize application, missing data, and due diligence questions.')}
              className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
            >
              Application Summary &amp; Diligence
            </button>
          )}
          {userRole === 'investor' && (
            <button
              type="button"
              disabled={loading || !selectedStartupId}
              onClick={() => runTask('draft_offer', 'Draft proposed non-binding offer letter terms for human review.')}
              className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
            >
              Draft Offer Terms
            </button>
          )}
        </div>

        {/* Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!prompt.trim()) return;
            runTask(userRole === 'investor' ? 'investor_chat' : 'founder_chat', prompt.trim());
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              userRole === 'investor'
                ? 'Ask STUDYLF AI (e.g., "Compare the startups in my shortlist")...'
                : 'Ask STUDYLF AI (e.g., "What information is missing from my investor application?")...'
            }
            className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#16140F] focus:border-[#16140F] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="studylf-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{loading ? 'Analysing...' : 'Send'}</span>
          </button>
        </form>

        {/* Suggested Prompts */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setPrompt(s);
                runTask('prompt_query', s);
              }}
              className="rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1 text-[11.5px] text-[#737373] hover:border-[#D83290] hover:text-[#281058]"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] pb-3">
            <h3 className="font-serif text-2xl text-[#000000]">{result.headline}</h3>
            <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#16140F]">
              {result.aiMode}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#737373]">{result.summary}</p>

          {[
            { label: 'Verified Sourced Facts', items: result.sourcedFacts, color: '#138808' },
            { label: 'User-Provided Information', items: result.userProvidedInfo, color: '#16140F' },
            { label: 'AI Suggestions (Advisory)', items: result.aiSuggestions, color: '#D83290' },
            { label: 'Missing Information', items: result.missingInformation, color: '#b91c1c' },
          ].map(
            (group) =>
              group.items?.length > 0 && (
                <div key={group.label} className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
                  <h4
                    className="text-xs font-semibold tracking-wider uppercase"
                    style={{ color: group.color }}
                  >
                    {group.label}
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#16140F]/85">
                    {group.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: group.color }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
          )}

          {result.sections?.map((sec) => (
            <div key={sec.title} className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <h4 className="text-xs font-semibold tracking-wider text-[#16140F] uppercase">
                {sec.title}
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-[#16140F]/85">
                {sec.items?.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}

          {approvedTags.length > 0 && (
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#16140F] uppercase">
                  <Tag className="h-3.5 w-3.5 text-[#D83290]" />
                  <span>Suggested Tags (Edit &amp; Approve)</span>
                </span>
                <button
                  type="button"
                  disabled={savingTag}
                  onClick={handleSaveApprovedTags}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Approve &amp; Save Tags</span>
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {approvedTags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-xs font-semibold"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => setApprovedTags((prev) => prev.filter((x) => x !== t))}
                      className="text-[#737373] hover:text-[#D83290]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.matchedStartups?.length > 0 && userRole === 'investor' && (
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#16140F]">
                  Matched Database Records ({result.matchedStartups.length})
                </p>
                <button
                  type="button"
                  onClick={handleSaveMatchedToShortlist}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#281058] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#D83290]"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>Save Matches to Shortlist</span>
                </button>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#737373]">
                {result.matchedStartups.map((m) => (
                  <li key={m.id}>
                    <strong className="text-[#16140F]">{m.name}:</strong> {m.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.draftText && onUseDraftText && (
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <p className="text-xs font-semibold text-[#737373] uppercase">Draft Proposal Text</p>
              <p className="mt-1.5 text-sm text-[#16140F]">{result.draftText}</p>
              <button
                type="button"
                onClick={() => onUseDraftText(result.draftText)}
                className="mt-3 rounded-lg bg-[#16140F] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Copy Draft to Offer Builder
              </button>
            </div>
          )}

          {statusMsg && <p className="text-xs font-semibold text-[#138808]">{statusMsg}</p>}
        </div>
      )}

      {conversations.length > 0 && (
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <h3 className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
            Recent AI Session History
          </h3>
          <ul className="mt-3 divide-y divide-[#EAEAEA] text-xs">
            {conversations.slice(0, 5).map((c) => (
              <li key={c.id} className="py-2">
                <p className="font-semibold text-[#16140F]">{c.prompt}</p>
                <p className="text-[#737373]">
                  {c.model_used} · {c.created_at.slice(0, 16)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
