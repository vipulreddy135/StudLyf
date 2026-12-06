import React from 'react';
import { ArrowRight, Briefcase, Rocket } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function AboutSection({ onJoinFounder, onJoinInvestor }) {
  return (
    <section
      data-nav-section="about"
      className="border-b border-[#EAEAEA] bg-[#FFFFFF] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span
              id="about"
              className="studylf-section-anchor inline-block text-xs font-semibold tracking-[0.14em] text-[#737373] uppercase"
            >
              About STUDYLF
            </span>
            <h2 className="mt-2 font-serif text-[34px] leading-[1.12] text-[#000000] sm:text-[42px] lg:text-[46px]">
              Connecting India&apos;s Ideas With India&apos;s Investors.
            </h2>
            <div className="mt-6">
              <BrandLogo size="lg" showTag />
            </div>
          </div>

          <div className="space-y-5 text-[16px] leading-[1.72] text-[#16140F]/85 lg:col-span-7">
            <p className="text-[18px] font-medium leading-[1.6] text-[#16140F]">
              STUDYLF exists to help ambitious Indian founders discover opportunities and connect
              with aligned angel investors and venture capitalists across every innovation hub in
              India.
            </p>
            <p className="text-[#737373]">
              Discovering early-stage startups outside closed metro networks should never rely on
              chance. By bringing together structured startup profiles, sector-level discovery, and
              regional hub context, STUDYLF bridges builders and capital partners from Bengaluru and
              Mumbai to Ahmedabad, Pune, Hyderabad, Chennai, Kochi, Kolkata, and Delhi NCR.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                <div className="studylf-gradient-line h-1 w-8 rounded-full" />
                <h3 className="mt-3 font-sans text-[15px] font-bold text-[#16140F]">
                  Clarity First
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#737373]">
                  Standardized company profiles built around problem, product, stage, and thesis.
                </p>
              </div>
              <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                <div className="h-1 w-8 rounded-full bg-[#16140F]" />
                <h3 className="mt-3 font-sans text-[15px] font-bold text-[#16140F]">
                  Pan-India Reach
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#737373]">
                  Elevating founders building across established metros and emerging hubs alike.
                </p>
              </div>
              <div className="rounded-xl border border-[#EAEAEA] bg-white p-5">
                <div className="h-1 w-8 rounded-full bg-[#138808]" />
                <h3 className="mt-3 font-sans text-[15px] font-bold text-[#16140F]">
                  Direct Access
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#737373]">
                  Turning high-signal discovery into purposeful founder-investor introductions.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Closing Ecosystem Call to Action */}
        <div className="mt-16 rounded-2xl border border-[#EAEAEA] bg-white px-6 py-12 text-center sm:px-12 sm:py-14">
          <h3 className="mx-auto max-w-2xl font-serif text-[32px] leading-[1.12] text-[#000000] sm:text-[42px]">
            Building India&apos;s Future Starts With One Connection.
          </h3>
          <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-[1.66] text-[#737373] sm:text-[16.5px]">
            Whether you&apos;re building the next big startup or looking for your next investment,
            STUDYLF brings opportunities closer.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <button
              type="button"
              onClick={onJoinFounder}
              className="studylf-btn-primary group inline-flex w-full items-center justify-center gap-2.5 rounded-lg px-7 py-3.5 text-[15px] font-semibold sm:w-auto"
            >
              <Rocket className="h-4.5 w-4.5" />
              <span>Join as a Founder</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={onJoinInvestor}
              className="studylf-btn-secondary inline-flex w-full items-center justify-center gap-2.5 rounded-lg px-7 py-3.5 text-[15px] font-semibold sm:w-auto"
            >
              <Briefcase className="h-4.5 w-4.5 text-[#D83290]" />
              <span>Discover Investment Opportunities</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
