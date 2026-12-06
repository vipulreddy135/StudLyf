import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
    title: 'Discover Indian Startups',
    description:
      'Explore high-conviction ventures emerging from Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, and regional hubs.',
  },
  {
    icon: TrendingUp,
    title: 'Browse Funding Opportunities',
    description:
      'Review active startup mandates across early and growth stages with structured round clarity.',
  },
  {
    icon: Filter,
    title: 'Filter by Industry and Funding Stage',
    description:
      'Narrow deal flow cleanly by AI, FinTech, SaaS, HealthTech, DeepTech, CleanTech, EdTech, or E-commerce.',
  },
  {
    icon: FileSearch,
    title: 'View Startup Profiles',
    description:
      'Evaluate problem statements, technical differentiation, founding teams, and regional footprint in one view.',
  },
  {
    icon: Bookmark,
    title: 'Save Startups',
    description:
      'Maintain a focused investor shortlist of ventures you want to track or evaluate further.',
  },
  {
    icon: Handshake,
    title: 'Connect with Founders',
    description:
      'Initiate direct, high-signal conversations with founders aligned with your investment thesis.',
  },
];

export function InvestorsSection({ savedStartups = [], onViewDetails, onJoinInvestor }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      data-nav-section="investors"
<<<<<<< Updated upstream
      className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-18 sm:py-24"
=======
      className="studylf-section bg-[var(--bg)]"
>>>>>>> Stashed changes
    >
      <div className="studylf-container">
        {/* Alternating Split Row 2 (Reversed): Text LEFT, Image RIGHT */}
        <div className="studylf-split">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-6"
          >
            <span
              id="investors"
              className="studylf-section-anchor studylf-eyebrow"
            >
              For Investors
            </span>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.12] text-[var(--text)]">
              High-Signal Deal Flow Across India.
            </h2>
            <p className="mt-3.5 font-sans text-[16px] leading-[1.68] text-[var(--text-muted)]">
              Built for angel investors, syndicates, family offices, and venture capital funds backing
              India&apos;s next generation of category-defining builders.
            </p>
          </motion.div>

          <div className="studylf-image-frame order-1 lg:order-2 lg:col-span-6">
            {/* PLACEHOLDER IMAGE: Replace with investor pitch review / venture partner briefing photography */}
            <img
              src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80"
              srcSet="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=75 600w, https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80 1200w"
              sizes="(max-width: 1024px) 100vw, 50vw"
              alt="Angel investors and venture partners reviewing early-stage startup deal flow"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </div>

        {/* Exact 6 Information Boxes: 3 columns × 2 rows on desktop, 2 cols tablet, 1 col mobile */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {INVESTOR_FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex h-full min-h-[204px] flex-col rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#E87048]/60 hover:shadow-md"
              >
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E87048]/20 bg-[#FFF5F0] text-[#E87048] transition-colors duration-200 group-hover:bg-[#E87048] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-sans text-[15.5px] font-bold text-[#171717]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#737373]">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* Saved Startups Watchlist + Prominent CTA */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: shouldReduceMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 shadow-2xs lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[#E87048]" />
                <span className="text-[14px] font-semibold text-[#171717]">
                  Saved Startups Watchlist
                </span>
              </div>
              <span className="rounded-full bg-[#FFF5F0] px-2.5 py-0.5 text-xs font-semibold text-[#E87048] tabular-nums">
                {savedStartups.length} saved
              </span>
            </div>

            {savedStartups.length === 0 ? (
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#737373]">
                Shortlist high-signal startups in the Investor Portal to track them here for
                diligence and founder outreach.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-[#EAEAEA]">
                {savedStartups.slice(0, 3).map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-[14px] font-semibold text-[#171717]">{item.name}</p>
                      <p className="text-[12px] text-[#737373]">
                        {item.category} · {item.stage} · {item.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewDetails(item)}
                      className="text-[12.5px] font-semibold text-[#E87048] transition-colors hover:text-[#D85C34] hover:underline"
                    >
                      Profile
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-start lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={onJoinInvestor}
              className="studylf-btn-primary group inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-[14.5px] font-semibold lg:w-auto"
            >
              <span>Discover Investment Opportunities</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
