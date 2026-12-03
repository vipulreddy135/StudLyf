import React from 'react';
import { Linkedin, Mail, Globe, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function Footer({ onOpenInfo, onNavigateSection }) {
  const handleAnchor = (e, sectionId) => {
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <footer className="bg-[#FFFFFF] pt-14 pb-10 text-[#16140F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#EAEAEA] pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              onClick={(e) => handleAnchor(e, 'top')}
              className="inline-block"
              aria-label="Back to top"
            >
              <BrandLogo size="lg" />
            </a>
            <p className="mt-4 max-w-sm text-[15px] font-medium text-[#16140F]">
              Empowering India&apos;s Startup Ecosystem.
            </p>
            <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-[#737373]">
              Connecting Indian startup founders, entrepreneurs, angel investors, and venture
              capitalists across India&apos;s innovation hubs.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STUDYLF on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F] transition-colors hover:border-[#F26522] hover:text-[#F26522]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="STUDYLF on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] text-xs font-bold text-[#16140F] transition-colors hover:border-[#F26522] hover:text-[#F26522]"
              >
                𝕏
              </a>
              <button
                type="button"
                onClick={() => onOpenInfo('contact')}
                aria-label="Contact STUDYLF"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F] transition-colors hover:border-[#138808] hover:text-[#138808]"
              >
                <Mail className="h-4 w-4" />
              </button>
              <a
                href="#ecosystem"
                onClick={(e) => handleAnchor(e, 'ecosystem')}
                aria-label="Explore India Startup Ecosystem Map"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F] transition-colors hover:border-[#16140F]"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#737373] uppercase">
              Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14.5px]">
              <li>
                <a
                  href="#discover"
                  onClick={(e) => handleAnchor(e, 'discover')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  Discover Startups
                </a>
              </li>
              <li>
                <a
                  href="#investors"
                  onClick={(e) => handleAnchor(e, 'investors')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  For Investors
                </a>
              </li>
              <li>
                <a
                  href="#founders"
                  onClick={(e) => handleAnchor(e, 'founders')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  For Founders
                </a>
              </li>
              <li>
                <a
                  href="#ecosystem"
                  onClick={(e) => handleAnchor(e, 'ecosystem')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  India Ecosystem Map
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => handleAnchor(e, 'about')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#737373] uppercase">
              Connect &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14.5px]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('contact')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms')}
                  className="text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#16140F]/80 transition-colors hover:text-[#F26522]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-[13px] text-[#737373] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} STUDYLF. Empowering India&apos;s Startup Ecosystem.</p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#F26522]" />
            <span>India&apos;s Startup &amp; Investor Ecosystem</span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#138808]" />
          </p>
        </div>
      </div>
    </footer>
  );
}
