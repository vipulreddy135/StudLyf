import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Megaphone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ECOSYSTEM_CARDS = [
  {
    id: 'mentorship',
    icon: Users,
    title: 'Mentorship',
    points: [
      'Talk to experienced founders and operators.',
      'Get guidance on strategy, product, growth and fundraising.',
    ],
    cta: 'Meet Mentors',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'investors',
    icon: Briefcase,
    title: 'Investors',
    points: [
      'Discover angel investors, venture capital firms and funding opportunities.',
      'Connect with investors aligned with your startup.',
    ],
    cta: 'Find Investors',
    action: { type: 'route', target: '/investors' },
  },
  {
    id: 'grants',
    icon: Award,
    title: 'Grants',
    points: [
      'Discover government and private startup grants.',
      'Explore eligibility, funding amounts and application deadlines.',
    ],
    cta: 'Explore Grants',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'expert-help',
    icon: ShieldCheck,
    title: 'Expert Help',
    points: [
      'Legal, incorporation, finance, design, technology and marketing.',
      'Connect with specialists who understand early-stage startups.',
    ],
    cta: 'Get Expert Help',
    action: { type: 'section', target: 'opportunities' },
  },
  {
    id: 'events',
    icon: Calendar,
    title: 'Events',
    points: [
      'Discover workshops, startup events, pitch competitions and networking opportunities.',
    ],
    cta: 'Explore Events',
    action: { type: 'route', target: '/founders' },
  },
  {
    id: 'get-featured',
    icon: Megaphone,
    title: 'Get Featured',
    points: [
      'Showcase your startup to a wider audience.',
      'Promote your startup through Instagram, YouTube, LinkedIn and other channels.',
    ],
    cta: 'Get Featured',
    action: { type: 'section', target: 'reels' },
  },
];

export function EcosystemSection({ onNavigateSection }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const handleCardAction = (action) => {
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
      data-nav-section="ecosystem"
      className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <span
            id="ecosystem"
            className="studylf-section-anchor inline-block text-xs font-semibold tracking-[0.14em] text-[#E87048] uppercase"
          >
            Startup Ecosystem
          </span>
          <h2 className="mt-2 font-serif text-[32px] leading-[1.14] text-[#171717] sm:text-[40px] lg:text-[42px]">
            Everything around your startup, in one place.
          </h2>
          <p className="mt-3.5 text-[16px] leading-[1.68] text-[#737373]">
            Stop juggling ten tabs, cold DMs and spreadsheets of grant deadlines. StudLyf is where
            you find the people and the help, then get back to building.
          </p>
        </motion.div>

        {/* Exact 6 Cards: 3 columns × 2 rows desktop, 2 tablet, 1 mobile */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:auto-rows-fr md:grid-cols-2 lg:grid-cols-3">
          {ECOSYSTEM_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex h-full min-h-[238px] flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#E87048]/60 hover:shadow-md"
              >
                <div>
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E87048]/20 bg-[#FFF5F0] text-[#E87048] transition-colors duration-200 group-hover:bg-[#E87048] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-sans text-[16px] font-bold text-[#171717]">
                    {card.title}
                  </h3>
                  <div className="mt-2 space-y-1.5 text-[14px] leading-[1.6] text-[#737373]">
                    {card.points.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleCardAction(card.action)}
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#E87048] transition-colors hover:text-[#D85C34]"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
