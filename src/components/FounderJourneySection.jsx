import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileCheck2,
  Landmark,
  Lightbulb,
  MapPin,
  Mic,
  PhoneCall,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
} from 'lucide-react';
import { SAMPLE_STARTUPS } from '../data/ecosystemData';
import { INDIAN_GRANT_SCHEMES, SAMPLE_INVESTORS, SAMPLE_MENTORS_EXPERTS } from '../data/pagesData';

gsap.registerPlugin(ScrollTrigger);

// Never present curated public showcase unicorns as illustrative STUDYLF founder profiles
const SEEDED_SHOWCASE_IDS = new Set(SAMPLE_STARTUPS.map((s) => (s.id || '').toLowerCase()));

const JOURNEY_STEPS = [
  {
    id: 'idea',
    number: '01',
    label: 'IDEA',
    headline: 'Turn your idea into something real.',
    description:
      "Shape your startup idea, define the problem you're solving and create the foundation for your journey.",
    primaryCta: { label: 'Build your startup profile →', action: 'founder-join' },
    stageGradient:
      'linear-gradient(155deg, #FFFDFB 0%, #FFF5EF 52%, #F7F4FC 100%)',
    orbOneColor: 'rgba(232, 112, 72, 0.16)',
    orbTwoColor: 'rgba(40, 16, 88, 0.08)',
  },
  {
    id: 'legal-schemes',
    number: '02',
    label: 'LEGAL + SCHEMES',
    headline: 'Know what you can access.',
    description:
      'Discover government schemes, grants and startup opportunities relevant to your stage, sector and location.',
    primaryCta: { label: 'Explore schemes →', action: 'opportunities' },
    secondaryCta: { label: 'Find opportunities →', action: 'opportunities' },
    stageGradient:
      'linear-gradient(155deg, #FFFFFF 0%, #F9F5FC 54%, #FDF2F8 100%)',
    orbOneColor: 'rgba(216, 50, 144, 0.13)',
    orbTwoColor: 'rgba(40, 16, 88, 0.09)',
  },
  {
    id: 'money',
    number: '03',
    label: 'MONEY',
    headline: 'Find the right funding opportunity.',
    description: 'Discover grants, investors and funding opportunities that match your startup.',
    primaryCta: { label: 'Explore funding →', action: 'opportunities' },
    secondaryCta: { label: 'See investors →', action: 'investors' },
    stageGradient:
      'linear-gradient(155deg, #FFFFFF 0%, #FFF8F3 52%, #F3FBF5 100%)',
    orbOneColor: 'rgba(232, 112, 72, 0.14)',
    orbTwoColor: 'rgba(19, 136, 8, 0.10)',
  },
  {
    id: 'experts',
    number: '04',
    label: 'EXPERTS',
    headline: 'Get help from people who know the path.',
    description:
      'Connect with mentors and experts who can help you move through legal, finance, technology, marketing and growth challenges.',
    primaryCta: { label: 'Meet experts →', action: 'opportunities' },
    stageGradient:
      'linear-gradient(155deg, #FFFFFF 0%, #F4FBF6 54%, #F6F4FB 100%)',
    orbOneColor: 'rgba(19, 136, 8, 0.11)',
    orbTwoColor: 'rgba(40, 16, 88, 0.09)',
  },
  {
    id: 'launch',
    number: '05',
    label: 'LAUNCH',
    headline: 'Take the next step.',
    description:
      'Bring everything together and move your startup forward with the right opportunities, people and resources.',
    primaryCta: { label: 'Start your journey →', action: 'founder-join' },
    stageGradient:
      'linear-gradient(155deg, #FFFFFF 0%, #FFF5EF 50%, #FDF2F9 100%)',
    orbOneColor: 'rgba(232, 112, 72, 0.16)',
    orbTwoColor: 'rgba(216, 50, 144, 0.11)',
  },
];

function AnimatedFloatCard({
  children,
  className = '',
  delay = 0.12,
  fromX = 0,
  fromY = 12,
  floatRange = 4,
  reduceMotion = false,
}) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, x: fromX, y: fromY, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.42, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -floatRange, 0] }}
        transition={
          reduceMotion
            ? undefined
            : {
                duration: 4.6 + delay * 2,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
                delay: delay + 0.3,
              }
        }
        className="rounded-2xl border border-[#EAEAEA]/95 bg-white/95 px-3.5 py-2.5 shadow-[0_18px_40px_-18px_rgba(22,20,15,0.2)] backdrop-blur-xs"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * 01 IDEA — Profile card enters -> readiness animates -> category/stage/location float in asymmetrically
 */
