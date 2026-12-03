import React, { useEffect, useState } from 'react';
import indiaMap from '@svg-maps/india';
import {
  Bookmark,
  CheckCircle2,
  Globe,
  MapPin,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { STARTUP_CATEGORIES } from '../data/ecosystemData';
import { StartupLogo } from './StartupLogo';

function ModalShell({ open, onClose, title, maxWidth = 'max-w-2xl', children }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16140F]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-[#EAEAEA] bg-[#FAFAF8] p-6 shadow-xl sm:p-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#737373] transition-colors hover:border-[#16140F] hover:text-[#16140F]"
        >
          <X className="h-4.5 w-4.5" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function StartupDetailModal({ startup, isSaved, onToggleSave, onClose }) {
  const [showConnectForm, setShowConnectForm] = useState(false);
  const [connectSent, setConnectSent] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    setShowConnectForm(false);
    setConnectSent(false);
    setNote('');
  }, [startup?.id]);

  if (!startup) return null;

  const handleConnectSubmit = (e) => {
    e.preventDefault();
    setConnectSent(true);
  };

  return (
    <ModalShell open={Boolean(startup)} onClose={onClose} title={`${startup.name} details`}>
      <div className="pr-10">
        <div className="flex flex-wrap items-center gap-3.5">
          <StartupLogo startup={startup} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-2xl text-[#000000] sm:text-3xl">{startup.name}</h3>
              {startup.isSample && (
                <span className="rounded-full border border-[#EAEAEA] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#737373]">
                  Demo Profile
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm font-medium text-[#737373]">
              {startup.category} · {startup.stage} · {startup.location}
            </p>
          </div>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4 sm:grid-cols-3">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
            Official Website
          </span>
          {startup.website ? (
            <a
              href={startup.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#16140F] hover:text-[#F26522] hover:underline"
            >
              <Globe className="h-3.5 w-3.5 text-[#138808]" />
              <span>{startup.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
            </a>
          ) : (
            <p className="mt-0.5 text-sm font-semibold text-[#16140F]">N/A</p>
          )}
        </div>
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
            Founders
          </span>
          <p className="mt-0.5 text-sm font-semibold text-[#16140F]">{startup.founders}</p>
        </div>
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-[#737373] uppercase">
            Headquarters
          </span>
          <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#16140F]">
            <MapPin className="h-3.5 w-3.5 text-[#F26522]" />
            {startup.location}
          </p>
        </div>
      </div>

      {/* Problem & Solution */}
      <div className="mt-6 space-y-4">
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <h4 className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
            Overview
          </h4>
          <p className="mt-1.5 text-[15px] leading-relaxed text-[#16140F]">
            {startup.shortDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
            <h4 className="text-xs font-semibold tracking-wider text-[#F26522] uppercase">
              Problem
            </h4>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#737373]">{startup.problem}</p>
          </div>
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
            <h4 className="text-xs font-semibold tracking-wider text-[#138808] uppercase">
              Solution
            </h4>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#737373]">{startup.solution}</p>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
          <h4 className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
            Profile Highlights
          </h4>
          <ul className="mt-2.5 space-y-2">
            {startup.highlights.map((hl) => (
              <li key={hl} className="flex items-start gap-2 text-[14px] text-[#16140F]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#138808]" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Connect Form or Action Buttons */}
      {showConnectForm ? (
        <div className="mt-6 rounded-xl border border-[#EAEAEA] bg-white p-5">
          {connectSent ? (
            <div className="text-center py-3">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#138808]" />
              <h4 className="mt-2 font-serif text-xl text-[#16140F]">
                Introduction Request Queued
              </h4>
              <p className="mt-1 text-sm text-[#737373]">
                Preview confirmation: your message for <strong>{startup.name}</strong> has been
                captured in this demo session.
              </p>
            </div>
          ) : (
            <form onSubmit={handleConnectSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#16140F]">
                  Connect with {startup.founders}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowConnectForm(false)}
                  className="text-xs font-medium text-[#737373] hover:text-[#16140F]"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your Name / Fund"
                  className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2 text-sm text-[#16140F] focus:border-[#16140F] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="Work Email"
                  className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2 text-sm text-[#16140F] focus:border-[#16140F] focus:outline-none"
                />
              </div>
              <textarea
                rows={3}
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`Introduce yourself and share why ${startup.name} fits your investment thesis...`}
                className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2 text-sm text-[#16140F] focus:border-[#16140F] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F26522] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#dc5617]"
              >
                <Send className="h-4 w-4" />
                <span>Send Introduction Note</span>
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAEAEA] pt-5">
          <button
            type="button"
            onClick={() => onToggleSave(startup.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
              isSaved
                ? 'border-[#F26522]/40 bg-[#F26522]/10 text-[#F26522]'
                : 'border-[#EAEAEA] bg-white text-[#16140F] hover:border-[#16140F]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#F26522]' : ''}`} />
            <span>{isSaved ? 'Saved to Watchlist' : 'Save Startup'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowConnectForm(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#16140F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black"
          >
            <Send className="h-4 w-4 text-[#F26522]" />
            <span>Connect with Founder</span>
          </button>
        </div>
      )}
    </ModalShell>
  );
}

export function AuthJoinModal({ mode, onClose, onSignInSuccess, onAddFounderStartup }) {
  const [activeTab, setActiveTab] = useState(mode === 'signin' ? 'signin' : mode || 'founder');
  const [submitted, setSubmitted] = useState(false);

  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Founder Onboarding fields
  const [startupName, setStartupName] = useState('');
  const [founderName, setFounderName] = useState('');
  const [category, setCategory] = useState(STARTUP_CATEGORIES[0]);
  const [stage, setStage] = useState('Pre-Seed');
  const [city, setCity] = useState('Bengaluru');
  const [stateId, setStateId] = useState('ka');
  const [website, setWebsite] = useState('');
  const [shortPitch, setShortPitch] = useState('');

  // Investor Onboarding fields
  const [investorName, setInvestorName] = useState('');
  const [firmName, setFirmName] = useState('');
  const [investorType, setInvestorType] = useState('Angel Investor');

  useEffect(() => {
    if (mode === 'signin') setActiveTab('signin');
    else if (mode === 'investor') setActiveTab('investor');
    else setActiveTab('founder');
    setSubmitted(false);
  }, [mode]);

  if (!mode) return null;

  const handleSignIn = (e) => {
    e.preventDefault();
    const displayName = email.split('@')[0] || 'Member';
    onSignInSuccess({ name: displayName, role: 'Member' });
    onClose();
  };

  const handleFounderSubmit = (e) => {
    e.preventDefault();
    const words = startupName.trim().split(/\s+/);
    const monogram =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : startupName.trim().slice(0, 2).toUpperCase();
    const matchedState = indiaMap.locations.find((l) => l.id === stateId);
    const stateName = matchedState ? matchedState.name : 'India';
    const cleanCity = city.split(',')[0].trim();

    const rawSite = website.trim();
    const formattedSite = rawSite
      ? rawSite.startsWith('http')
        ? rawSite
        : `https://${rawSite}`
      : `https://${startupName.trim().toLowerCase().replace(/\s+/g, '')}.in`;

    onAddFounderStartup({
      id: `custom-${Date.now()}`,
      name: startupName.trim(),
      industry: category,
      monogram: monogram || 'ST',
      accent: '#F26522',
      category,
      shortDescription: shortPitch.trim(),
      stage,
      stateId,
      stateName,
      headquarters: cleanCity,
      city: cleanCity,
      location: `${cleanCity}, ${stateName}`,
      website: formattedSite,
      fundingAsk: `${stage} (Founder Submitted)`,
      popularityScore: 95,
      featuredRank: 0,
      foundedYear: 2026,
      founders: founderName.trim(),
      founderRole: 'Founding Team',
      problem: 'Submitted during interactive session on STUDYLF.',
      solution: shortPitch.trim(),
      highlights: [
        `Active ${stage} venture headquartered in ${cleanCity}, ${stateName}`,
        `Industry focus: ${category}`,
        'Added directly in current browser session',
      ],
      isSample: true,
    });
    onSignInSuccess({ name: founderName.trim(), role: 'Founder' });
    setSubmitted(true);
  };

  const handleInvestorSubmit = (e) => {
    e.preventDefault();
    onSignInSuccess({ name: investorName.trim(), role: investorType });
    setSubmitted(true);
  };

  return (
    <ModalShell
      open={Boolean(mode)}
      onClose={onClose}
      title="Join or Sign In to STUDYLF"
      maxWidth="max-w-xl"
    >
      <div className="pr-8">
        <span className="text-xs font-semibold tracking-[0.14em] text-[#F26522] uppercase">
          STUDYLF Network Access
        </span>
        <h3 className="mt-1 font-serif text-3xl text-[#000000]">
          {activeTab === 'signin'
            ? 'Welcome Back to STUDYLF'
            : activeTab === 'investor'
              ? 'Join as an Investor'
              : 'Bring Your Startup to STUDYLF'}
        </h3>
      </div>

      {/* Mode Switcher */}
      <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#EAEAEA] bg-white p-1">
        {[
          { id: 'founder', label: 'Founder' },
          { id: 'investor', label: 'Investor' },
          { id: 'signin', label: 'Sign In' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setSubmitted(false);
            }}
            className={`rounded-lg py-2 text-[13.5px] font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#16140F] text-white'
                : 'text-[#737373] hover:text-[#16140F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {submitted ? (
        <div className="mt-6 rounded-xl border border-[#EAEAEA] bg-white p-7 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#138808]" />
          <h4 className="mt-3 font-serif text-2xl text-[#16140F]">
            {activeTab === 'founder'
              ? 'Startup Added to Preview Directory'
              : 'Investor Profile Ready'}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[#737373]">
            {activeTab === 'founder'
              ? `${startupName} is now visible at the top of the Discover Startups section in this session.`
              : `Welcome, ${investorName}. You can now bookmark startups and request founder introductions across the directory.`}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-lg bg-[#F26522] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#dc5617]"
          >
            Explore Directory
          </button>
        </div>
      ) : activeTab === 'signin' ? (
        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.in"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#16140F] focus:border-[#16140F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#16140F] focus:border-[#16140F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#16140F] py-3 text-sm font-semibold text-white hover:bg-black"
          >
            Sign In to STUDYLF
          </button>
          <p className="text-center text-xs text-[#737373]">
            Preview session mode — local demo state only.
          </p>
        </form>
      ) : activeTab === 'founder' ? (
        <form onSubmit={handleFounderSubmit} className="mt-6 space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Startup Name
              </label>
              <input
                type="text"
                required
                value={startupName}
                onChange={(e) => setStartupName(e.target.value)}
                placeholder="e.g., BharatGrid AI"
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Founder Name(s)
              </label>
              <input
                type="text"
                required
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
                placeholder="e.g., Aditi Sharma"
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Industry Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              >
                {STARTUP_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Funding Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              >
                <option value="Pre-Seed">Pre-Seed</option>
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                State / Union Territory
              </label>
              <select
                value={stateId}
                onChange={(e) => setStateId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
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
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Headquarters City
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
              Official Website (Optional)
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="e.g., bharatgrid.in"
              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
              Short Product Description
            </label>
            <textarea
              rows={3}
              required
              value={shortPitch}
              onChange={(e) => setShortPitch(e.target.value)}
              placeholder="Describe what you are building and who it serves in India..."
              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#F26522] py-3 text-sm font-semibold text-white hover:bg-[#dc5617]"
          >
            Publish Startup to Directory
          </button>
        </form>
      ) : (
        <form onSubmit={handleInvestorSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                value={investorName}
                onChange={(e) => setInvestorName(e.target.value)}
                placeholder="Vikram Kapoor"
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
                Investor Type
              </label>
              <select
                value={investorType}
                onChange={(e) => setInvestorType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              >
                <option>Angel Investor</option>
                <option>Venture Capital</option>
                <option>Angel Syndicate</option>
                <option>Family Office</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-[#737373] uppercase">
              Firm / Syndicate Name (Optional)
            </label>
            <input
              type="text"
              value={firmName}
              onChange={(e) => setFirmName(e.target.value)}
              placeholder="e.g., Deccan Seed Partners"
              className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
            />
          </div>

          <div className="rounded-lg border border-[#EAEAEA] bg-white p-3.5 text-xs text-[#737373]">
            <div className="flex items-center gap-2 font-semibold text-[#16140F]">
              <ShieldCheck className="h-4 w-4 text-[#138808]" />
              <span>Investor Access Includes</span>
            </div>
            <p className="mt-1">
              Full startup profile browsing, watchlist bookmarking, and direct founder
              introduction requests.
            </p>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#16140F] py-3 text-sm font-semibold text-white hover:bg-black"
          >
            Create Investor Profile
          </button>
        </form>
      )}
    </ModalShell>
  );
}

export function SavedDrawerModal({ open, onClose, savedStartups, onViewDetails, onToggleSave }) {
  return (
    <ModalShell open={open} onClose={onClose} title="Saved Startups Watchlist" maxWidth="max-w-lg">
      <div className="pr-8">
        <span className="text-xs font-semibold tracking-[0.14em] text-[#F26522] uppercase">
          Investor Watchlist
        </span>
        <h3 className="mt-1 font-serif text-2xl text-[#000000]">
          Saved Startups ({savedStartups.length})
        </h3>
      </div>

      {savedStartups.length === 0 ? (
        <p className="mt-5 text-sm text-[#737373]">
          You haven&apos;t saved any startups yet. Use the bookmark icon on any startup card to
          build your shortlist.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {savedStartups.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <StartupLogo startup={item} size="sm" />
                <div>
                  <p className="text-sm font-bold text-[#16140F]">{item.name}</p>
                  <p className="text-xs text-[#737373]">
                    {item.category} · {item.stage} · {item.location}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewDetails(item);
                  }}
                  className="rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#16140F] hover:border-[#16140F]"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  className="rounded-lg px-2 py-1.5 text-xs font-medium text-[#737373] hover:text-[#F26522]"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ModalShell>
  );
}

export function LegalInfoModal({ infoType, onClose }) {
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    setContactSent(false);
  }, [infoType]);

  if (!infoType) return null;

  const titles = {
    contact: 'Contact STUDYLF',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
  };

  return (
    <ModalShell
      open={Boolean(infoType)}
      onClose={onClose}
      title={titles[infoType] || 'Information'}
      maxWidth="max-w-lg"
    >
      <div className="pr-8">
        <span className="text-xs font-semibold tracking-[0.14em] text-[#737373] uppercase">
          STUDYLF
        </span>
        <h3 className="mt-1 font-serif text-2xl text-[#000000]">{titles[infoType]}</h3>
      </div>

      {infoType === 'contact' && (
        <div className="mt-5">
          {contactSent ? (
            <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#138808]" />
              <p className="mt-2 font-semibold text-[#16140F]">Message Received</p>
              <p className="mt-1 text-sm text-[#737373]">
                Thank you for reaching out to the STUDYLF ecosystem team.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setContactSent(true);
              }}
              className="space-y-3.5"
            >
              <p className="text-sm text-[#737373]">
                Questions about ecosystem partnerships, founder onboarding, or investor verification?
              </p>
              <input
                type="text"
                required
                placeholder="Your Name"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                placeholder="How can we help?"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm focus:border-[#16140F] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#16140F] py-2.5 text-sm font-semibold text-white hover:bg-black"
              >
                Send Inquiry
              </button>
            </form>
          )}
        </div>
      )}

      {infoType === 'privacy' && (
        <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#737373]">
          <p>
            STUDYLF respects founder and investor confidentiality. Any sample profiles, watchlist
            items, and preview forms in this web application are stored solely in your local
            browser session.
          </p>
          <p>
            When connecting production accounts, STUDYLF applies principle-of-least-privilege
            access controls so pitch data is shared only with explicitly approved investors.
          </p>
        </div>
      )}

      {infoType === 'terms' && (
        <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#737373]">
          <p>
            STUDYLF serves as a discovery and connection platform for India&apos;s startup and
            investor community. Listings marked as sample profiles are illustrative demonstrations
            only and do not constitute investment advice or securities solicitation.
          </p>
          <p>
            Founders and investors are responsible for independent due diligence and applicable
            regulatory compliance under Indian law.
          </p>
        </div>
      )}
    </ModalShell>
  );
}
