'use client';

import { UrgentHelpButton } from '@/src/components/ui/urgent-help';

import { useState, useTransition, useRef, useEffect, useLayoutEffect, useCallback, useMemo, useDeferredValue, type KeyboardEvent } from 'react';
import { ScoutBrand } from '@/src/components/ui/scout-brand';
import { Search, ShieldCheck, ArrowRight, X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { Plant } from '@/src/lib/plants';
import { getDisplaySafetyStatus, hasIncompleteEvidence } from '@/src/lib/plants';
import { setDirectoryPosition } from '@/src/lib/plant-detail-navigation';
import { loadPlants } from '@/src/lib/load-plants';
import { normalizePlantName, searchPlants } from '@/src/lib/plant-search';
import { COMPARE_PLANTS, MatchAlias, RubberPlantNotice, SearchRecovery } from '@/src/components/ui/plant-search-feedback';
import { SiteFooter } from '@/src/components/ui/site-footer';
import { SafetyBadge } from '@/src/components/ui/safety-badge';
import { PlantImage } from '@/src/components/ui/plant-image';
import { SkeletonPopularCard } from '@/src/components/ui/skeleton';

interface HomeViewProps {
  onSelectPlant: (id: string) => void;
}

const POPULAR_PLANT_ORDER = ['Parlor Palm', 'Spider Plant', 'Boston Fern', 'Prayer Plant'] as const;

// Account for the 3:2 photo covering 66% of the hero (100% in desktop landscape).
// Limit small high-density screens to a 640 CSS pixel slot in either orientation.
const HERO_SIZES = [
  '(min-resolution: 2dppx) and (max-width: 960px) and (max-height: 960px) 640px',
  '(min-width: 48rem) and (orientation: landscape) max(100vw, 150svh)',
  'max(100vw, 99svh)',
].join(', ');

function needsFullScreenSearch() {
  // A landscape phone can be wider than the tablet breakpoint even with the keyboard open.
  const visibleHeight = window.visualViewport?.height ?? window.innerHeight;
  return window.innerWidth < 768 || visibleHeight <= 500;
}

interface HomeHeaderProps {
  searchOpen: boolean;
  onBrowse: () => void;
  pending: boolean;
  loading: boolean;
}

function HomeHeader({ searchOpen, onBrowse, pending, loading }: HomeHeaderProps) {
  return (
    <>
      {' '}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[66%] md:landscape:h-full">
        <Image
          src="/cat-landing.webp"
          alt=""
          fill
          priority
          sizes={HERO_SIZES}
          className="object-cover object-[83%_bottom] [mask-image:linear-gradient(transparent,black_36%)] md:landscape:object-[76%_55%] md:landscape:[mask-image:linear-gradient(transparent,black_18%)]"
        />
      </div>
      <header inert={searchOpen} className="flex items-center justify-between px-[5%] py-4 sm:py-6">
        <ScoutBrand compact />
        <div className="flex items-center gap-2">
          {!searchOpen && <UrgentHelpButton />}
          <button
            type="button"
            disabled={pending}
            aria-busy={loading}
            onClick={onBrowse}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors enabled:hover:bg-[#193c31] enabled:hover:text-white disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 sm:px-5 sm:text-base"
          >
            Browse plants
            {loading && <Loader2 className="size-4 animate-spin" />}
          </button>
        </div>
      </header>
    </>
  );
}

export function HomeView({ onSelectPlant }: HomeViewProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchScrollTop = useRef<number | null>(null);
  const listboxId = 'home-search-results-listbox';

  const [plants, setPlants] = useState<Plant[]>([]);
  const [query, setQuery] = useState('');
  const [suggestedTerm, setSuggestedTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const deferredQuery = useDeferredValue(query);
  const isSearchLoading = query !== deferredQuery;
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [navigatingId, setNavigatingId] = useState<string | null>(null);
  const [pending, startNavigation] = useTransition();
  const navigatingToDirectory = pending && !navigatingId;
  const [fullScreenSearch, setFullScreenSearch] = useState(() =>
    typeof window !== 'undefined' && needsFullScreenSearch()
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const { matches: results, suggestions } = useMemo(() => searchPlants(plants, deferredQuery), [plants, deferredQuery]);

  const popularPlants = useMemo(() => {
    const selected = POPULAR_PLANT_ORDER.map((name) =>
      plants.find((plant) => plant.common_name.toLowerCase() === name.toLowerCase())
    ).filter((plant): plant is Plant => Boolean(plant));

    if (selected.length === POPULAR_PLANT_ORDER.length) {
      return selected;
    }

    const selectedIds = new Set(selected.map((plant) => plant.id));
    const fallbacks = plants
      .filter((plant) => !selectedIds.has(plant.id))
      .slice(0, POPULAR_PLANT_ORDER.length - selected.length);
    return [...selected, ...fallbacks];
  }, [plants]);

  const fetchPlants = useCallback(async () => {
    try {
      setIsDataLoading(true);
      setError(false);
      const loadedPlants = await loadPlants(undefined, setPlants);
      setPlants(loadedPlants);
    } catch {
      setPlants([]);
      setError(true);
    } finally {
      setIsDataLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPlants();
  }, [fetchPlants]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent | TouchEvent) {
      if (e.target instanceof Element && e.target.closest('[data-help-trigger], #urgent-help')) return;
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    function handleResize() {
      setFullScreenSearch(needsFullScreenSearch());
    }

    handleResize();
    window.addEventListener('resize', handleResize);
    viewport?.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      viewport?.removeEventListener('resize', handleResize);
    };
  }, []);

  const isMobileSearchModeOpen = fullScreenSearch && isOpen;
  const hasQuery = query.trim().length > 0;
  const matches = hasQuery ? results : results.slice(0, 5);
  const showOptions = isOpen && !isDataLoading && !error && !isSearchLoading && matches.length > 0;
  const activePlant = showOptions ? matches[activeIndex]?.plant : undefined;

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, []);

  useEffect(() => {
    if (activePlant) {
      document.getElementById('home-search-option-' + activePlant.id)?.scrollIntoView({ block: 'nearest' });
    }
  }, [activePlant]);

  useLayoutEffect(() => {
    // Rotation can move the underlying document even while body scrolling is locked.
    if (!isOpen && searchScrollTop.current !== null) {
      window.scrollTo({ top: searchScrollTop.current, behavior: 'instant' });
      searchScrollTop.current = null;
    }
    if (!isMobileSearchModeOpen) return;
    searchScrollTop.current ??= window.scrollY;
    const panel = containerRef.current;
    const viewport = window.visualViewport;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // iOS can pan the visual viewport while leaving the layout viewport unchanged.
    function fitKeyboard() {
      if (!panel || !viewport) return;
      panel.style.height = viewport.height + 'px';
      panel.style.top = viewport.offsetTop + 'px';
    }
    fitKeyboard();
    viewport?.addEventListener('resize', fitKeyboard);
    viewport?.addEventListener('scroll', fitKeyboard);
    return () => {
      document.body.style.overflow = previousOverflow;
      panel?.style.removeProperty('height');
      panel?.style.removeProperty('top');
      viewport?.removeEventListener('resize', fitKeyboard);
      viewport?.removeEventListener('scroll', fitKeyboard);
    };
  }, [isMobileSearchModeOpen, isOpen]);

  const handleSelectPlant = useCallback(
    (plant: Plant) => {
      if (pending) return;
      // Detail navigation owns its own scroll position.
      searchScrollTop.current = null;
      setNavigatingId(plant.id);
      startNavigation(() => onSelectPlant(plant.id));
      setQuery('');
      setSuggestedTerm('');
      closeSearch();
    },
    [closeSearch, onSelectPlant, pending]
  );

  function activeOptionVisible() {
    const panel = resultsRef.current;
    const row = panel?.querySelector('[aria-selected="true"]');
    if (!panel || !row) return false;
    const bounds = panel.getBoundingClientRect();
    const option = row.getBoundingClientRect();
    const center = option.top + option.height / 2;
    return center >= Math.max(0, bounds.top) && center < Math.min(window.innerHeight, bounds.bottom);
  }

  function submitSearch() {
    // A scroll event can still be pending when the user presses Enter.
    if (activePlant && !activeOptionVisible()) {
      setActiveIndex(-1);
      inputRef.current?.focus();
      return;
    }
    const onlyMatch = showOptions && matches.length === 1 ? matches[0] : undefined;
    const needsConfirmation = suggestedTerm && normalizePlantName(query) === suggestedTerm;
    const selected = activePlant ?? (onlyMatch?.exact && !needsConfirmation ? onlyMatch.plant : undefined);
    if (selected) {
      handleSelectPlant(selected);
    } else {
      inputRef.current?.focus();
      setIsOpen(true);
    }
  }

  function applySuggestion(term: string) {
    setActiveIndex(-1);
    setSuggestedTerm(term);
    setQuery(term);
    inputRef.current?.focus();
  }

  function dismissSearch() {
    closeSearch();
    // Keep focus in the search controls without reopening the phone keyboard.
    if (isMobileSearchModeOpen) searchButtonRef.current?.focus({ preventScroll: true });
  }

  function handleSearchInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (!showOptions) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const last = matches.length - 1;
      setActiveIndex((current) =>
        event.key === 'ArrowDown' ? (current + 1) % matches.length : current <= 0 ? last : current - 1
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      submitSearch();
    }
  }

  function browsePlants() {
    if (pending) return;
    closeSearch();
    setDirectoryPosition('top');
    setNavigatingId(null);
    startNavigation(() => router.push('/plants'));
  }

  return (
    <div className="bg-[#faf9f3] text-[#193c31]">
      <main>
        <div className="relative isolate min-h-svh bg-[#fff6e8]">
          <HomeHeader
            searchOpen={isMobileSearchModeOpen}
            onBrowse={browsePlants}
            pending={pending}
            loading={navigatingToDirectory}
          />
          <div className="mx-auto px-4 pt-[7svh] text-center md:pt-[clamp(1rem,8svh,7rem)]">
            <h1 className="font-display text-[clamp(2.375rem,12vw,4rem)] leading-[0.98] font-[470] tracking-[-0.055em] md:text-[clamp(3rem,min(7.2vw,10svh),6.5rem)]">
              Is this plant
              <br />
              safe for <em className="font-serif font-normal text-[#50734f]">your cat?</em>
            </h1>
            <div className="mx-auto mt-6 h-[50px] max-w-[480px] md:mt-8">
              <section
                ref={containerRef}
                aria-busy={pending}
                onKeyDown={(event) => {
                  if (isOpen && event.key === 'Escape' && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    dismissSearch();
                  }
                }}
                data-mobile-search-mode={isMobileSearchModeOpen ? 'open' : 'closed'}
                onBlur={(event) => {
                  if (event.relatedTarget?.closest('[data-help-trigger], #urgent-help')) return;
                  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeSearch();
                }}
                className={
                  isMobileSearchModeOpen
                    ? 'fixed inset-0 z-50 flex flex-col bg-[#faf9f3] px-4 py-2 text-left portrait:py-5'
                    : 'relative z-10 text-left'
                }
              >
                {isMobileSearchModeOpen && (
                  <div className="mb-2 flex shrink-0 justify-end">
                    <UrgentHelpButton />
                  </div>
                )}
                <div className="flex shrink-0 items-center gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2"
                    />
                    <input
                      ref={inputRef}
                      disabled={pending}
                      id="home-plant-search"
                      type="search"
                      role="combobox"
                      aria-label="Search plants by name"
                      aria-expanded={showOptions}
                      aria-autocomplete="list"
                      aria-controls={showOptions ? listboxId : undefined}
                      aria-activedescendant={activePlant ? 'home-search-option-' + activePlant.id : undefined}
                      placeholder="Search by plant name"
                      className="h-[50px] w-full rounded-full border border-[#d8dfd2] bg-white pl-11 pr-12 text-base shadow-[0_5px_16px_#3030150d] outline-none disabled:cursor-wait disabled:opacity-60 placeholder:text-[#596d63] focus:ring-2 focus:ring-[#50734f]"
                      enterKeyHint="search"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value);
                        if (!event.target.value.trim()) setSuggestedTerm('');
                        setActiveIndex(-1);
                        setIsOpen(true);
                      }}
                      onFocus={() => setIsOpen(true)}
                      onClick={() => setIsOpen(true)}
                      onKeyDown={handleSearchInputKeyDown}
                    />
                    <button
                      type="button"
                      ref={searchButtonRef}
                      disabled={pending}
                      aria-label="Search"
                      onClick={submitSearch}
                      className="absolute right-[3px] top-[3px] grid size-11 place-items-center rounded-full focus-visible:outline-2"
                    >
                      <span className="grid size-9 place-items-center rounded-full bg-[#193c31] text-white hover:bg-[#366247]">
                        <ArrowRight className="size-5" />
                      </span>
                    </button>
                  </div>
                  {isMobileSearchModeOpen && (
                    <button
                      type="button"
                      aria-label="Close search"
                      onClick={dismissSearch}
                      className="grid size-11 place-items-center rounded-full border border-stone-300"
                    >
                      <X className="size-5" />
                    </button>
                  )}
                </div>
                {isOpen && (
                  <div
                    ref={resultsRef}
                    onScroll={() => {
                      if (activePlant && !activeOptionVisible()) setActiveIndex(-1);
                    }}
                    className={
                      isMobileSearchModeOpen
                        ? 'mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl bg-white'
                        : 'absolute inset-x-0 top-full mt-2 max-h-[min(22rem,42svh)] overflow-y-auto overscroll-contain rounded-2xl border border-stone-200 bg-white shadow-xl'
                    }
                  >
                    {isDataLoading || isSearchLoading ? (
                      <p role="status" className="flex items-center justify-center gap-2 p-6 text-sm">
                        <Loader2 className="size-4 animate-spin" />
                        {isDataLoading ? 'Loading plants…' : 'Searching…'}
                      </p>
                    ) : error ? (
                      <div role="alert" className="p-6 text-center text-sm">
                        <p>Unable to load plants.</p>
                        <button
                          type="button"
                          onClick={() => void fetchPlants()}
                          className="mt-2 min-h-11 rounded-full border px-5"
                        >
                          Retry
                        </button>
                      </div>
                    ) : !plants.length ? (
                      <p role="status" className="p-6 text-center text-sm">No plants available right now.</p>
                    ) : !matches.length ? (
                      <SearchRecovery suggestions={suggestions} onSuggestion={applySuggestion} />
                    ) : (
                      <>
                        <p role="status" className="px-5 pt-4 pb-1 text-sm font-medium text-moss">
                          {!hasQuery ? 'Quick suggestions' : matches.length === 1
                            ? '1 match. Select the plant to view its profile.'
                            : `${matches.length} matches. ${COMPARE_PLANTS}`}
                          <RubberPlantNotice query={deferredQuery} />
                        </p>
                        <ul id={listboxId} className="divide-y divide-stone-100" role="listbox" aria-label="Plant search results">
                          {matches.map(({ plant, alias }, index) => {
                            const displaySafetyStatus = getDisplaySafetyStatus(plant);
                            const isEvidenceIncomplete = hasIncompleteEvidence(plant);
                            const isActiveOption = activeIndex === index;
                            return (
                              <li
                                key={plant.id}
                                id={`home-search-option-${plant.id}`}
                                role="option"
                                aria-selected={isActiveOption}
                              >
                                <button
                                  type="button"
                                  className={`relative min-h-20 sm:min-h-24 w-full cursor-pointer px-4 sm:px-6 py-3 sm:py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-inset ${
                                    isActiveOption ? 'bg-emerald-50/70' : 'hover:bg-stone-50'
                                  }`}
                                  tabIndex={-1}
                                  onClick={() => handleSelectPlant(plant)}
                                >
                                  <span className="flex items-center gap-3 sm:gap-4">
                                    <PlantImage
                                      src={plant.primary_image_url}
                                      alt={`${plant.common_name} photo`}
                                      status={displaySafetyStatus}
                                      width={48}
                                      height={48}
                                      loading={index === 0 ? 'eager' : 'lazy'}
                                      className="border border-stone-200 rounded-lg w-10 h-10 sm:w-12 sm:h-12 shrink-0"
                                      imageClassName="h-full w-full object-cover"
                                    />
                                    <span className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center">
                                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                                        <span className="block font-medium text-slate-900 text-base sm:text-[1.15rem] leading-tight">
                                          {plant.common_name}
                                        </span>
                                        <span className="block text-slate-500 text-xs sm:text-sm italic mt-0.5">
                                          {plant.scientific_name}
                                        </span>
                                        <MatchAlias alias={alias} />
                                        {isEvidenceIncomplete ? (
                                          <span className="block mt-1 text-amber-700 text-[10px] sm:text-xs">
                                            Evidence incomplete
                                          </span>
                                        ) : null}
                                      </span>
                                      <SafetyBadge status={displaySafetyStatus} compact className="shrink-0" />
                                    </span>
                                    {pending && navigatingId === plant.id && (
                                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10">
                                        <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 animate-spin" />
                                      </div>
                                    )}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </section>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-medium sm:text-sm">
              <ShieldCheck aria-hidden="true" className="size-4 shrink-0" /> Safety information with veterinary sources
            </p>
          </div>
        </div>
        {!error && (isDataLoading || plants.length > 0) ? (
          <section inert={isMobileSearchModeOpen} className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-medium tracking-tight sm:text-4xl">Popular plants</h2>
              <button
                type="button"
                disabled={pending}
                onClick={browsePlants}
                className="inline-flex min-h-11 items-center gap-1 text-sm hover:underline"
              >
                View all {navigatingToDirectory ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              </button>
            </div>
            <div className="gap-4 sm:gap-5 grid grid-cols-2 lg:grid-cols-4">
              {isDataLoading
                ? Array.from({ length: 4 }).map((_, i) => <SkeletonPopularCard key={`pop-skel-${i}`} />)
                : popularPlants.map((plant, index) => {
                    const displaySafetyStatus = getDisplaySafetyStatus(plant);
                    return (
                      <button
                        key={plant.id}
                        type="button"
                        disabled={pending}
                        onClick={() => handleSelectPlant(plant)}
                        className="group relative flex flex-col bg-white/95 hover:bg-white shadow-sm hover:shadow-stone-200/60 hover:shadow-xl p-4 sm:p-5 border border-stone-200/80 hover:border-emerald-300/80 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 text-left motion-safe:active:scale-[0.98] transition-all motion-safe:lg:hover:-translate-y-1.5 motion-safe:hover:-translate-y-1 animate-fade-up-stagger motion-reduce:animate-none duration-300 cursor-pointer overflow-hidden"
                        style={{ animationDelay: `${index * 80}ms` }}
                      >
                        {pending && navigatingId === plant.id && (
                          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-3xl">
                            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                          </div>
                        )}
                        <PlantImage
                          src={plant.primary_image_url}
                          alt={`${plant.common_name} photo`}
                          status={displaySafetyStatus}
                          width={200}
                          height={160}
                          loading="lazy"
                          className="shadow-inner mb-3 rounded-[1.25rem] w-full h-32 sm:h-40"
                          imageClassName="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.05]"
                        />
                        <span className="font-medium text-slate-900 sm:text-[1.1rem] text-base truncate tracking-tight">
                          {plant.common_name}
                        </span>
                        <span className="mt-1 text-[13px] text-slate-500 truncate italic">{plant.scientific_name}</span>
                        <SafetyBadge status={displaySafetyStatus} className="self-start mt-3" compact />
                        {hasIncompleteEvidence(plant) && (
                          <span className="mt-1 text-xs text-amber-800">Evidence incomplete</span>
                        )}
                      </button>
                    );
                  })}
            </div>
          </section>
        ) : null}
      </main>
      <div inert={isMobileSearchModeOpen}>
        <SiteFooter showRequest={!isOpen || !plants.length || matches.length > 0} />
      </div>
    </div>
  );
}
