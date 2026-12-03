import React, { useState } from 'react';
import { BookmarkPlus, Check, Info, Send, Sparkles, Tag } from 'lucide-react';
import { api } from '../../services/api';

const INVESTOR_PROMPTS = [
  'Find the best AI startups looking for seed funding',
  'Shortlist FinTech startups headquartered in Bengaluru',
  'Show startups matching my investment preferences',
];

const FOUNDER_PROMPTS = [
  'Analyse my startup readiness and identify missing diligence items',
  'Generate classification tags for my startup',
  'Summarize key points for an investor diligence meeting',
];

export function StudylfAiPanel({
  userRole,
  startups = [],
  applications = [],
  shortlists = [],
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
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [approvedTags, setApprovedTags] = useState([]);
  const [savingTag, setSavingTag] = useState(false);
  const [targetShortlistId, setTargetShortlistId] = useState(shortlists[0]?.id || '');
  const [shortlistSavedMsg, setShortlistSavedMsg] = useState('');

  const runTask = async (taskType, customPrompt = prompt) => {
    setLoading(true);
    setError('');
    setShortlistSavedMsg('');
    try {
      const data = await api.runAiAssist({
        taskType,
        prompt: customPrompt,
        startupId: selectedStartupId || null,
        applicationId: selectedAppId || null,
      });
      setResult(data);
      setApprovedTags(data.suggestedTags || []);
    } catch (err) {
      setError(err.message || 'AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApprovedTags = async () => {
    if (!selectedStartupId && !selectedAppId) return;
    setSavingTag(true);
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
      setShortlistSavedMsg('Approved tags saved to record.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingTag(false);
    }
  };

  const handleSaveMatchedToShortlist = async () => {
    if (!result?.matchedStartups?.length) return;
    let slId = targetShortlistId;
    try {
      if (!slId) {
        const created = await api.createShortlist('AI Shortlist');
        slId = created.id;
        setTargetShortlistId(slId);
      }
      await api.addShortlistItems(slId, {
        startupIds: result.matchedStartups.map((m) => m.id),
        privateNotes: `Added via STUDYLF AI: "${prompt || 'AI Shortlist'}"`,
      });
      await onRefreshWorkspace?.();
      setShortlistSavedMsg(`Saved ${result.matchedStartups.length} startups to your shortlist.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const suggestions = userRole === 'investor' ? INVESTOR_PROMPTS : FOUNDER_PROMPTS;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] pb-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F26522] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>STUDYLF AI Assistant</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl text-[#000000]">
              Startup Intelligence &amp; Shortlisting Copilot
            </h2>
            <p className="mt-1 text-xs text-[#737373]">
              Advisory analysis supporting human decisions — never auto-approves or auto-rejects
              funding applications.
            </p>
          </div>
          {result && (
            <span className="rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1 text-[11px] font-medium text-[#737373]">
              Mode: {result.configured ? result.aiMode : 'Database Heuristic Fallback'}
            </span>
          )}
        </div>

        {/* Context Selectors */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
              Target Startup Context
            </label>
            <select
              value={selectedStartupId}
              onChange={(e) => setSelectedStartupId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-sm text-[#16140F]"
            >
              <option value="">All Startups / General Query</option>
              {startups.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.industry} · {st.headquarters})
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
                    {a.startup_name} — {a.status}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Quick Action Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading || !selectedStartupId}
            onClick={() => runTask('startup_analysis')}
            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
          >
            Analyse Startup
          </button>
          <button
            type="button"
            disabled={loading || !selectedStartupId}
            onClick={() => runTask('auto_tag')}
            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
          >
            Auto-Generate Tags
          </button>
          {applications.length > 0 && (
            <button
              type="button"
              disabled={loading || !selectedAppId}
              onClick={() => runTask('application_analysis')}
              className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
            >
              Analyse Application
            </button>
          )}
          {userRole === 'investor' && (
            <>
              <button
                type="button"
                disabled={loading || !selectedStartupId}
                onClick={() => runTask('draft_offer')}
                className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
              >
                Draft Offer Terms
              </button>
              <button
                type="button"
                disabled={loading || !selectedStartupId}
                onClick={() => runTask('generate_assignment')}
                className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F] disabled:opacity-40"
              >
                Generate Assignment
              </button>
            </>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => runTask('meeting_summary', prompt || 'Founder diligence call')}
            className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F]"
          >
            Meeting Summary
          </button>
        </div>

        {/* Prompt Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!prompt.trim()) return;
            const task =
              userRole === 'investor' && /find|shortlist|match|show|best/i.test(prompt)
                ? 'ai_shortlist'
                : 'chat';
            runTask(task, prompt);
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              userRole === 'investor'
                ? 'Ask STUDYLF AI: e.g. "Find the best AI startups looking for seed funding"'
                : 'Ask STUDYLF AI about startup readiness, tags, or meeting preparation...'
            }
            className="flex-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#16140F] focus:border-[#16140F] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F26522] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#dc5617] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{loading ? 'Analysing...' : 'Ask AI'}</span>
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
                runTask(userRole === 'investor' ? 'ai_shortlist' : 'application_analysis', s);
              }}
              className="rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1 text-[11.5px] text-[#737373] hover:border-[#F26522] hover:text-[#16140F]"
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
          {(result.configurationNote || result.warning) && (
            <div className="flex items-start gap-2 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-3 text-xs text-[#737373]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F26522]" />
              <span>{result.warning || result.configurationNote}</span>
            </div>
          )}

          <div>
            <h3 className="font-serif text-2xl text-[#000000]">{result.headline}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#737373]">{result.summary}</p>
          </div>

          {result.sections?.map((sec) => (
            <div key={sec.title} className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <h4 className="text-xs font-semibold tracking-wider text-[#16140F] uppercase">
                {sec.title}
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-[#16140F]/85">
                {sec.items?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F26522]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Editable / Approvable Auto-Generated Tags */}
          {approvedTags.length > 0 && (
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#16140F] uppercase">
                  <Tag className="h-3.5 w-3.5 text-[#F26522]" />
                  <span>Review &amp; Approve Tags</span>
                </span>
                <button
                  type="button"
                  disabled={savingTag}
                  onClick={handleSaveApprovedTags}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f6806]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Approve &amp; Save Tags</span>
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {approvedTags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-xs font-semibold text-[#16140F]"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => setApprovedTags((prev) => prev.filter((x) => x !== t))}
                      className="text-[#737373] hover:text-[#F26522]"
                      aria-label={`Remove tag ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Matched Startups -> Save to Shortlist */}
          {result.matchedStartups?.length > 0 && userRole === 'investor' && (
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <select
                    value={targetShortlistId}
                    onChange={(e) => setTargetShortlistId(e.target.value)}
                    className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-medium text-[#16140F]"
                  >
                    <option value="">Create New Shortlist (&quot;AI Shortlist&quot;)</option>
                    {shortlists.map((sl) => (
                      <option key={sl.id} value={sl.id}>
                        {sl.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleSaveMatchedToShortlist}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#16140F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#F26522]"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>Save Matched Startups to Shortlist</span>
                </button>
              </div>
            </div>
          )}

          {result.draftText && onUseDraftText && (
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-4">
              <p className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Draft Output
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#16140F]">{result.draftText}</p>
              <button
                type="button"
                onClick={() => onUseDraftText(result.draftText)}
                className="mt-3 rounded-lg bg-[#16140F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#F26522]"
              >
                Copy Draft into Workspace Form
              </button>
            </div>
          )}

          {shortlistSavedMsg && (
            <p className="text-xs font-semibold text-[#138808]">{shortlistSavedMsg}</p>
          )}
        </div>
      )}
    </div>
  );
}
