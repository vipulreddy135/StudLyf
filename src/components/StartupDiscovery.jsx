import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  computePopularityScore,
  FUNDING_STAGES,
  STARTUP_CATEGORIES,
} from '../data/ecosystemData';
import { StartupCard } from './StartupCard';

export function StartupDiscovery({
  startups,
  savedIds,
  viewCounts,
  onToggleSave,
  onViewDetails,
  onOpenFounderJoin,
  externalCityFilter,
  onClearExternalCityFilter,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All Stages');
  const [sortBy, setSortBy] = useState('popular');

  useEffect(() => {
    if (externalCityFilter) {
      setSearchQuery(externalCityFilter);
      setSelectedCategory('All');
      setSelectedStage('All Stages');
    }
  }, [externalCityFilter]);

  const filteredStartups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = startups.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesStage =
        selectedStage === 'All Stages' || item.stage === selectedStage;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.stateName || '').toLowerCase().includes(q) ||
        item.founders.toLowerCase().includes(q);

      return matchesCategory && matchesStage && matchesQuery;
    });

    const sorted = [...filtered];
    if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'stage') {
      const order = { 'Pre-Seed': 1, Seed: 2, 'Series A': 3 };
      sorted.sort((a, b) => (order[a.stage] || 9) - (order[b.stage] || 9));
    } else {
      sorted.sort(
        (a, b) =>
          computePopularityScore(b, savedIds, viewCounts) -
          computePopularityScore(a, savedIds, viewCounts)
      );
    }
    return sorted;
  }, [startups, searchQuery, selectedCategory, selectedStage, sortBy, savedIds, viewCounts]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStage('All Stages');
    setSortBy('popular');
    onClearExternalCityFilter?.();
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedStage !== 'All Stages' ||
    sortBy !== 'popular';

  return (
    <section
      id="discover"
      className="scroll-mt-18 border-t border-b border-[#EAEAEA] bg-[#FAFAF8] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Intro */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#EAEAEA] pb-10 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold tracking-[0.14em] text-[#F26522] uppercase">
              Discover Startups · Demo Directory
            </span>
            <h1 className="mt-3 font-serif text-[36px] leading-[1.08] tracking-[-0.02em] text-[#000000] sm:text-[48px] lg:text-[54px]">
              India&apos;s Startup Discovery Directory
            </h1>
            <p className="mt-3.5 max-w-2xl text-[16px] leading-[1.66] text-[#737373] sm:text-[17px]">
              Explore ventures building across AI, FinTech, SaaS, HealthTech, EdTech, DeepTech,
              CleanTech, and E-commerce. Save companies or view full startup profiles.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenFounderJoin}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-[#F26522] px-5 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#dc5617]"
          >
            <span>Register Your Startup</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* Search, Stage & Sort Controls */}
        <div className="mt-9 rounded-xl border border-[#EAEAEA] bg-white p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!e.target.value) onClearExternalCityFilter?.();
                }}
                placeholder="Search startups, states, cities, industries, or founders..."
                aria-label="Search startups"
                className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] py-2.5 pr-9 pl-10 text-[14.5px] text-[#16140F] placeholder:text-[#737373] focus:border-[#16140F] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onClearExternalCityFilter?.();
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#737373] hover:text-[#16140F]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="stage-filter" className="sr-only">
                Filter by funding stage
              </label>
              <select
                id="stage-filter"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3.5 py-2.5 text-[14.5px] font-medium text-[#16140F] focus:border-[#16140F] focus:bg-white focus:outline-none"
              >
                {FUNDING_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="sort-startups" className="sr-only">
                Sort startups
              </label>
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                <select
                  id="sort-startups"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] py-2.5 pr-3.5 pl-10 text-[14.5px] font-medium text-[#16140F] focus:border-[#16140F] focus:bg-white focus:outline-none"
                >
                  <option value="popular">Sort: Most Popular (Demo)</option>
                  <option value="stage">Funding Stage: Early to Late</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EAEAEA] pt-4">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#16140F] text-white'
                  : 'border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F] hover:border-[#16140F]/30'
              }`}
            >
              All Industries
            </button>
            {STARTUP_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#F26522] text-white'
                      : 'border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F]/80 hover:border-[#16140F]/30 hover:text-[#16140F]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Meta */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[13.5px] text-[#737373]">
          <span>
            Showing <strong className="font-semibold text-[#16140F]">{filteredStartups.length}</strong>{' '}
            {filteredStartups.length === 1 ? 'demo profile' : 'demo profiles'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[#F26522] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Reusable Startup Cards Grid */}
        {filteredStartups.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#EAEAEA] bg-white p-12 text-center">
            <p className="font-serif text-2xl text-[#16140F]">No matching startups found</p>
            <p className="mt-2 text-[15px] text-[#737373]">
              Try adjusting your search keywords, industry, or funding stage filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-[#16140F] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-black"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredStartups.map((startup, index) => (
              <motion.div
                key={startup.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.24) }}
              >
                <StartupCard
                  startup={startup}
                  isSaved={savedIds.includes(startup.id)}
                  onToggleSave={onToggleSave}
                  onViewDetails={onViewDetails}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
