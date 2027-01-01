'use client';

import { UrgentHelpButton } from '@/src/components/ui/urgent-help';

import { useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, ArrowRight, Search, SlidersHorizontal, Loader2, X } from 'lucide-react';
import type { FlowerColor, Plant } from '@/src/lib/plants';
import { getDisplaySafetyStatus, getStatusLabel, hasIncompleteEvidence } from '@/src/lib/plants';
import { loadPlants } from '@/src/lib/load-plants';
import { buildDirectoryHref, buildPlantDetailHref, getDirectoryPosition, setDirectoryPosition } from '@/src/lib/plant-detail-navigation';
import { ScrollToTop } from '@/src/components/ui/scroll-to-top';
import { filterMatches, searchPlants } from '@/src/lib/plant-search';
import { COMPARE_PLANTS, MatchAlias, RubberPlantNotice, SearchRecovery } from '@/src/components/ui/plant-search-feedback';
import { PLANT_REQUEST_HREF, SiteFooter } from '@/src/components/ui/site-footer';
import { SiteHeader } from '@/src/components/ui/site-header';
import { SafetyBadge } from '@/src/components/ui/safety-badge';
import { PlantImage } from '@/src/components/ui/plant-image';
import { DirectoryIntro, DirectorySkeleton } from '@/src/components/ui/directory-intro';

const PAGE_SIZE = 20;
const FLOWER_COLOR_OPTIONS: FlowerColor[] = ['white', 'yellow', 'orange', 'red', 'pink', 'purple', 'blue', 'green'];
const DIRECTORY_PLANT_NAME_COLLATOR = new Intl.Collator(undefined, {
  sensitivity: 'base',
  numeric: true,
});
const PILL_BASE_CLASS =
  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-full border px-1 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 motion-safe:active:scale-[0.97] sm:px-2 sm:text-sm';
const PILL_INACTIVE_CLASS = 'border-stone-200 bg-white text-scout hover:border-emerald-200 hover:bg-emerald-50/60';
const PAGINATION_BUTTON_CLASS =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-stone-300 bg-white px-2 sm:px-4 py-2 text-sm font-medium text-scout transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-50';
const FLOWER_COLOR_STYLES: Record<FlowerColor, { active: string; dot: string }> = {
  white: {
    active: 'border-slate-300 bg-slate-50 text-scout shadow-sm',
    dot: 'border border-slate-300 bg-white',
  },
  yellow: {
    active: 'border-amber-300 bg-amber-50 text-amber-900 shadow-sm',
    dot: 'bg-amber-400',
  },
  orange: {
    active: 'border-orange-300 bg-orange-50 text-orange-900 shadow-sm',
    dot: 'bg-orange-400',
  },
  red: {
    active: 'border-rose-300 bg-rose-50 text-rose-900 shadow-sm',
    dot: 'bg-rose-400',
  },
  pink: {
    active: 'border-pink-300 bg-pink-50 text-pink-900 shadow-sm',
    dot: 'bg-pink-400',
  },
  purple: {
    active: 'border-violet-300 bg-violet-50 text-violet-900 shadow-sm',
    dot: 'bg-violet-400',
  },
  blue: {
    active: 'border-sky-300 bg-sky-50 text-sky-900 shadow-sm',
    dot: 'bg-sky-400',
  },
  green: {
    active: 'border-emerald-300 bg-emerald-50 text-emerald-900 shadow-sm',
    dot: 'bg-emerald-400',
  },
};

function parsePageParam(value: string | null): number {
  if (!value) return 1;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  return parsed;
}

function comparePlantsForDirectory(a: Plant, b: Plant): number {
  const commonNameCompare = DIRECTORY_PLANT_NAME_COLLATOR.compare(a.common_name, b.common_name);
  if (commonNameCompare !== 0) {
    return commonNameCompare;
  }

  const scientificNameCompare = DIRECTORY_PLANT_NAME_COLLATOR.compare(a.scientific_name, b.scientific_name);
  if (scientificNameCompare !== 0) {
    return scientificNameCompare;
  }

  return DIRECTORY_PLANT_NAME_COLLATOR.compare(a.id, b.id);
}

interface PlantsDirectoryViewProps {
  initialPlants?: Plant[] | null;
}

