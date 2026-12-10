import React, { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api, getStoredToken } from '../../services/api';

const FOUNDER_SUGGESTED_PROMPTS = [
  'How can I find investors?',
  'Which grants match my startup?',
  'Help me improve my pitch deck.',
  'How can I prepare for a funding round?',
  'What are my next startup milestones?',
];

const INVESTOR_SUGGESTED_PROMPTS = [
  'Find AI startups seeking seed funding.',
  'Show FinTech startups headquartered in Bengaluru.',
  'Compare the startups in my shortlist.',
  'Summarize my pending applications.',
  'Prepare due diligence questions for this startup.',
];

export function StudylfAiPanel({
  userRole = 'founder',
  startups = [],
  applications = [],
  shortlists = [],
  initialStartupId = '',
  initialApplicationId = '',
  onRefreshWorkspace,
}) {
  const [selectedStartupId, setSelectedStartupId] = useState(
    initialStartupId || startups[0]?.id || ''
  );
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const suggestedPrompts =
    userRole === 'investor' ? INVESTOR_SUGGESTED_PROMPTS : FOUNDER_SUGGESTED_PROMPTS;

  const sendMessage = async (text) => {
    const clean = (text || prompt).trim();
    if (!clean || loading) return;

    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setError('');
    setLoading(true);

    if (!getStoredToken()) {
      setLoading(false);
      setError(
        'Live AI responses require an authenticated backend session with GEMINI_API_KEY or OPENAI_API_KEY configured on the server. Connect your API key to enable live AI chat.'
      );
      return;
    }

    try {
      const data = await api.runAiAssist({
        taskType: 'chat',
        prompt: clean,
        startupId: selectedStartupId || null,
        applicationId: initialApplicationId || applications[0]?.id || null,
        shortlistId: shortlists[0]?.id || null,
      });

      const assistantMsg = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        text: data.summary || data.answer || 'Analysis completed.',
        highlights: data.highlights || [],
        provider: data.provider || 'STUDYLF AI',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      await onRefreshWorkspace?.();
    } catch (err) {
      setError(
        err?.message ||
          'STUDYLF AI is currently unavailable. Verify GEMINI_API_KEY or OPENAI_API_KEY on the server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#3B49DF] uppercase">
            AI Workspace Assistant
          </span>
          <h1 className="mt-1 font-serif text-[28px] leading-tight text-[#0E1012] sm:text-[32px]">
            STUDYLF AI
          </h1>
          <p className="mt-1 text-sm text-[#4E5258] sm:text-[15px]">
            Ask questions about investor readiness, grant matching, pitch decks, and upcoming
            milestones.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {startups.length > 0 && (
            <select
              value={selectedStartupId}
              onChange={(e) => setSelectedStartupId(e.target.value)}
              aria-label="Select startup context"
              className="h-10 rounded-lg border border-[#DCDCD4] bg-white px-3 text-xs font-semibold text-[#0E1012]"
            >
              {startups.map((s) => (
                <option key={s.id} value={s.id}>
                  Context: {s.name}
                </option>
              ))}
            </select>
          )}

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError('');
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#DCDCD4] bg-white px-3.5 text-xs font-semibold text-[#4E5258] transition hover:border-[#0E1012] hover:text-[#0E1012]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Suggested Prompts */}
      <div className="rounded-2xl border border-[#DCDCD4] bg-white p-5">
        <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#4E5258] uppercase">
          Suggested Questions
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestedPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(q)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCDCD4] bg-[#F8F8FA] px-3.5 py-2 text-xs font-medium text-[#0E1012] transition hover:border-[#3B49DF] hover:bg-[#EEF0FC] hover:text-[#2F3CC8] disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3 text-[#3B49DF]" aria-hidden="true" />
              <span>{q}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-[#DCDCD4] bg-white shadow-xs">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 && !loading && !error && (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF0FC] text-[#3B49DF]">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-serif text-xl text-[#0E1012]">
                Start a conversation with STUDYLF AI
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-[#4E5258]">
                Select one of the suggested questions above or type your own question below.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                  msg.role === 'user'
                    ? 'bg-[#2F3CC8] text-white'
                    : 'border border-[#DCDCD4] bg-[#F8F8FA] text-[#0E1012]'
                }`}
              >
                <p>{msg.text}</p>
                {msg.highlights?.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-[#DCDCD4] pt-2 text-xs text-[#4E5258]">
                    {msg.highlights.map((h, i) => (
                      <li key={i}>• {h}</li>
                    ))}
                  </ul>
                )}
                <p
                  className={`mt-1.5 font-mono text-[10px] ${
                    msg.role === 'user' ? 'text-white/75' : 'text-[#6B7280]'
                  }`}
                >
                  {msg.role === 'user' ? 'You' : msg.provider || 'STUDYLF AI'} · {msg.timestamp}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#4E5258]">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B49DF]" />
              <span>Analyzing your startup context...</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed font-medium text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">Live AI Service Unavailable</p>
                <p className="mt-0.5 text-amber-800">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(prompt);
          }}
          className="flex items-center gap-2.5 border-t border-[#DCDCD4] bg-[#FCFCFA] p-4"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask STUDYLF AI about investors, grants, or milestones..."
            aria-label="Ask STUDYLF AI"
            className="h-11 flex-1 rounded-xl border border-[#DCDCD4] bg-white px-4 text-sm text-[#0E1012] placeholder:text-[#6B7280] focus:border-[#3B49DF] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0E1012] px-5 text-sm font-semibold text-white transition hover:bg-[#3B49DF] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Send</span>
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
