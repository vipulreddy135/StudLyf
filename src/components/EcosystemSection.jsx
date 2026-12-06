import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ECOSYSTEM_CAPABILITIES = [
  {
    id: 'mentorship',
    index: '01',
    title: 'Mentorship & Operator Access',
    summary:
      'Direct guidance from seasoned Indian founders and product operators on strategy, GTM, and fundraising.',
    cta: 'Meet Mentors',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'investors',
    index: '02',
    title: 'Investor Discovery',
    summary:
      'Connect with angel investors, syndicates, and institutional funds aligned with your sector and stage.',
    cta: 'Find Investors',
    action: { type: 'route', target: '/investors' },
  },
  {
    id: 'grants',
    index: '03',
    title: 'Official & Private Grants',
    summary:
      'Navigate central and state startup schemes, non-dilutive capital, eligibility rules, and deadlines.',
    cta: 'Explore Grants',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'experts',
    index: '04',
    title: 'Legal, Finance & Tech Specialists',
    summary:
      'Engage vetted specialists across incorporation, compliance, design, engineering, and growth.',
    cta: 'Get Expert Help',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'events',
    index: '05',
    title: 'Workshops & Pitch Events',
    summary:
      'Discover ecosystem workshops, founder roundtables, pitch competitions, and regional meetups.',
    cta: 'Explore Events',
    action: { type: 'route', target: '/founders' },
  },
  {
    id: 'featured',
    index: '06',
    title: 'Founder Stories & Showcase',
    summary:
      'Share product milestones and founder stories across StudLyf and partner distribution channels.',
    cta: 'Get Featured',
    action: { type: 'section', target: 'reels' },
  },
];

/**
 * Architectural & UI-Card Geometric Artwork (replaces stock photography):
 * Abstract node-grid network composition in stone, obsidian, and cobalt (#3B49DF).
 */
function EcosystemArchitecturalArtwork() {
  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
    >
      {/* Subtle architectural dot-grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(var(--border) 1.2px, transparent 1.2px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
          Ecosystem Architecture
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-text)] uppercase">
          6 Connected Layers
        </span>
      </div>

      {/* Geometric SVG network diagram */}
      <svg viewBox="0 0 360 170" className="relative my-3 w-full">
        <line x1="60" y1="85" x2="180" y2="35" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="60" y1="85" x2="180" y2="135" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="180" y1="35" x2="300" y2="85" stroke="var(--accent)" strokeOpacity="0.55" strokeWidth="1.4" />
        <line x1="180" y1="135" x2="300" y2="85" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="60" y1="85" x2="300" y2="85" stroke="var(--border)" strokeWidth="1" />

        <circle cx="60" cy="85" r="18" fill="var(--bg)" stroke="var(--text)" strokeWidth="1.2" />
        <circle cx="60" cy="85" r="4.5" fill="var(--accent)" />

        <circle cx="180" cy="35" r="16" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
        <circle cx="180" cy="35" r="4" fill="var(--accent)" />

        <circle cx="180" cy="135" r="16" fill="var(--surface)" stroke="var(--text)" strokeWidth="1.2" />
        <circle cx="180" cy="135" r="4" fill="var(--text)" />

        <circle cx="300" cy="85" r="22" fill="var(--bg-dark)" />
        <circle cx="300" cy="85" r="5" fill="var(--text-on-dark)" />
      </svg>

      <div className="relative grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10.5px] tracking-[0.1em] text-[var(--text-muted)] uppercase">
        <span>Founders</span>
        <span className="text-center text-[var(--accent-text)]">Grants + Ops</span>
        <span className="text-right">Capital</span>
      </div>
    </div>
  );
}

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
        {/* Alternating Split: Architectural Artwork LEFT, Editorial Copy RIGHT */}
        <div className="studylf-split mb-14">
          <div className="lg:col-span-6">
            <EcosystemArchitecturalArtwork />
          </div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] text-[var(--text-muted)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Ecosystem Architecture
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] leading-[1.08] text-[var(--text)]">
              Everything around your startup, connected in{' '}
              <span className="italic text-[var(--accent)]">one place.</span>
            </h2>
            <p className="mt-4 font-sans text-[16px] leading-[1.68] text-[var(--text-muted)]">
              Rather than scattering discovery, grants, mentorship, and fundraising across
              disconnected directories, STUDLYF brings every ecosystem layer onto one structured,
              permission-aware foundation.
            </p>
          </motion.div>
        </div>

        {/* Hairline-Divided Capability List */}
        <div className="border-t border-dashed border-[var(--border)]">
          {ECOSYSTEM_CAPABILITIES.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col gap-3 border-b border-dashed border-[var(--border)] py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <div className="flex items-start gap-4">
                <span className="mt-1 font-mono text-xs font-medium text-[var(--accent-text)] tabular-nums">
                  {item.index}
                </span>
                <div>
                  <h3 className="font-sans text-[17px] font-semibold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 max-w-xl font-sans text-[15px] leading-relaxed text-[var(--text-muted)]">
                    {item.summary}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAction(item.action)}
                className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-center font-mono text-xs font-medium tracking-[0.08em] text-[var(--accent-text)] uppercase transition-colors hover:text-[var(--text)]"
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
