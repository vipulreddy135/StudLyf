import React, { useMemo, useState } from 'react';
import { STATE_HUB_METADATA } from '../data/ecosystemData';
import { InteractiveIndiaMap } from './InteractiveIndiaMap';

export function EcosystemMapSection({
  startups,
  savedIds,
  viewCounts,
  onToggleSave,
  onViewDetails,
  onOpenFounderJoin,
}) {
  const [quickSelectedStateId, setQuickSelectedStateId] = useState(null);

  const activeStatesList = useMemo(() => {
    const counts = {};
    for (const s of startups) {
      if (s.stateId) counts[s.stateId] = (counts[s.stateId] || 0) + 1;
    }
    return Object.values(STATE_HUB_METADATA)
      .filter((meta) => (counts[meta.id] || 0) > 0)
      .map((meta) => ({
        ...meta,
        count: counts[meta.id] || 0,
      }));
  }, [startups]);

  return (
    <section
      id="ecosystem"
      className="scroll-mt-18 border-b border-[#EAEAEA] bg-[#FAFAF8] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold tracking-[0.14em] text-[#138808] uppercase">
              India Startup Ecosystem · Interactive Map
            </span>
            <h2 className="mt-2 font-serif text-[34px] leading-[1.12] text-[#000000] sm:text-[42px] lg:text-[46px]">
              Explore India&apos;s Startup Landscape State by State
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.66] text-[#737373]">
              Hover over any Indian state to view verified startups headquartered there, or click a
              state to search, filter, and explore all listings.
            </p>
          </div>

          <span className="inline-flex self-start rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#737373]">
            Verified Headquarters · Hover or Click Any State
          </span>
        </div>

        {/* Quick State Directory Pills */}
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold tracking-wider text-[#737373] uppercase">
            Featured States:
          </span>
          {activeStatesList.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setQuickSelectedStateId(st.id)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                quickSelectedStateId === st.id
                  ? 'bg-[#16140F] text-white'
                  : 'border border-[#EAEAEA] bg-white text-[#16140F] hover:border-[#16140F]/35'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: st.accent }}
                aria-hidden="true"
              />
              <span>{st.name}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  quickSelectedStateId === st.id ? 'text-white/75' : 'text-[#737373]'
                }`}
              >
                ({st.count})
              </span>
            </button>
          ))}
        </div>

        {/* Interactive SVG Map Stage */}
        <div className="relative mt-7 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-8">
          <div className="mx-auto max-w-[650px]">
            <InteractiveIndiaMap
              variant="ecosystem"
              startups={startups}
              savedIds={savedIds}
              viewCounts={viewCounts}
              onToggleSave={onToggleSave}
              onViewDetails={onViewDetails}
              onOpenFounderJoin={onOpenFounderJoin}
              externalSelectedStateId={quickSelectedStateId}
              onExternalStateClear={() => setQuickSelectedStateId(null)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
