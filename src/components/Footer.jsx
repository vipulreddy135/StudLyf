import React from 'react';
import { Linkedin, Mail, Globe, ArrowUpRight } from 'lucide-react';

export function Footer({ onOpenInfo, onNavigateSection }) {
  const handleAnchor = (e, sectionId) => {
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <footer className="border-t border-[var(--border-strong)] bg-[var(--bg-dark)] pt-14 pb-24 text-[var(--text-on-dark)]">
      <div className="studylf-container">
        <div className="grid grid-cols-1 gap-10 border-b border-white/15 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              onClick={(e) => handleAnchor(e, 'top')}
              className="inline-flex items-center gap-2 font-mono text-[15px] font-semibold tracking-[0.2em] text-[var(--text-on-dark)] uppercase"
              aria-label="Back to top"
            >
              <span>STUDLYF</span>
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            </a>
            <p className="mt-4 max-w-sm font-sans text-[15px] font-medium text-[var(--text-on-dark)]">
              Empowering India&apos;s Startup Ecosystem.
            </p>
            <p className="mt-2 max-w-sm font-sans text-[14px] leading-relaxed text-[var(--text-muted-on-dark)]">
              Connecting Indian startup founders, entrepreneurs, angel investors, and venture
              capitalists across India&apos;s innovation hubs.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STUDYLF on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-[var(--text-on-dark)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STUDYLF on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-xs font-bold text-[var(--text-on-dark)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                𝕏
              </a>
              <button
                type="button"
                onClick={() => onOpenInfo('contact')}
                aria-label="Contact STUDYLF"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-[var(--text-on-dark)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Mail className="h-4 w-4" />
              </button>
              <a
                href="#top"
                onClick={(e) => handleAnchor(e, 'top')}
                aria-label="Explore India Startup Map"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-[var(--text-on-dark)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-[var(--text-muted-on-dark)] uppercase">
              Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5 font-sans text-[14.5px]">
              <li>
                <a
                  href="/investors"
                  onClick={(e) => handleAnchor(e, '/investors')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  For Investors
                </a>
              </li>
              <li>
                <a
                  href="/founders"
                  onClick={(e) => handleAnchor(e, '/founders')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  For Founders
                </a>
              </li>
              <li>
                <a
                  href="/mentors"
                  onClick={(e) => handleAnchor(e, '/mentors')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  For Mentors
                </a>
              </li>
              <li>
                <a
                  href="/opportunities"
                  onClick={(e) => handleAnchor(e, '/opportunities')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  Opportunities
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleAnchor(e, '/about')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-[var(--text-muted-on-dark)] uppercase">
              Connect &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5 font-sans text-[14.5px]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('contact')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms')}
                  className="text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--text-on-dark)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 font-mono text-[12px] text-[var(--text-muted-on-dark)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} STUDYLF. Empowering India&apos;s Startup Ecosystem.</p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span>India&apos;s Startup &amp; Investor Ecosystem</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
