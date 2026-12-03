import React from 'react';
import { ArrowUpRight, Bookmark, Globe, MapPin } from 'lucide-react';
import { StartupLogo } from './StartupLogo';

const STAGE_STYLES = {
  'Pre-Seed': 'border-[#EAEAEA] bg-[#F5F5F0] text-[#16140F]',
  Seed: 'border-[#F26522]/25 bg-[#F26522]/8 text-[#b5440f]',
  'Series A': 'border-[#138808]/25 bg-[#138808]/8 text-[#0f6806]',
};

export function StartupCard({
  startup,
  isSaved,
  onToggleSave,
  onViewDetails,
  compact = false,
}) {
  return (
    <article
      className={`group flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#16140F]/25 hover:shadow-[0_10px_30px_-18px_rgba(22,20,15,0.22)] ${
        compact ? 'p-4.5' : 'p-6'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <StartupLogo startup={startup} size={compact ? 'sm' : 'md'} />
            <div className="min-w-0">
              <h3 className="truncate font-sans text-[16px] font-bold tracking-tight text-[#16140F] transition-colors group-hover:text-[#F26522]">
                {startup.name}
              </h3>
              <p className="text-[12.5px] font-medium text-[#737373]">{startup.category}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(startup.id)}
            aria-label={
              isSaved
                ? `Remove ${startup.name} from saved startups`
                : `Save ${startup.name} to watchlist`
            }
            title={isSaved ? 'Saved in watchlist' : 'Save startup'}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isSaved
                ? 'border-[#F26522]/30 bg-[#F26522]/10 text-[#F26522]'
                : 'border-[#EAEAEA] bg-[#FAFAF8] text-[#737373] hover:border-[#16140F]/30 hover:text-[#16140F]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#F26522]' : ''}`} />
          </button>
        </div>

        <p
          className={`mt-3.5 text-[14px] leading-[1.6] text-[#16140F]/80 ${
            compact ? 'line-clamp-2' : 'line-clamp-3'
          }`}
        >
          {startup.shortDescription}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11.5px] font-semibold ${
              STAGE_STYLES[startup.stage] || STAGE_STYLES['Pre-Seed']
            }`}
          >
            {startup.stage}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-0.5 text-[11.5px] font-medium text-[#737373]">
            <MapPin className="h-3 w-3" />
            {startup.location}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#EAEAEA] pt-3.5">
        <div className="min-w-0">
          {startup.website ? (
            <a
              href={startup.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 truncate text-[12.5px] font-medium text-[#737373] transition-colors hover:text-[#F26522]"
              title={`Visit ${startup.name}`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-[#138808]" />
              <span className="truncate">{startup.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
            </a>
          ) : (
            <span className="text-[12.5px] font-medium text-[#737373]">
              {startup.fundingAsk}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(startup)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-1.5 text-[13px] font-semibold text-[#16140F] transition-colors hover:border-[#16140F] hover:bg-[#16140F] hover:text-white"
        >
          <span>View Profile</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