function StepIdeaVisual({ startup, onOpenFounderJoin, compact = false, reduceMotion = false }) {
  const blueprint = startup || {
    name: 'Your Startup Blueprint',
    industry: 'Climate & AgriTech',
    stage: 'Pre-Seed',
    headquarters: 'Pune',
    stateName: 'Maharashtra',
    problemStatement: 'Smallholder supply chains lack cold-storage visibility and fair pricing.',
    solutionUvp: 'IoT micro-cooling pods and direct dispatch in one founder workflow.',
  };

  const cityHub = [blueprint.headquarters, blueprint.stateName].filter(Boolean).join(', ') || 'India';
  const stageLabel =
    blueprint.stage && blueprint.stage !== 'Not Disclosed' ? blueprint.stage : 'Pre-Seed';

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      {!compact && (
        <div className="flex w-full max-w-[560px] items-start justify-between gap-4">
          <AnimatedFloatCard
            delay={0.14}
            fromX={-16}
            fromY={8}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="max-w-[215px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#737373] uppercase">
              Category
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">{blueprint.industry}</p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.24}
            fromX={16}
            fromY={-8}
            floatRange={5}
            reduceMotion={reduceMotion}
            className="mt-3 max-w-[205px]"
          >
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#E87048]" />
              <p className="text-[10px] font-semibold tracking-wider text-[#E87048] uppercase">
                Stage · {stageLabel}
              </p>
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">Concept to MVP</p>
          </AnimatedFloatCard>
        </div>
      )}

      {/* Centered Startup Idea Card */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[395px] rounded-[24px] border border-[#EAEAEA] bg-white p-5 shadow-[0_28px_64px_-28px_rgba(22,20,15,0.2)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF5F0] text-[#E87048]">
              <Lightbulb className="h-5 w-5" />
            </span>
            <div>
              <span className="text-[10px] font-semibold tracking-[0.14em] text-[#E87048] uppercase">
                STUDYLF Blueprint
              </span>
              <h4 className="font-serif text-[19px] leading-tight text-[#16140F]">{blueprint.name}</h4>
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F5F1FA] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#281058]">
            {stageLabel}
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.14 }}
            className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#E87048] uppercase">
              Problem
            </p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#16140F]">
              {blueprint.problemStatement}
            </p>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.22 }}
            className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#281058] uppercase">
              Solution
            </p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#16140F]">
              {blueprint.solutionUvp}
            </p>
          </motion.div>
        </div>

        <div className="mt-3.5 flex items-center justify-between border-t border-[#EAEAEA] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#737373]">
            <MapPin className="h-3.5 w-3.5 text-[#E87048]" />
            {cityHub}
          </span>
          {onOpenFounderJoin && (
            <button
              type="button"
              onClick={onOpenFounderJoin}
              className="text-xs font-bold text-[#E87048] hover:underline"
            >
              Create profile →
            </button>
          )}
        </div>
      </motion.div>

      {!compact && (
        <div className="flex w-full max-w-[560px] items-end justify-between gap-4">
          <AnimatedFloatCard
            delay={0.3}
            fromX={-14}
            fromY={12}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="mb-2 max-w-[215px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#281058] uppercase">
              Hub Location
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#16140F]">
              <MapPin className="h-3 w-3 text-[#E87048]" />
              {cityHub}
            </p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.38}
            fromX={14}
            fromY={12}
            floatRange={3.5}
            reduceMotion={reduceMotion}
            className="w-[235px]"
          >
            <div className="flex items-center justify-between text-[10.5px] font-semibold">
              <span className="text-[#737373]">Profile Readiness</span>
              <span className="text-[#138808]">Foundation Ready</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F2F2F2]">
              <motion.div
                initial={{ width: '16%' }}
                animate={{ width: '84%' }}
                transition={{ duration: reduceMotion ? 0 : 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="studylf-gradient-bg h-full rounded-full"
              />
            </div>
          </AnimatedFloatCard>
        </div>
      )}
    </div>
  );
}

/**
 * 02 LEGAL + SCHEMES — Certificate enters -> checklist items appear sequentially -> scheme & verification cards float in
 */
