import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const ROUTE_META = {
  '/investors': { badge: 'Investor Portal', accent: 'For Investors' },
  '/founders': { badge: 'Founder Hub', accent: 'For Founders' },
  '/mentors': { badge: 'Mentor Network', accent: 'For Mentors' },
  '/opportunities': { badge: 'Discovery Workspace', accent: 'Opportunities' },
  '/about': { badge: 'Ecosystem Story', accent: 'About Us' },
};

export function SubpageHeader({ userSession, onOpenAuth, onOpenWorkspace }) {
  const { pathname } = useLocation();
  const meta = ROUTE_META[pathname];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="studylf-container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-[14px] font-medium tracking-[0.22em] text-[var(--text)] uppercase transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>STUDLYF</span>
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          </Link>

          <span className="hidden h-4 w-px bg-[var(--border)] sm:inline-block" aria-hidden="true" />

          {meta ? (
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              {meta.badge}
            </span>
          ) : (
            <Link
              to="/"
              className="hidden items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/"
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-sans text-[12px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--text)] md:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          {userSession ? (
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="studylf-btn-primary rounded-lg px-4 py-1.5 font-sans text-[12px] font-medium tracking-[0.04em] sm:text-[13px]"
            >
              Open Workspace
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth?.('login')}
                className="studylf-btn-secondary rounded-lg px-3.5 py-1.5 font-sans text-[12px] font-medium tracking-[0.04em] sm:px-4 sm:text-[13px]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenAuth?.(
                    pathname === '/investors'
                      ? 'investor'
                      : pathname === '/mentors'
                        ? 'mentor'
                        : 'founder'
                  )
                }
                className="studylf-btn-primary hidden rounded-lg px-4 py-1.5 font-sans text-[12px] font-medium tracking-[0.04em] sm:inline-flex sm:text-[13px]"
              >
                Join Network
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