export function PlantsDirectoryView({ initialPlants }: PlantsDirectoryViewProps) {
  const hasServerData = Array.isArray(initialPlants) && initialPlants.length > 0;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>(hasServerData ? initialPlants : []);
  const [isLoading, setIsLoading] = useState(!hasServerData);
  const [error, setError] = useState<string | null>(null);
  const safety = searchParams.get('safety');
  const safetyFilter = safety === 'safe_only' || safety === 'toxic_only' ? safety : 'all';
  const flowerColorFilter = FLOWER_COLOR_OPTIONS.find((color) => color === searchParams.get('color')) ?? 'all';
  const [isPhoneViewport, setIsPhoneViewport] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [navigatingId, setNavigatingId] = useState<string | null>(null);
  const [isSearchSticky, setIsSearchSticky] = useState(false);

  const searchSectionRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const stickyInputRef = useRef<HTMLInputElement>(null);

  const requestedPage = parsePageParam(searchParams.get('page'));
  const searchParamsString = searchParams.toString();
  const committedQuery = searchParams.get('q')?.trim() ?? '';
  const [searchInput, setSearchInput] = useState(committedQuery);
  const deferredSearchInput = useDeferredValue(searchInput);
  const activeSearchQuery = deferredSearchInput.trim();
  const [pending, startNavigation] = useTransition();
  const filterToggle = useRef<HTMLButtonElement>(null);
  const currentDirectoryUrl = searchParamsString ? pathname + '?' + searchParamsString : pathname;

  // Restore the selected card after both the results and the responsive filters have settled.
  useEffect(() => {
    if (isLoading || isPhoneViewport !== (window.innerWidth < 768)) return;
    const position = getDirectoryPosition();
    if (!position || position.url !== currentDirectoryUrl) return;
    if (isPhoneViewport && position.filtersOpen && !isMobileFiltersOpen) {
      setIsMobileFiltersOpen(true);
      return;
    }
    const frame = requestAnimationFrame(() => {
      const card = document.getElementById(position.card);
      if (card) {
        card.focus({ preventScroll: true });
        window.scrollBy({ top: card.getBoundingClientRect().top - position.cardTop, behavior: 'instant' });
      }
      setDirectoryPosition(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [currentDirectoryUrl, isLoading, isPhoneViewport, isMobileFiltersOpen]);

  const fetchPlants = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const loadedPlants = await loadPlants(undefined, setPlants);
      setPlants(loadedPlants);
    } catch (err) {
      setPlants([]);
      setError(err instanceof Error ? err.message : 'Unable to load plant data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Skip client-side fetch if server already provided the data
    if (hasServerData) return;
    void fetchPlants();
  }, [fetchPlants, hasServerData]);

  useEffect(() => {
    function handleResize() {
      setIsPhoneViewport(window.innerWidth < 768);
      if (window.innerWidth >= 768) setIsMobileFiltersOpen(false);
    }

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sticky search bar: observe when the main search section scrolls out of view
  useEffect(() => {
    const node = searchSectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSearchSticky(entry.boundingClientRect.bottom <= 56 || document.activeElement === stickyInputRef.current);
      },
      { threshold: 0, rootMargin: '-56px 0px 0px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isLoading, error, plants.length]);

  // Filtering is local. Keep Back and detail return URLs in sync without another server fetch.
  function refine(key: 'safety' | 'color' | 'q', value: string) {
    window.history.replaceState(null, '', buildDirectoryHref(window.location.search, key, value));
  }

  function search(value: string) {
    setSearchInput(value);
    refine('q', value.trim());
  }

  useEffect(() => {
    function restoreSearch() {
      setSearchInput(new URLSearchParams(window.location.search).get('q') ?? '');
    }
    window.addEventListener('popstate', restoreSearch);
    return () => window.removeEventListener('popstate', restoreSearch);
  }, []);

  function focusResults() {
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: 'start' });
  }

  function submitSearch(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) focusResults();
  }

  function clearRefinements() {
    setSearchInput('');
    setIsMobileFiltersOpen(false);
    window.history.replaceState(null, '', pathname);
    document.getElementById('directory-search')?.focus({ preventScroll: true });
    document.getElementById('directory-search')?.scrollIntoView({ block: 'center' });
  }

  function showAllMatches() {
    const href = buildDirectoryHref('', 'q', searchInput.trim());
    window.history.replaceState(null, '', href);
    resultsRef.current?.focus({ preventScroll: true });
  }

  function applySuggestion(term: string) {
    search(term);
    focusResults();
  }

  const { matches, suggestions } = useMemo(
    () => searchPlants(plants, activeSearchQuery),
    [plants, activeSearchQuery]
  );
  const { visible: filteredPlants, hidden } = useMemo(
    () => filterMatches(matches, safetyFilter, flowerColorFilter),
    [matches, safetyFilter, flowerColorFilter]
  );
  const hiddenCount = activeSearchQuery ? hidden : 0;
  const noNameMatch = plants.length > 0 && matches.length === 0;
  const sortedFilteredPlants = useMemo(
    () => [...filteredPlants].sort((a, b) => comparePlantsForDirectory(a.plant, b.plant)),
    [filteredPlants]
  );

  const totalPages = useMemo(() => Math.max(1, Math.ceil(sortedFilteredPlants.length / PAGE_SIZE)), [sortedFilteredPlants.length]);
  const currentPage = useMemo(() => Math.min(requestedPage, totalPages), [requestedPage, totalPages]);

  const visiblePlants = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedFilteredPlants.slice(start, start + PAGE_SIZE);
  }, [currentPage, sortedFilteredPlants]);
  const hasActiveFilters = safetyFilter !== 'all' || flowerColorFilter !== 'all' || activeSearchQuery.length > 0;
  const activeRefinements = useMemo(() => {
    const refinements: Array<{ label: string; tone: string; capitalize?: boolean }> = [];

    if (activeSearchQuery.length > 0) {
      refinements.push({
        label: `Search: "${activeSearchQuery}"`,
        tone: 'border-emerald-200 bg-emerald-50 text-emerald-900',
      });
    }

    if (safetyFilter === 'safe_only') {
      refinements.push({
        label: 'Safe only',
        tone: 'border-emerald-200 bg-emerald-50 text-emerald-900',
      });
    }

    if (safetyFilter === 'toxic_only') {
      refinements.push({
        label: 'Toxic only',
        tone: 'border-rose-200 bg-rose-50 text-rose-900',
      });
    }

    if (flowerColorFilter !== 'all') {
      refinements.push({
        label: `Flower: ${flowerColorFilter}`,
        tone: 'border-sky-200 bg-sky-50 text-sky-900',
        capitalize: true,
      });
    }

    return refinements;
  }, [activeSearchQuery, flowerColorFilter, safetyFilter]);

  function pushPage(nextPage: number) {
    window.history.pushState(null, '', buildDirectoryHref(window.location.search, 'page', String(nextPage)));
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: 'start' });
  }

  const resultCountLabel = `${filteredPlants.length} plant${filteredPlants.length === 1 ? '' : 's'}`;
  const resultsStatusLabel =
    activeSearchQuery.length > 0 ? `${resultCountLabel} matching "${activeSearchQuery}"` : resultCountLabel;
  const gridRemainder = visiblePlants.length % 3;
  const showRemainderCard = filteredPlants.length > 0 && visiblePlants.length > 6 && gridRemainder !== 0;
  const activeRefinementCount = activeRefinements.length;

  const filterControls = (
    <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-moss">Safety</legend>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Safety filter options">
          <button
            type="button"
            aria-pressed={safetyFilter === 'all'}
            onClick={() => refine('safety', 'all')}
            className={`${PILL_BASE_CLASS} ${
              safetyFilter === 'all' ? 'border-scout bg-scout text-white shadow-sm' : PILL_INACTIVE_CLASS
            }`}
          >
            All
          </button>
          <button
            type="button"
            aria-pressed={safetyFilter === 'safe_only'}
            onClick={() => refine('safety', 'safe_only')}
            className={`${PILL_BASE_CLASS} ${
              safetyFilter === 'safe_only'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 shadow-sm'
                : PILL_INACTIVE_CLASS
            }`}
          >
            Safe only
          </button>
          <button
            type="button"
            aria-pressed={safetyFilter === 'toxic_only'}
            onClick={() => refine('safety', 'toxic_only')}
            className={`${PILL_BASE_CLASS} ${
              safetyFilter === 'toxic_only'
                ? 'border-rose-300 bg-rose-50 text-rose-900 shadow-sm'
                : PILL_INACTIVE_CLASS
            }`}
          >
            Toxic only
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-moss">
          Flower color
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap lg:gap-1.5" role="group" aria-label="Flower color filter options">
          <button
            type="button"
            aria-pressed={flowerColorFilter === 'all'}
            onClick={() => refine('color', 'all')}
            className={`${PILL_BASE_CLASS} ${
              flowerColorFilter === 'all'
                ? 'border-scout bg-scout text-white shadow-sm'
                : PILL_INACTIVE_CLASS
            }`}
          >
            All
          </button>
          {FLOWER_COLOR_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={flowerColorFilter === option}
              onClick={() => refine('color', option)}
              className={`${PILL_BASE_CLASS} capitalize ${
                flowerColorFilter === option ? FLOWER_COLOR_STYLES[option].active : PILL_INACTIVE_CLASS
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${FLOWER_COLOR_STYLES[option].dot}`} aria-hidden="true" />
              {option}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );

  const refinementSummary = hasActiveFilters ? (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-200/80 pt-4">
      {activeRefinements.map((refinement) => (
        <span
          key={refinement.label}
          className={`inline-flex max-w-full [overflow-wrap:anywhere] items-center rounded-full border px-3 py-1.5 text-xs font-medium ${
            refinement.tone
          } ${refinement.capitalize ? 'capitalize' : ''}`}
        >
          {refinement.label}
        </span>
      ))}
      <button
        type="button"
        onClick={clearRefinements}
        className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-scout transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        Clear all
      </button>
    </div>
  ) : null;

  return (
    <div className="scout-page relative min-h-screen overflow-hidden">
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader
          onGoHome={() => router.push('/')}
        />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9">
          <DirectoryIntro />
          {isLoading ? (
            <DirectorySkeleton />
          ) : error ? (
            <section className="flex flex-1 items-start justify-center pt-10">
              <div role="alert" className="botanical-card-strong w-full max-w-md rounded-3xl border border-rose-200 p-6 text-center animate-scale-in">
                <div className="inline-flex items-center gap-2 text-sm text-rose-700">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
                <button
                  type="button"
                  onClick={() => void fetchPlants()}
                  className="mx-auto mt-4 block cursor-pointer min-h-11 rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                >
                  Retry
                </button>
              </div>
            </section>
          ) : plants.length === 0 ? (
            <section className="flex flex-1 items-start justify-center pt-10">
              <div className="botanical-card w-full max-w-md rounded-3xl p-6 text-center animate-scale-in">
                <p className="text-sm text-moss">No plants available in the directory yet.</p>
              </div>
            </section>
          ) : null}

          {!isLoading && !error && plants.length > 0 ? (
            <>
              <section
                ref={searchSectionRef}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && isMobileFiltersOpen) {
                    setIsMobileFiltersOpen(false);
                    filterToggle.current?.focus();
                  }
                }}
                className="botanical-card-strong mb-6 rounded-3xl p-4 sm:p-6">
                <div className="relative mx-auto max-w-xl">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-moss"
                    aria-hidden="true"
                  />
                  <input
                    id="directory-search"
                    type="search"
                    aria-label="Search plant directory"
                    placeholder="Search by plant name"
                    value={searchInput}
                    onKeyDown={submitSearch}
                    onChange={(event) => search(event.target.value)}
                    onFocus={() => {
                      if (isPhoneViewport) {
                        setIsMobileFiltersOpen(false);
                      }
                    }}
                    enterKeyHint="search"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="min-h-12 w-full rounded-[1.5rem] border border-stone-200 bg-white px-4 pl-11 text-base text-scout shadow-sm transition-colors placeholder:text-moss focus:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  />
                </div>
                <div className="mt-3 border-t border-stone-200/80 pt-3 sm:mt-4 sm:pt-4">
                  {isPhoneViewport ? (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        {hasActiveFilters ? (
                          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                            {activeRefinements.map((refinement) => (
                              <span
                                key={refinement.label}
                                className={`inline-flex max-w-full [overflow-wrap:anywhere] items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${refinement.tone} ${refinement.capitalize ? 'capitalize' : ''}`}
                              >
                                {refinement.label}
                              </span>
                            ))}
                            <button
                              type="button"
                              onClick={clearRefinements}
                              className="inline-flex min-h-11 items-center rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-moss transition-colors hover:bg-stone-50"
                            >
                              Clear
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-moss">All plants</p>
                        )}
                        <button
                          type="button"
                          ref={filterToggle}
                          aria-expanded={isMobileFiltersOpen}
                          aria-controls="directory-mobile-filters"
                          onClick={() => setIsMobileFiltersOpen((current) => !current)}
                          className="relative inline-flex min-h-11 px-3 text-xs shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-scout transition-colors duration-200 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                        >
                          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                          {activeRefinementCount > 0 && (
                            <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                              {activeRefinementCount}
                            </span>
                          )}
                          <span className="ml-1">{isMobileFiltersOpen ? 'Hide filters' : 'Show filters'}</span>
                        </button>
                      </div>

                      {isMobileFiltersOpen ? (
                        <div id="directory-mobile-filters" className="mt-3 scout-filters">
                          {filterControls}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <>
                      {filterControls}
                      {refinementSummary}
                    </>
                  )}
                </div>
              </section>

              <div ref={resultsRef} tabIndex={-1} className="scroll-mt-20 mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p role="status" className="text-sm font-medium text-scout [overflow-wrap:anywhere]">
                    {resultsStatusLabel}
                    <RubberPlantNotice query={activeSearchQuery} />
                    {hiddenCount > 0 && (
                      <span className="block text-moss">
                        Filters hide {hiddenCount} of {matches.length} {matches.length === 1 ? 'match' : 'matches'}.
                      </span>
                    )}
                  </p>
                  {filteredPlants.length > 0 && (
                    <p className="text-xs text-moss">
                      {activeSearchQuery && matches.length > 1 ? COMPARE_PLANTS : 'Choose a plant to see safety details and sources.'}
                    </p>
                  )}
                  {hiddenCount > 0 && (
                    <button
                      type="button"
                      disabled={pending || deferredSearchInput !== searchInput}
                      onClick={showAllMatches}
                      className="mt-2 min-h-11 cursor-pointer rounded-full border border-scout/30 bg-white px-4 text-sm font-medium text-scout hover:bg-emerald-50 focus-visible:outline-2"
                    >
                      Show all matches
                    </button>
                  )}
                </div>
                {totalPages > 1 ? (
                  <p className="text-sm text-moss">
                    Page {currentPage} of {totalPages}
                  </p>
                ) : null}
              </div>

              {noNameMatch && deferredSearchInput === searchInput && (
                <section className="botanical-card rounded-[1.7rem]">
                  <SearchRecovery suggestions={suggestions} onSuggestion={applySuggestion} />
                </section>
              )}

              {!activeSearchQuery && !filteredPlants.length && (
                <section className="botanical-card rounded-[1.7rem] p-6 text-center">
                  <p className="text-sm text-moss">No plants match your current search and filter selections.</p>
                  <button
                    type="button"
                    onClick={clearRefinements}
                    className="mt-4 min-h-11 cursor-pointer rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-moss transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    Reset filters
                  </button>
                </section>
              )}

              {filteredPlants.length > 0 && (
                <>
                  <section aria-label="Plant directory results" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5 lg:grid-cols-3">
                    {visiblePlants.map(({ plant, alias }, index) => {
                      const displaySafetyStatus = getDisplaySafetyStatus(plant);
                      const isEvidenceIncomplete = hasIncompleteEvidence(plant);
                      return (
                        <button
                          key={plant.id}
                          id={'plant-' + plant.id}
                          disabled={pending || deferredSearchInput !== searchInput}
                          aria-busy={pending && navigatingId === plant.id}
                          type="button"
                          onClick={(event) => {
                            setDirectoryPosition({
                              url: currentDirectoryUrl,
                              card: event.currentTarget.id,
                              cardTop: event.currentTarget.getBoundingClientRect().top,
                              filtersOpen: isMobileFiltersOpen,
                            });
                            setNavigatingId(plant.id);
                            startNavigation(() => router.push(buildPlantDetailHref(plant.id, currentDirectoryUrl)));
                          }}
                          aria-describedby={`plant-names-${plant.id}`}
                          aria-label={`Open details for ${plant.common_name}, ${getStatusLabel(displaySafetyStatus)}`}
                          className="group relative botanical-card-strong flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.6rem] p-4 text-left transition-all duration-200 motion-safe:hover:-translate-y-1 hover:border-emerald-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 motion-safe:active:scale-[0.97]"
                        >
                          {pending && navigatingId === plant.id && (
                            <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-[1.6rem]">
                              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                            </div>
                          )}
                          <PlantImage
                            src={plant.primary_image_url}
                            alt={`${plant.common_name} photo`}
                            status={displaySafetyStatus}
                            width={480}
                            height={360}
                            loading={index < 6 ? 'eager' : 'lazy'}
                            fetchPriority={index < 2 ? 'high' : 'auto'}
                            priority={index < 2}
                            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 46vw, 94vw"
                            className="mb-3 aspect-[4/3] w-full rounded-[1.2rem]"
                            imageClassName="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
                            placeholderTestId={`directory-placeholder-${plant.id}`}
                          />
                          <div className="flex w-full flex-1 flex-col px-1 pb-1">
                            <div className="flex items-start justify-between gap-3">
                              <div id={`plant-names-${plant.id}`} className="min-w-0 [overflow-wrap:anywhere]">
                                <div className="font-display text-2xl font-medium leading-tight tracking-tight text-scout">
                                  {plant.common_name}
                                </div>
                                <div className="mt-1 text-xs italic text-moss sm:text-sm">
                                  {plant.scientific_name}
                                </div>
                                <MatchAlias alias={alias} />
                              </div>
                              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-moss transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 group-hover:text-moss" />
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-3">
                              <SafetyBadge status={displaySafetyStatus} compact />
                              {isEvidenceIncomplete ? (
                                <span className="text-[11px] font-medium text-amber-700 sm:text-xs">Evidence incomplete</span>
                              ) : null}
                            </div>
                          </div>
                        </button>
                      );
                    })}

                    {showRemainderCard ? (
                      <article
                        data-testid="directory-remainder-card"
                        className={`hidden h-full flex-col justify-center items-center text-center rounded-[1.6rem] p-8 bg-emerald-50/50 border-2 border-dashed border-emerald-200/60 shadow-inner lg:flex ${
                          gridRemainder === 1 ? 'lg:col-span-2' : ''
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <p className="editorial-kicker text-xs font-bold text-emerald-800 tracking-widest uppercase">
                            {hasActiveFilters ? 'Want broader results?' : 'Need a specific plant?'}
                          </p>
                          <p className="mt-3 max-w-sm text-sm leading-relaxed text-emerald-900/80">
                            {hasActiveFilters
                              ? 'Clear the current search or filters to reopen the full catalog.'
                              : "Can't find what you're looking for? Let us know what we should add next."}
                          </p>
                        </div>
                        <div className="mt-5">
                          {hasActiveFilters ? (
                            <button
                              type="button"
                              onClick={clearRefinements}
                              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-emerald-200 bg-white px-5 py-2 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 shadow-sm"
                            >
                              Clear all filters
                            </button>
                          ) : (
                            <a
                              href={PLANT_REQUEST_HREF}
                              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-moss hover:text-emerald-800 transition-colors group"
                            >
                              Request a plant 
                              <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" />
                            </a>
                          )}
                        </div>
                      </article>
                    ) : null}
                  </section>

                  {totalPages > 1 ? (
                    <nav className="botanical-card mt-8 rounded-[1.7rem] p-4" aria-label="Pagination footer">
                      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
                        <button
                          type="button"
                          onClick={() => pushPage(currentPage - 1)}
                          disabled={currentPage <= 1}
                          className={PAGINATION_BUTTON_CLASS}
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          <span>Previous</span>
                        </button>
                        <p className="text-center text-sm font-medium text-scout">
                          <span className="hidden sm:inline">Page </span>{currentPage} of {totalPages}
                        </p>
                        <button
                          type="button"
                          onClick={() => pushPage(currentPage + 1)}
                          disabled={currentPage >= totalPages}
                          className={PAGINATION_BUTTON_CLASS}
                        >
                          <span>Next</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </nav>
                  ) : null}
                </>
              )}
            </>
          ) : null}
        </main>
        <SiteFooter showRequest={!noNameMatch && !hiddenCount} />

        {/* Sticky mobile search bar */}
        {isPhoneViewport && (
          <div
            onBlur={(event) => {
              if (event.currentTarget.contains(event.relatedTarget) || event.relatedTarget?.closest('#urgent-help')) return;
              setIsSearchSticky((searchSectionRef.current?.getBoundingClientRect().bottom ?? 0) <= 56);
            }}
            inert={!isSearchSticky}
            className={`fixed left-0 right-0 top-0 z-40 flex items-center gap-2 border-b border-stone-200/80 bg-paper/95 px-4 py-2.5 shadow-md backdrop-blur-lg transition-all duration-300 ${
              isSearchSticky ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0'
            }`}
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-moss"
                aria-hidden="true"
              />
              <input
                ref={stickyInputRef}
                type="search"
                aria-label="Search plant directory"
                value={searchInput}
                onKeyDown={submitSearch}
                onChange={(event) => search(event.target.value)}
                placeholder="Search plants"
                enterKeyHint="search"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="min-h-11 w-full rounded-full border border-stone-200 bg-white pl-10 pr-11 [&::-webkit-search-cancel-button]:hidden text-base text-scout shadow-sm transition-colors placeholder:text-moss focus:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              />
              {searchInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    search('');
                    stickyInputRef.current?.focus();
                  }}
                  className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-moss transition-colors hover:bg-paper hover:text-scout"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <UrgentHelpButton />
          </div>
        )}

        <ScrollToTop />
      </div>
    </div>
  );
}