function StepLegalSchemesVisual({ grants, onNavigateSection, compact = false, reduceMotion = false }) {
  const featuredScheme = grants[0] || {
    title: 'Startup India Seed Fund Scheme (SISFS)',
    provider: 'DPIIT, Ministry of Commerce & Industry',
    eligibility: 'DPIIT-recognized early-stage startups incorporated in India.',
    url: 'https://seedfund.startupindia.gov.in/',
  };

  const checklistItems = ['Indian Incorporated Entity', 'Innovation Thesis Defined', 'Official Portal Active'];

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      {!compact && (
        <div className="flex w-full max-w-[560px] items-start justify-between gap-4">
          <AnimatedFloatCard
            delay={0.14}
            fromX={-20}
            fromY={6}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="max-w-[235px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#281058] uppercase">
              Registrations &amp; Legal
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {['DPIIT', 'Udyam', 'GST'].map((item, idx) => (
                <motion.span
                  key={item}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: reduceMotion ? 0 : 0.24 + idx * 0.08 }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#138808]/20 bg-[#E9F8EE] px-2 py-0.5 text-[10.5px] font-semibold text-[#138808]"
                >
                  <Check className="h-2.5 w-2.5" />
                  {item}
                </motion.span>
              ))}
            </div>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.22}
            fromX={20}
            fromY={6}
            floatRange={5}
            reduceMotion={reduceMotion}
            className="mt-2 max-w-[245px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#737373] uppercase">
              Eligibility Checklist
            </p>
            <div className="mt-1 space-y-1 text-[11px] font-medium text-[#16140F]">
              {checklistItems.map((line, idx) => (
                <motion.p
                  key={line}
                  initial={reduceMotion ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: reduceMotion ? 0 : 0.26 + idx * 0.1 }}
                  className="flex items-center gap-1.5"
                >
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-[#138808]" />
                  <span>{line}</span>
                </motion.p>
              ))}
            </div>
          </AnimatedFloatCard>
        </div>
      )}

      {/* Certificate / Recognition Centerpiece */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[405px] rounded-[24px] border border-[#E6DDF3] bg-white p-4.5 shadow-[0_28px_64px_-28px_rgba(40,16,88,0.18)] sm:p-5"
      >
        <div className="rounded-2xl border border-dashed border-[#D8CBEB] bg-gradient-to-br from-[#FAF8FD] via-white to-[#FDF6FA] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.span
                initial={reduceMotion ? false : { scale: 0.8, rotate: -6 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.4, delay: 0.12 }}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#281058] text-white shadow-sm"
              >
                <Award className="h-5 w-5" />
              </motion.span>
              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#281058] uppercase">
                  Scheme Recognition
                </p>
                <h4 className="mt-0.5 font-serif text-[18px] leading-snug text-[#16140F]">
                  {featuredScheme.title}
                </h4>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#E9F8EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#138808]">
              Eligible
            </span>
          </div>

          <p className="mt-2.5 text-xs font-medium text-[#737373]">{featuredScheme.provider}</p>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#16140F]/85">
            {featuredScheme.eligibility}
          </p>

          <div className="mt-3.5 flex items-center justify-between border-t border-[#EAEAEA] pt-3">
            {featuredScheme.url ? (
              <a
                href={featuredScheme.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#281058] hover:text-[#E87048]"
              >
                <span>Official Portal</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-xs font-medium text-[#737373]">Official Portal</span>
            )}
            {onNavigateSection && (
              <button
                type="button"
                onClick={() => onNavigateSection('opportunities')}
                className="text-xs font-bold text-[#E87048] hover:underline"
              >
                Explore schemes →
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {!compact && (
        <div className="flex w-full max-w-[560px] items-end justify-between gap-4">
          <AnimatedFloatCard
            delay={0.34}
            fromX={-16}
            fromY={10}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="mb-1 max-w-[235px]"
          >
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#281058]">
              <Landmark className="h-3.5 w-3.5 text-[#E87048]" />
              <span>Government Programs</span>
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">
              {grants.length} Verified Schemes Listed
            </p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.42}
            fromX={16}
            fromY={10}
            floatRange={3.5}
            reduceMotion={reduceMotion}
            className="max-w-[225px]"
          >
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#138808]">
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>Eligibility Indicator</span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-[#16140F]">
              Matched by sector &amp; stage
            </p>
          </AnimatedFloatCard>
        </div>
      )}
    </div>
  );
}

/**
 * 03 MONEY — Grant & Investor cards glide in -> animated SVG radial readiness ring draws arcs live
 */
function StepMoneyVisual({ investors, grants, onNavigateSection, compact = false, reduceMotion = false }) {
  const featuredInvestor = investors[0] || SAMPLE_INVESTORS[0];
  const featuredGrant = grants[0];

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      {!compact && (
        <div className="flex w-full max-w-[560px] items-start justify-between gap-4">
          <AnimatedFloatCard
            delay={0.14}
            fromX={-20}
            fromY={8}
            floatRange={4.5}
            reduceMotion={reduceMotion}
            className="max-w-[240px]"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#281058] uppercase">
              <Award className="h-3.5 w-3.5 text-[#281058]" />
              <span>Grant Card</span>
            </div>
            <p className="mt-1 line-clamp-1 text-xs font-bold text-[#16140F]">
              {featuredGrant?.title || 'NIDHI-PRAYAS'}
            </p>
            <p className="text-[11px] text-[#737373]">Non-Dilutive Grant</p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.24}
            fromX={20}
            fromY={-6}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="mt-3 max-w-[245px]"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#138808] uppercase">
              <Briefcase className="h-3.5 w-3.5" />
              <span>Investor Card</span>
            </div>
            <p className="mt-1 truncate text-xs font-bold text-[#16140F]">
              {featuredInvestor.organization || featuredInvestor.name}
            </p>
            <p className="text-[11px] font-semibold text-[#E87048] tabular-nums">
              {featuredInvestor.investmentRange || 'Pre-Seed & Seed'}
            </p>
          </AnimatedFloatCard>
        </div>
      )}

      {/* Central Animated Radial Capital Readiness Card */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[395px] rounded-[24px] border border-[#EAEAEA] bg-white p-5 shadow-[0_28px_64px_-28px_rgba(22,20,15,0.2)] sm:p-6"
      >
        <div className="flex items-center gap-5">
          {/* Animated SVG Arc Ring */}
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="38" fill="none" stroke="#F3F2EE" strokeWidth="10" />
              <motion.circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#E87048"
                strokeWidth="10"
                strokeDasharray="112 240"
                strokeLinecap="round"
                initial={reduceMotion ? false : { strokeDashoffset: 112 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#281058"
                strokeWidth="10"
                strokeDasharray="72 240"
                strokeLinecap="round"
                initial={reduceMotion ? false : { strokeDashoffset: -50, opacity: 0 }}
                animate={{ strokeDashoffset: -124, opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.75, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#138808"
                strokeWidth="10"
                strokeDasharray="34 240"
                strokeLinecap="round"
                initial={reduceMotion ? false : { strokeDashoffset: -120, opacity: 0 }}
                animate={{ strokeDashoffset: -205, opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-serif text-base leading-none text-[#16140F]">Funding</span>
              <span className="mt-0.5 text-[9.5px] font-semibold text-[#E87048] uppercase">
                Mix
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#737373] uppercase">
              Capital Pathways
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#16140F]">
                  <span className="h-2 w-2 rounded-full bg-[#E87048]" />
                  Investors
                </span>
                <span className="font-semibold text-[#737373] tabular-nums">
                  {investors.length} listed
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#16140F]">
                  <span className="h-2 w-2 rounded-full bg-[#281058]" />
                  Public Grants
                </span>
                <span className="font-semibold text-[#737373] tabular-nums">
                  {grants.length} schemes
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#16140F]">
                  <span className="h-2 w-2 rounded-full bg-[#138808]" />
                  Stage Match
                </span>
                <span className="font-semibold text-[#138808]">Pre-Seed / Seed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#EAEAEA] pt-3">
          <span className="text-[11.5px] text-[#737373]">
            Cheque Range:{' '}
            <strong className="text-[#16140F] tabular-nums">
              {featuredInvestor.investmentRange || '₹50L – ₹2Cr'}
            </strong>
          </span>
          {onNavigateSection && (
            <button
              type="button"
              onClick={() => onNavigateSection('opportunities')}
              className="text-xs font-bold text-[#E87048] hover:underline"
            >
              Pitch &amp; Apply →
            </button>
          )}
        </div>
      </motion.div>

      {!compact && (
        <div className="flex w-full max-w-[560px] items-end justify-between gap-4">
          <AnimatedFloatCard
            delay={0.32}
            fromX={-14}
            fromY={10}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="mb-1 max-w-[230px]"
          >
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#138808]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Match Indicator</span>
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">Aligned by sector &amp; stage</p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.4}
            fromX={14}
            fromY={10}
            floatRange={4.5}
            reduceMotion={reduceMotion}
            className="max-w-[235px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#E87048] uppercase">
              Pitch Action
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">
              Apply directly via STUDYLF
            </p>
          </AnimatedFloatCard>
        </div>
      )}
    </div>
  );
}

/**
 * 04 EXPERTS — Expert profile fades in -> live call interface with animated audio waveform -> booking & next-step cards settle
 */
function StepExpertsVisual({ specialists, onNavigateSection, compact = false, reduceMotion = false }) {
  const expert = specialists[0] || SAMPLE_MENTORS_EXPERTS[0];
  const initials = (expert.name || 'EX')
    .replace(/^(Dr\.|Adv\.|CA)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const waveHeights = [10, 18, 13, 21, 15, 11];

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      {!compact && (
        <div className="flex w-full max-w-[560px] items-start justify-between gap-4">
          <AnimatedFloatCard
            delay={0.14}
            fromX={-18}
            fromY={8}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="max-w-[245px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#281058] uppercase">
              Expertise Areas
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">
              Legal · Finance · Tech · Marketing
            </p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.24}
            fromX={18}
            fromY={-6}
            floatRange={4.5}
            reduceMotion={reduceMotion}
            className="mt-2 max-w-[215px]"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#138808] uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Booking Status</span>
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">Session Confirmed</p>
          </AnimatedFloatCard>
        </div>
      )}

      {/* Centered 1:1 Expert Call Frame */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[405px] rounded-[24px] border border-[#EAEAEA] bg-white p-5 shadow-[0_28px_64px_-28px_rgba(22,20,15,0.2)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F8EE] px-2.5 py-1 text-[10.5px] font-semibold text-[#138808]">
            <motion.span
              animate={reduceMotion ? undefined : { opacity: [1, 0.35, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full bg-[#138808]"
            />
            1:1 Expert Advisory Session
          </span>
          <span className="text-[11px] font-semibold text-[#737373]">
            {expert.availability || 'Weekdays · 30 min'}
          </span>
        </div>

        {/* Expert Call Card + Live Pulsing Audio Waveform */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#281058] font-serif text-lg text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <span className="rounded-md bg-[#F5F1FA] px-2 py-0.5 text-[10px] font-semibold text-[#281058]">
                {expert.category}
              </span>
              <h4 className="mt-1 truncate text-[15px] font-bold text-[#16140F]">{expert.name}</h4>
              <p className="truncate text-xs text-[#737373]">{expert.organization}</p>
            </div>
          </div>

          {/* Animated Live Audio Bars */}
          <div className="flex h-7 shrink-0 items-center gap-1 pr-1" aria-hidden="true">
            {waveHeights.map((h, i) => (
              <motion.span
                key={i}
                animate={
                  reduceMotion
                    ? { height: `${h}px` }
                    : { height: [`${Math.max(6, h * 0.45)}px`, `${h}px`, `${Math.max(6, h * 0.5)}px`] }
                }
                transition={{
                  duration: 1.1 + i * 0.14,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
                className="w-[3px] rounded-full bg-[#138808]"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#737373]">
          <strong className="text-[#16140F]">Focus:</strong> {expert.expertise}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#EAEAEA] pt-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] bg-[#FAFAFA] text-[#16140F]">
              <Mic className="h-3.5 w-3.5" />
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] bg-[#FAFAFA] text-[#16140F]">
              <Video className="h-3.5 w-3.5" />
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF5F0] text-[#E87048]">
              <PhoneCall className="h-3.5 w-3.5" />
            </span>
          </div>

          {onNavigateSection && (
            <button
              type="button"
              onClick={() => onNavigateSection('opportunities')}
              className="rounded-lg bg-[#16140F] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#E87048]"
            >
              Book Session →
            </button>
          )}
        </div>
      </motion.div>

      {!compact && (
        <div className="flex w-full max-w-[560px] items-end justify-between gap-4">
          <AnimatedFloatCard
            delay={0.32}
            fromX={-16}
            fromY={10}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="mb-1 max-w-[230px]"
          >
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#281058]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#138808]" />
              <span>Verified Operator Help</span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-[#16140F]">
              {expert.experience || '10+ yrs operator & counsel'}
            </p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.4}
            fromX={16}
            fromY={10}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="max-w-[235px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#E87048] uppercase">
              Next Step
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">
              Action checklist shared post-call
            </p>
          </AnimatedFloatCard>
        </div>
      )}
    </div>
  );
}

/**
 * 05 LAUNCH — Startup story centerpiece + sequential pillar checks + readiness momentum floating cards
 */
function StepLaunchVisual({ counts, onOpenFounderJoin, onNavigateSection, compact = false, reduceMotion = false }) {
  const pillars = [
    { label: 'Idea Profile Built', tag: '01' },
    { label: 'Schemes Shortlisted', tag: '02' },
    { label: 'Funding Explored', tag: '03' },
    { label: 'Expert Connected', tag: '04' },
  ];

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      {!compact && (
        <div className="flex w-full max-w-[560px] items-start justify-between gap-4">
          <AnimatedFloatCard
            delay={0.14}
            fromX={-16}
            fromY={8}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="max-w-[235px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#138808] uppercase">
              Startup Story Ready
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">
              Profile · Schemes · Capital · Advice
            </p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.24}
            fromX={16}
            fromY={-6}
            floatRange={4.5}
            reduceMotion={reduceMotion}
            className="mt-2 max-w-[245px]"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#E87048] uppercase">
              <Compass className="h-3.5 w-3.5" />
              <span>Opportunity Progress</span>
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#16140F] tabular-nums">
              {counts.grants} Schemes · {counts.investors} Investors
            </p>
          </AnimatedFloatCard>
        </div>
      )}

      {/* Centered Launch Story Card */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[405px] rounded-[24px] border border-[#EAEAEA] bg-white p-5 shadow-[0_28px_64px_-28px_rgba(22,20,15,0.2)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF5F0] text-[#E87048]">
              <Rocket className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-[#E87048] uppercase">
                Launch Momentum
              </p>
              <h4 className="font-serif text-[19px] leading-tight text-[#16140F]">
                Ready for the Next Step
              </h4>
            </div>
          </div>
          <span className="rounded-full bg-[#E9F8EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#138808]">
            Ready
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {pillars.map((item, idx) => (
            <motion.div
              key={item.tag}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: reduceMotion ? 0 : 0.14 + idx * 0.08 }}
              className="flex items-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-2.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#138808]" />
              <span className="truncate text-xs font-semibold text-[#16140F]">{item.label}</span>
            </motion.div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EAEAEA] pt-3.5">
          {onNavigateSection && (
            <button
              type="button"
              onClick={() => onNavigateSection('opportunities')}
              className="text-xs font-semibold text-[#16140F] hover:text-[#E87048] hover:underline"
            >
              Browse opportunities
            </button>
          )}
          {onOpenFounderJoin && (
            <button
              type="button"
              onClick={onOpenFounderJoin}
              className="studylf-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <span>Start your journey</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </motion.div>

      {!compact && (
        <div className="flex w-full max-w-[560px] items-end justify-between gap-4">
          <AnimatedFloatCard
            delay={0.34}
            fromX={-14}
            fromY={10}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="mb-1 max-w-[235px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#281058] uppercase">
              Expert Support
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F] tabular-nums">
              {counts.experts} Mentors &amp; Experts active
            </p>
          </AnimatedFloatCard>

          <AnimatedFloatCard
            delay={0.42}
            fromX={14}
            fromY={10}
            floatRange={4}
            reduceMotion={reduceMotion}
            className="max-w-[225px]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-[#E87048] uppercase">
              Next Action
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#16140F]">Publish &amp; apply in one place</p>
          </AnimatedFloatCard>
        </div>
      )}
    </div>
  );
}

export function FounderJourneySection({
  startups = [],
  opportunities,
  onNavigateSection,
  onOpenFounderJoin,
}) {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  // Normalize live STUDYLF records without surfacing curated public showcase unicorns as founder examples
  const journeyData = useMemo(() => {
    const customFounderStartup =
      startups.find(
        (s) =>
          s &&
          !SEEDED_SHOWCASE_IDS.has((s.id || '').toLowerCase()) &&
          !s.isShowcase &&
          (s.problemStatement || s.solutionUvp)
      ) || null;

    const liveGrants = (opportunities?.grants || []).map((g) => ({
      id: g.id,
      title: g.title,
      provider: g.provider,
      eligibility: g.eligibility,
      url: g.source_url || g.website,
    }));
    const grants =
      liveGrants.length > 0
        ? liveGrants
        : INDIAN_GRANT_SCHEMES.map((s) => ({
            id: s.id,
            title: s.name,
            provider: s.organization,
            eligibility: s.eligibility,
            url: s.officialWebsite,
          }));

    const liveInvestors = opportunities?.investors || [];
    const investors = liveInvestors.length > 0 ? liveInvestors : SAMPLE_INVESTORS;

    const liveMentors = (opportunities?.mentors || []).map((m) => ({
      id: m.id,
      name: m.name,
      category: m.industry ? `${m.industry} Mentor` : 'Startup Mentor',
      organization: m.organization || 'STUDYLF Network',
      expertise: m.expertise,
      experience: m.experience_years,
      availability: m.availability,
    }));
    const liveExperts = (opportunities?.experts || []).map((e) => ({
      id: e.id,
      name: e.name,
      category: e.category || 'Domain Expert',
      organization: e.organization || 'STUDYLF Network',
      expertise: e.expertise,
      experience: e.experience_years,
      availability: e.availability,
    }));
    const specialists =
      liveExperts.length + liveMentors.length > 0
        ? [...liveExperts, ...liveMentors]
        : SAMPLE_MENTORS_EXPERTS;

    return {
      customFounderStartup,
      grants,
      investors,
      specialists,
      counts: {
        grants: grants.length,
        investors: investors.length,
        experts: specialists.length,
      },
    };
  }, [startups, opportunities]);

  // Desktop & tablet GSAP ScrollTrigger scroll-driven progression across the 5 founder steps
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldReduceMotion) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const nextIdx = Math.min(
            JOURNEY_STEPS.length - 1,
            Math.max(0, Math.floor(self.progress * JOURNEY_STEPS.length))
          );
          setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        },
      });
      return () => trigger.kill();
    });

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
    const delayedRefreshId = window.setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      cancelAnimationFrame(refreshId);
      window.clearTimeout(delayedRefreshId);
      mm.revert();
    };
  }, [shouldReduceMotion]);

  const handleStepAction = (action) => {
    if (action === 'founder-join') {
      onOpenFounderJoin?.();
    } else if (action) {
      onNavigateSection?.(action);
    }
  };

  const scrollToStep = (idx) => {
    setActiveIndex(idx);
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined' || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    if (scrollable <= 0) return;
    const targetProgress = (idx + 0.12) / JOURNEY_STEPS.length;
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  const renderVisual = (stepId, compact = false) => {
    switch (stepId) {
      case 'idea':
        return (
          <StepIdeaVisual
            startup={journeyData.customFounderStartup}
            onOpenFounderJoin={onOpenFounderJoin}
            compact={compact}
            reduceMotion={Boolean(shouldReduceMotion)}
          />
        );
      case 'legal-schemes':
        return (
          <StepLegalSchemesVisual
            grants={journeyData.grants}
            onNavigateSection={onNavigateSection}
            compact={compact}
            reduceMotion={Boolean(shouldReduceMotion)}
          />
        );
      case 'money':
        return (
          <StepMoneyVisual
            investors={journeyData.investors}
            grants={journeyData.grants}
            onNavigateSection={onNavigateSection}
            compact={compact}
            reduceMotion={Boolean(shouldReduceMotion)}
          />
        );
      case 'experts':
        return (
          <StepExpertsVisual
            specialists={journeyData.specialists}
            onNavigateSection={onNavigateSection}
            compact={compact}
            reduceMotion={Boolean(shouldReduceMotion)}
          />
        );
      case 'launch':
      default:
        return (
          <StepLaunchVisual
            counts={journeyData.counts}
            onOpenFounderJoin={onOpenFounderJoin}
            onNavigateSection={onNavigateSection}
            compact={compact}
            reduceMotion={Boolean(shouldReduceMotion)}
          />
        );
    }
  };

  const activeStep = JOURNEY_STEPS[activeIndex] || JOURNEY_STEPS[0];

  return (
    <section
      ref={sectionRef}
      id="founder-journey"
      data-nav-section="founder-journey"
      aria-labelledby="founder-journey-heading"
      className={`relative overflow-x-clip border-t border-b border-[#EAEAEA] bg-[#FFFFFF] ${
        shouldReduceMotion ? 'py-16 md:py-24' : 'py-16 md:min-h-[360vh] md:py-0'
      }`}
    >
      {/* MOBILE (< 768px): Vertical Stack (Heading -> Step -> Visual -> Next Step) */}
      <div className="mx-auto max-w-2xl px-5 md:hidden">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#E87048] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>FOUNDER JOURNEY</span>
          </span>
          <h2
            id="founder-journey-heading-mobile"
            className="mt-2.5 font-serif text-[34px] leading-[1.1] tracking-[-0.02em] text-[#16140F]"
          >
            Don&apos;t build alone.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.62] text-[#737373]">
            From your first idea to your next opportunity, find the resources, funding and people
            you need to move forward.
          </p>
        </div>

        <div className="mt-9 space-y-10">
          {JOURNEY_STEPS.map((step) => (
            <article key={step.id} className="space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E87048] bg-[#E87048] font-sans text-xs font-bold text-white tabular-nums">
                  {step.number}
                </span>
                <div className="min-w-0">
                  <p className="font-sans text-xs font-bold tracking-[0.14em] text-[#E87048] uppercase">
                    {step.label}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl leading-snug text-[#16140F]">
                    {step.headline}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#737373]">
                    {step.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleStepAction(step.primaryCta.action)}
                      className="text-xs font-bold text-[#E87048] hover:underline"
                    >
                      {step.primaryCta.label}
                    </button>
                    {step.secondaryCta && (
                      <button
                        type="button"
                        onClick={() => handleStepAction(step.secondaryCta.action)}
                        className="text-xs font-semibold text-[#16140F] hover:text-[#E87048] hover:underline"
                      >
                        {step.secondaryCta.label}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div
                className="rounded-[26px] border border-[#EAEAEA] p-4 shadow-[0_20px_50px_-28px_rgba(22,20,15,0.12)]"
                style={{ background: step.stageGradient }}
              >
                {renderVisual(step.id, true)}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* TABLET & DESKTOP (>= 768px): Sticky 40% Timeline + Animated 60% Product Stage */}
      <div
        className={`mx-auto hidden max-w-[1440px] px-6 md:block lg:px-12 xl:px-16 ${
          shouldReduceMotion
            ? ''
            : 'md:sticky md:top-0 md:flex md:min-h-[100svh] md:items-center md:py-10'
        }`}
      >
        <div className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,40fr)_minmax(0,60fr)] lg:gap-12 xl:gap-16">
          {/* LEFT (~40%): Balanced Editorial Heading + Vertical Numbered Journey */}
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.2em] text-[#E87048] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>FOUNDER JOURNEY</span>
            </span>

            <h2
              id="founder-journey-heading"
              className="mt-2.5 font-serif text-[34px] leading-[1.08] tracking-[-0.022em] text-[#16140F] lg:text-[40px] xl:text-[46px]"
            >
              Don&apos;t build alone.
            </h2>

            <p className="mt-3 max-w-[40ch] text-[14.5px] leading-[1.6] text-[#737373] lg:text-[15.5px]">
              From your first idea to your next opportunity, find the resources, funding and people
              you need to move forward.
            </p>

            {/* Vertical Numbered Timeline */}
            <div className="relative mt-7 lg:mt-8">
              <div
                aria-hidden="true"
                className="absolute top-4 bottom-4 left-[15px] w-[2px] overflow-hidden rounded-full bg-[#EAEAEA]"
              >
                <motion.div
                  className="w-full rounded-full bg-[#E87048]"
                  animate={{
                    height: `${((activeIndex + 0.5) / JOURNEY_STEPS.length) * 100}%`,
                  }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </div>

              <div className="space-y-1.5 lg:space-y-2">
                {JOURNEY_STEPS.map((step, idx) => {
                  const isActive = idx === activeIndex;
                  const isCompleted = idx < activeIndex;
                  return (
                    <div key={step.id} className="relative flex items-start gap-3.5 py-1.5 lg:gap-4">
                      <button
                        type="button"
                        onClick={() => scrollToStep(idx)}
                        aria-current={isActive ? 'step' : undefined}
                        aria-label={`Step ${step.number}: ${step.label}`}
                        className={`relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-sans text-xs font-bold tabular-nums transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87048] ${
                          isActive
                            ? 'border-[#E87048] bg-[#E87048] text-white shadow-[0_6px_18px_-4px_rgba(232,112,72,0.55)] ring-4 ring-[#E87048]/15'
                            : isCompleted
                              ? 'border-[#E87048]/45 bg-[#FFF5F0] text-[#E87048]'
                              : 'border-[#E2E1DC] bg-white text-[#A3A29C] hover:border-[#C9C7C0] hover:text-[#737373]'
                        }`}
                      >
                        {step.number}
                      </button>

                      <div className="min-w-0 flex-1 pt-1">
                        <button
                          type="button"
                          onClick={() => scrollToStep(idx)}
                          aria-expanded={isActive}
                          className="block w-full text-left focus:outline-none focus-visible:underline"
                        >
                          <span
                            className={`block font-sans text-[12.5px] font-bold tracking-[0.1em] uppercase transition-colors duration-200 lg:text-[13.5px] ${
                              isActive
                                ? 'text-[#E87048]'
                                : isCompleted
                                  ? 'text-[#16140F]/75 hover:text-[#16140F]'
                                  : 'text-[#A3A29C] hover:text-[#737373]'
                            }`}
                          >
                            {step.label}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.div
                              initial={
                                shouldReduceMotion ? false : { opacity: 0, height: 0, y: 4 }
                              }
                              animate={{ opacity: 1, height: 'auto', y: 0 }}
                              exit={
                                shouldReduceMotion
                                  ? undefined
                                  : { opacity: 0, height: 0, y: -2 }
                              }
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.28,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="overflow-hidden"
                            >
                              <div className="pt-2 pb-1.5">
                                <h3 className="font-serif text-[20px] leading-[1.22] text-[#16140F] lg:text-[23px]">
                                  {step.headline}
                                </h3>
                                <p className="mt-1.5 max-w-[38ch] text-[13.5px] leading-[1.58] text-[#737373] lg:text-[14px]">
                                  {step.description}
                                </p>
                                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                                  <button
                                    type="button"
                                    onClick={() => handleStepAction(step.primaryCta.action)}
                                    className="text-xs font-bold text-[#E87048] transition-colors hover:text-[#D85C34] hover:underline lg:text-[13px]"
                                  >
                                    {step.primaryCta.label}
                                  </button>
                                  {step.secondaryCta && (
                                    <button
                                      type="button"
                                      onClick={() => handleStepAction(step.secondaryCta.action)}
                                      className="text-xs font-semibold text-[#16140F] transition-colors hover:text-[#E87048] hover:underline lg:text-[13px]"
                                    >
                                      {step.secondaryCta.label}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT (~60%): Large Airy Animated Pastel Canvas */}
          <div className="min-w-0">
            <div
              className="relative flex min-h-[540px] flex-col justify-between overflow-hidden rounded-[32px] border border-[#EAEAEA] px-6 py-6 shadow-[0_32px_80px_-34px_rgba(22,20,15,0.14)] transition-[background] duration-500 md:h-[70vh] md:min-h-[540px] lg:h-[76vh] lg:min-h-[600px] lg:max-h-[720px] lg:px-10 lg:py-8"
              style={{ background: activeStep.stageGradient }}
            >
              {/* Subtle Ambient Animated Gradient Orbs */}
              <motion.div
                aria-hidden="true"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { x: [0, 18, -10, 0], y: [0, -14, 12, 0], scale: [1, 1.08, 0.96, 1] }
                }
                transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -top-20 -left-16 h-72 w-72 rounded-full blur-3xl transition-colors duration-700"
                style={{ backgroundColor: activeStep.orbOneColor }}
              />
              <motion.div
                aria-hidden="true"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { x: [0, -20, 12, 0], y: [0, 16, -10, 0], scale: [1, 0.95, 1.07, 1] }
                }
                transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -right-16 -bottom-20 h-80 w-80 rounded-full blur-3xl transition-colors duration-700"
                style={{ backgroundColor: activeStep.orbTwoColor }}
              />

              {/* Subtle Stage Step Dots + Counter */}
              <div className="relative z-20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {JOURNEY_STEPS.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => scrollToStep(idx)}
                      aria-label={`Jump to step ${st.number}: ${st.label}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? 'w-7 bg-[#E87048]'
                          : idx < activeIndex
                            ? 'w-3 bg-[#E87048]/45'
                            : 'w-2 bg-[#16140F]/15 hover:bg-[#16140F]/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="rounded-full border border-[#EAEAEA]/90 bg-white/85 px-3 py-1 font-sans text-[11px] font-semibold tracking-wider text-[#737373] tabular-nums uppercase backdrop-blur-xs">
                  {activeStep.number} / 05
                </span>
              </div>

              {/* Centered Animated Product Demo Composition */}
              <div className="relative z-10 flex flex-1 items-center justify-center py-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep.id}
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, y: 14, scale: 0.96, filter: 'blur(4px)' }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    exit={
                      shouldReduceMotion
                        ? undefined
                        : { opacity: 0, y: -12, scale: 0.96, filter: 'blur(4px)' }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="w-full"
                  >
                    {renderVisual(activeStep.id, false)}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
