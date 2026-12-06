import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ECOSYSTEM_CAPABILITIES = [
  {
    id: 'investors',
    index: '01',
    title: 'Investor Discovery & Mandates',
    summary: 'Discover angel investors, syndicates, and venture funds aligned with your sector, stage, and geography.',
    cta: 'Find Investors',
    action: { type: 'route', target: '/investors' },
  },
  {
    id: 'grants',
    index: '02',
    title: 'Government Grants & Schemes',
    summary: 'Track official central and state programmes with verified eligibility, award structures, and live deadlines.',
    cta: 'Explore Grants',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'mentorship',
    index: '03',
    title: 'Operator Mentorship',
    summary: 'Connect with experienced founders and operators for guidance on product, GTM, and fundraising readiness.',
    cta: 'Meet Mentors',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'expert-help',
    index: '04',
    title: 'Domain & Diligence Experts',
    summary: 'Engage legal, finance, incorporation, and technical specialists who understand early-stage Indian ventures.',
    cta: 'Get Expert Help',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'events',
    index: '05',
    title: 'Founder & Capital Workflows',
    summary: 'Manage startup profiles, investor shortlists, due diligence requests, and offer proposals in dedicated workspaces.',
    cta: 'Founder Portal',
    action: { type: 'route', target: '/founders' },
  },
  {
    id: 'get-featured',
    index: '06',
    title: 'Ecosystem Stories',
    summary: 'Explore founder journeys and regional startup spotlights across Bengaluru, Mumbai, Delhi NCR, Hyderabad, and beyond.',
    cta: 'Watch Stories',
    action: { type: 'section', target: 'reels' },
  },
];

export function EcosystemSection({ onNavigateSection }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const handleAction = (action) => {
    if (action.type === 'route') {
      navigate(action.target);
      return;
    }
    if (onNavigateSection) {
      onNavigateSection(action.target);
      return;
    }
    const targetEl = document.getElementById(action.target);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="ecosystem"
      data-nav-section="ecosystem"
      className="studylf-section bg-[var(--surface)]"
    >
      <div className="studylf-container">
        {/* Alternating Split Row 1: Image LEFT, Text RIGHT */}
        <div className="studylf-split mb-14">
          <div className="studylf-image-frame lg:col-span-6">
            {/* PLACEHOLDER IMAGE: Replace with Indian founders & mentors collaborating around a table */}
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
              srcSet="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=75 600w, https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80 1200w"
              sizes="(max-width: 1024px) 100vw, 50vw"
              alt="Founders, mentors, and domain experts collaborating in a startup session"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="studylf-eyebrow">
              Ecosystem Architecture
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.1] text-[var(--text)]">
              Everything around your startup, connected in one place.
            </h2>
            <p className="mt-4 font-sans text-[15.5px] leading-[1.68] text-[var(--text-muted)]">
              Rather than scattering discovery, grants, mentorship, and fundraising across
              disconnected directories, STUDLYF brings every ecosystem layer onto one structured,
              permission-aware foundation.
            </p>
          </motion.div>
        </div>

        {/* Hairline-Divided Capability List */}
        <div className="border-t border-[var(--border)]">
            {ECOSYSTEM_CAPABILITIES.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col gap-3 border-b border-[#E3E0D9] py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 font-mono text-xs text-[#7A5C24] tabular-nums">
                    {item.index}
                  </span>
                  <div>
                    <h3 className="font-sans text-[16px] font-semibold text-[#15181B]">
                      {item.title}
                    </h3>
                    <p className="mt-1 max-w-xl text-[13.5px] leading-relaxed text-[#545B62]">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAction(item.action)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-center font-sans text-xs font-semibold tracking-[0.06em] text-[var(--accent)] uppercase transition-colors hover:text-[var(--text)]"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
