import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Compass,
  FileSearch,
  Filter,
  Handshake,
  TrendingUp,
} from 'lucide-react';

const INVESTOR_FEATURES = [
  {
    icon: Compass,
    title: 'Discover Indian startups',
    description:
      'Explore high-conviction ventures emerging from Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, and regional hubs.',
  },
  {
    icon: TrendingUp,
    title: 'Browse funding opportunities',
    description:
      'Review active startup mandates across early and growth stages with structured round clarity.',
  },
  {
    icon: Filter,
    title: 'Filter by industry and funding stage',
    description:
      'Narrow deal flow cleanly by AI, FinTech, SaaS, HealthTech, DeepTech, CleanTech, EdTech, or E-commerce.',
  },
  {
    icon: FileSearch,
    title: 'View startup profiles',
    description:
      'Evaluate problem statements, technical differentiation, founding teams, and regional footprint in one view.',
  },
  {
    icon: Bookmark,
    title: 'Save startups',
    description:
      'Maintain a focused investor shortlist of ventures you want to track or evaluate further.',
  },
  {
    icon: Handshake,
    title: 'Connect with founders',
    description:
      'Initiate direct, high-signal conversations with founders aligned with your investment thesis.',
  },
];

export function InvestorsSection({ savedStartups, onViewDetails, onJoinInvestor }) {
  return (
    <section
      id="investors"
      className="scroll-mt-18 border-b border-[#EAEAEA] bg-[#F5F5F0] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Narrative + Watchlist Preview + CTA */}
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold tracking-[0.14em] text-[#138808] uppercase">
              For Investors
            </span>
            <h2 className="mt-2 font-serif text-[34px] leading-[1.12] text-[#000000] sm:text-[42px] lg:text-[46px]">
              High-Signal Deal Flow Across India.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.68] text-[#737373]">
              Built for angel investors, syndicates, family offices, and venture capital funds
              backing India&apos;s next generation of category-defining builders.
            </p>

            {/* Saved Startups Shortlist */}
            <div className="mt-7 rounded-xl border border-[#EAEAEA] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-[#F26522]" />
                  <span className="text-[13.5px] font-semibold text-[#16140F]">
                    Saved Startups Watchlist
                  </span>
                </div>
                <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-xs font-semibold text-[#16140F] tabular-nums">
                  {savedStartups.length} saved
                </span>
              </div>

              {savedStartups.length === 0 ? (
                <p className="mt-3.5 text-[13.5px] leading-relaxed text-[#737373]">
                  Use the bookmark icon on any startup in Discover Startups to save it here for
                  diligence and founder outreach.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#EAEAEA]">
                  {savedStartups.slice(0, 3).map((item) => (
                    <li key={item.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="text-[14px] font-semibold text-[#16140F]">{item.name}</p>
                        <p className="text-[12px] text-[#737373]">
                          {item.category} · {item.stage} · {item.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onViewDetails(item)}
                        className="text-[12.5px] font-semibold text-[#F26522] hover:underline"
                      >
                        Profile
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={onJoinInvestor}
                className="group inline-flex items-center gap-2.5 rounded-lg bg-[#16140F] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16140F]"
              >
                <span>Discover Investment Opportunities</span>
                <ArrowRight className="h-4 w-4 text-[#F26522] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          {/* Right 6-Feature Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {INVESTOR_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-[#EAEAEA] bg-white p-6 transition-colors hover:border-[#138808]/35"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] text-[#138808]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-sans text-[16px] font-bold text-[#16140F]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#737373]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
