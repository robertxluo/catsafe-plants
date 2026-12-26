'use client';

import { type KeyboardEvent, type TouchEvent, useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import {
  AlertCircle,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HelpCircle,
  ShoppingCart,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { Plant, SafetyStatus } from '@/src/lib/plants';
import { getDisplaySafetyStatus, getSafetyHeading, getStatusColor, hasIncompleteEvidence } from '@/src/lib/plants';
import { loadPlants } from '@/src/lib/load-plants';
import { PlantImage } from '@/src/components/ui/plant-image';
import { SafetyBadge } from '@/src/components/ui/safety-badge';
import { ScrollToTop } from '@/src/components/ui/scroll-to-top';
import { SiteFooter } from '@/src/components/ui/site-footer';
import { SiteHeader } from '@/src/components/ui/site-header';
import { SkeletonDetailContent, Skeleton } from '@/src/components/ui/skeleton';

interface DetailViewProps {
  plantId: string;
  onBack: () => void;
  onSelectPlant: (id: string) => void;
  onGoHome?: () => void;
  onGoDirectory?: () => void;
  backLabel?: string;
}

function StatusIcon({ status }: { status: SafetyStatus }) {
  switch (status) {
    case 'non_toxic':
      return <ShieldCheck className="h-5 w-5" />;
    case 'mildly_toxic':
      return <AlertTriangle className="h-5 w-5" />;
    case 'highly_toxic':
      return <ShieldAlert className="h-5 w-5" />;
    case 'unknown':
      return <HelpCircle className="h-5 w-5" />;
  }
}

export function DetailView({
  plantId,
  onBack,
  onSelectPlant,
  onGoHome,
  onGoDirectory,
  backLabel = 'Back',
}: DetailViewProps) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const previousImageRef = useRef<HTMLButtonElement>(null);
  const nextImageRef = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [pending, startNavigation] = useTransition();
  const [selectedAlternative, setSelectedAlternative] = useState('');

  const goHome = onGoHome ?? (() => {});

  const fetchPlants = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const loadedPlants = await loadPlants(plantId);
      setPlants(loadedPlants);
    } catch (err) {
      setPlants([]);
      setError(err instanceof Error ? err.message : 'Unable to load plant data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [plantId]);

  useEffect(() => {
    void fetchPlants();
  }, [fetchPlants]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [plantId]);

  const plantsById = useMemo(() => new Map<string, Plant>(plants.map((item) => [item.id, item])), [plants]);
  const plant = plantsById.get(plantId);

  const alternatives = useMemo(() => {
    if (!plant) {
      return [];
    }

    // Get explicit alternatives from the plant's data
    const explicitPlants = plant.alternatives
      .map((id) => plantsById.get(id))
      .filter((item): item is Plant => item !== undefined && item.id !== plant.id);

    // Get all safe plants to use as padding
    const explicitIds = new Set(explicitPlants.map((p) => p.id));
    const randomSafePlants = plants.filter(
      (p) => getDisplaySafetyStatus(p) === 'non_toxic' && p.id !== plant.id && !explicitIds.has(p.id)
    );

    // Shuffle the safe pool
    const shuffledRandom = [...randomSafePlants].sort(() => 0.5 - Math.random());

    // Combine explicit options with random padding, slice exactly 6
    const combined = [...explicitPlants, ...shuffledRandom].slice(0, 6);

    // Shuffle the final 6 so explicit ones don't just sit at the very front
    return combined.sort(() => 0.5 - Math.random());
  }, [plant, plants, plantsById]);


  if (isLoading) {
    return (
      <div className="scout-page relative min-h-screen overflow-hidden">
        <div className="relative z-10 flex min-h-screen flex-col">
          <SiteHeader
            onGoHome={goHome}
            onGoDirectory={onGoDirectory}
            onGoBack={onBack}
            backLabel={backLabel}
          />
          <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9">
            {/* Skeleton header */}
            <header className="mb-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end animate-fade-up motion-reduce:animate-none">
              <div>
                <Skeleton className="h-3 w-36 rounded-lg" />
                <Skeleton className="mt-3 h-12 w-72 max-w-full rounded-xl sm:h-14" />
                <Skeleton className="mt-3 h-5 w-48 rounded-lg" />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Skeleton className="h-7 w-28 rounded-full" />
                </div>
              </div>
              <div className="botanical-card w-full max-w-sm rounded-[1.6rem] p-4">
                <Skeleton className="h-3 w-28 rounded-lg" />
                <Skeleton className="mt-3 h-4 w-full rounded-lg" />
                <Skeleton className="mt-1.5 h-4 w-3/4 rounded-lg" />
              </div>
            </header>

            {/* Skeleton content */}
            <SkeletonDetailContent />
          </main>
          <SiteFooter />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="scout-page relative min-h-screen overflow-hidden">
        <div className="relative z-10 flex min-h-screen flex-col">
          <SiteHeader
            onGoHome={goHome}
            onGoDirectory={onGoDirectory}
            onGoBack={onBack}
            backLabel={backLabel}
          />
          <main className="flex flex-1 items-center justify-center px-4 sm:px-6">
            <div role="alert" className="botanical-card-strong w-full max-w-md rounded-3xl border border-rose-200 p-6 text-center">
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
          </main>
          <SiteFooter />
        </div>
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="scout-page relative min-h-screen overflow-hidden">
        <div className="relative z-10 flex min-h-screen flex-col">
          <SiteHeader
            onGoHome={goHome}
            onGoDirectory={onGoDirectory}
            onGoBack={onBack}
            backLabel={backLabel}
          />
          <main className="flex flex-1 items-center justify-center px-4 sm:px-6">
            <div className="botanical-card-strong w-full max-w-lg rounded-3xl p-8 text-center">
              <p className="font-display text-3xl text-scout">Plant not found.</p>
              <p className="mt-2 text-sm text-moss">Try another search in the plant directory.</p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => startNavigation(onBack)}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-moss transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  {backLabel}
                </button>
                {onGoDirectory && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => startNavigation(onGoDirectory)}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-scout transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    Open Directory
                  </button>
                )}
              </div>
            </div>
          </main>
          <SiteFooter />
        </div>
      </div>
    );
  }

  const displaySafetyStatus = getDisplaySafetyStatus(plant);
  const color = getStatusColor(displaySafetyStatus);
  const alertColor = {
    non_toxic: { bg: 'bg-emerald-50', text: 'text-emerald-900', border: 'border-emerald-200' },
    mildly_toxic: { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200' },
    highly_toxic: { bg: 'bg-rose-50', text: 'text-rose-900', border: 'border-rose-200' },
    unknown: { bg: 'bg-slate-50', text: 'text-scout', border: 'border-slate-200' },
  }[displaySafetyStatus];
  const isToxic = displaySafetyStatus === 'mildly_toxic' || displaySafetyStatus === 'highly_toxic';
  const isEvidenceIncomplete = hasIncompleteEvidence(plant);
  const hasToxicDetailContent = Boolean(plant.symptoms || plant.toxic_parts);
  const galleryImages =
    plant.photo_urls.length > 0 ? plant.photo_urls : plant.primary_image_url ? [plant.primary_image_url] : [];
  const hasMultipleImages = galleryImages.length > 1;
  const isFirstImage = activeImageIndex === 0;
  const isLastImage = activeImageIndex === galleryImages.length - 1;

  const galleryImageTotal = Math.max(galleryImages.length, 1);

  // Move focus before the active arrow disappears at the end of the gallery.
  function goToPreviousImage() {
    if (activeImageIndex === 1 && document.activeElement === previousImageRef.current) {
      carouselRef.current?.focus({ preventScroll: true });
    }
    setActiveImageIndex((current) => Math.max(0, current - 1));
  }

  function goToNextImage() {
    if (activeImageIndex === galleryImages.length - 2 && document.activeElement === nextImageRef.current) {
      carouselRef.current?.focus({ preventScroll: true });
    }
    setActiveImageIndex((current) => Math.min(galleryImages.length - 1, current + 1));
  }

  function handleCarouselKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' && !isFirstImage) {
      event.preventDefault();
      goToPreviousImage();
    }

    if (event.key === 'ArrowRight' && !isLastImage) {
      event.preventDefault();
      goToNextImage();
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    swipeStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || !hasMultipleImages) return;
    const touch = event.changedTouches[0];
    const distance = start.x - touch.clientX;
    if (Math.abs(distance) < 40 || Math.abs(distance) < Math.abs(start.y - touch.clientY)) return;
    if (distance > 0) goToNextImage();
    else goToPreviousImage();
  }

  const amazonSearchTerm = encodeURIComponent(`live ${plant.common_name} plant`);
  const amazonAffiliateLink = `https://www.amazon.com/s?k=${amazonSearchTerm}&linkCode=ll2&tag=daemonisk-20&linkId=ebb772e877f6c2ba67f057735b747416&language=en_US&ref_=as_li_ss_tl`;

  return (
    <div className="scout-page relative min-h-screen overflow-hidden">
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader
          onGoHome={goHome}
          onGoDirectory={onGoDirectory}
          onGoBack={onBack}
          backLabel={backLabel}
        />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9">
          <header className="mb-7">
            <div>
              <p className="editorial-kicker text-[11px] font-semibold text-moss">Plant safety profile</p>
              <h1 tabIndex={-1} className="font-display mt-2 break-words text-5xl font-[470] tracking-[-0.05em] text-scout sm:text-7xl">
                {plant.common_name}
              </h1>
              <p className="font-serif text-xl italic text-moss sm:text-2xl">{plant.scientific_name}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <SafetyBadge status={displaySafetyStatus} />
                {isEvidenceIncomplete ? (
                  <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                    Evidence incomplete
                  </span>
                ) : null}
              </div>
              {plant.aka_names.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-moss">Also known as</span>
                  {plant.aka_names.map((name) => (
                    <span key={name} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-moss">
                      {name}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-8">
            <aside className="space-y-4">
              <div
                className="botanical-card-strong relative overflow-hidden touch-pan-y rounded-[1.8rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 animate-fade-up motion-reduce:animate-none"
                ref={carouselRef}
                role="group"
                tabIndex={hasMultipleImages ? 0 : undefined}
                onKeyDown={handleCarouselKeyDown}
                onTouchStart={handleTouchStart}
                onTouchCancel={() => { swipeStart.current = null; }}
                onTouchEnd={handleTouchEnd}
                aria-label={`${plant.common_name} image carousel`}
              >
                {galleryImages.length > 0 ? (
                  <div
                    className="flex transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${activeImageIndex * 100}%)` }}
                  >
                    {galleryImages.map((img, i) => (
                      <div aria-hidden={i !== activeImageIndex} key={`gallery-slide-${i}`} className="w-full shrink-0">
                        <PlantImage
                          src={img}
                          alt={`${plant.common_name} photo ${i + 1} of ${galleryImageTotal}`}
                          status={displaySafetyStatus}
                          fallbackLabel={plant.common_name}
                          width={900}
                          height={900}
                          loading={i === 0 ? 'eager' : 'lazy'}
                          fetchPriority={i === 0 ? 'high' : 'auto'}
                          priority={i === 0}
                          className="aspect-square w-full"
                          imageClassName="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <PlantImage
                    src={null}
                    alt={`${plant.common_name} photo`}
                    status={displaySafetyStatus}
                    fallbackLabel={plant.common_name}
                    width={900}
                    height={900}
                    loading="eager"
                    fetchPriority="high"
                    priority
                    className="aspect-square w-full"
                    imageClassName="h-full w-full object-cover"
                  />
                )}

                {hasMultipleImages && !isFirstImage ? (
                  <button
                    type="button"
                    ref={previousImageRef}
                    onClick={goToPreviousImage}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-900/50 text-white shadow-md transition-colors hover:bg-slate-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                ) : null}

                {hasMultipleImages && !isLastImage ? (
                  <button
                    type="button"
                    ref={nextImageRef}
                    onClick={goToNextImage}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-900/50 text-white shadow-md transition-colors hover:bg-slate-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                ) : null}

                {hasMultipleImages ? (
                  <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-scout/70 px-1">
                    {galleryImages.map((_, index) => (
                      <button
                        key={`gallery-dot-${index}`}
                        type="button"
                        aria-label={`Go to image ${index + 1}`}
                        aria-current={index === activeImageIndex ? 'true' : undefined}
                        onClick={() => setActiveImageIndex(index)}
                        className="grid size-9 place-items-center rounded-full"
                      >
                        <span className={`h-2 rounded-full transition-all duration-200 ${
                          index === activeImageIndex ? 'w-5 bg-white' : 'w-2 bg-white/60'
                        }`} />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {hasMultipleImages ? (
                <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                  {galleryImages.map((imageUrl, index) => (
                    <button
                      key={`gallery-thumbnail-${index}`}
                      type="button"
                      aria-label={`View thumbnail image ${index + 1}`}
                      aria-current={index === activeImageIndex ? 'true' : undefined}
                      onClick={() => setActiveImageIndex(index)}
                      className={`group relative aspect-square cursor-pointer overflow-hidden rounded-[1rem] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                        index === activeImageIndex
                          ? 'ring-2 ring-scout ring-offset-2 opacity-100'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <PlantImage
                        status={displaySafetyStatus}
                        src={imageUrl}
                        alt={`${plant.common_name} thumbnail ${index + 1}`}
                        width={120}
                        height={120}
                        className="h-full w-full"
                        imageClassName="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.02]"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="botanical-card-strong overflow-hidden rounded-[1.5rem] border border-stone-200">
                <div className="bg-white/75 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-moss">Shop</span>
                  </div>
                  <a
                    href={amazonAffiliateLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-scout px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-moss focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scout focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5"
                  >
                    <ShoppingCart className="-ml-1 h-4 w-4" />
                    Find {plant.common_name} on Amazon
                    <ExternalLink className="ml-auto h-4 w-4 text-white/80" />
                  </a>
                </div>
              </div>
             </aside>

            <section className="space-y-4 sm:space-y-5">
              <div className={`rounded-[1.8rem] border p-5 shadow-sm ${alertColor.bg} ${alertColor.border}`}>
                <div className="flex items-start gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white ${color.text} shadow-sm`}>
                    <StatusIcon status={displaySafetyStatus} />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${alertColor.text} opacity-80`}>
                      {getSafetyHeading(displaySafetyStatus)}
                    </p>
                    <p className={`mt-2 text-sm leading-relaxed ${alertColor.text}`}>
                      {displaySafetyStatus === 'non_toxic'
                        ? 'Considered non-toxic to cats, but supervision around new plants is still wise. Individual reactions can vary.'
                        : displaySafetyStatus === 'unknown'
                          ? isEvidenceIncomplete
                            ? 'Reliable toxicity evidence is incomplete. Treat safety as unknown and use caution.'
                            : 'Toxicity data is not yet available for this plant. Exercise caution.'
                          : 'This plant is associated with cat toxicity. Keep it out of reach or choose a safer substitute.'}
                    </p>
                  </div>
                </div>
              </div>

              {isToxic && hasToxicDetailContent ? (
                <section className="botanical-card overflow-hidden rounded-[1.7rem]">
                  <div className="p-5">
                    <h2 className="font-display text-3xl font-medium tracking-tight text-scout mb-4">Clinical Details</h2>
                    <div className="flex flex-col">
                      {plant.symptoms ? (
                        <div className={`py-4 ${plant.toxic_parts ? 'border-b border-stone-200/60' : ''} first:pt-0`}>
                          <div className="mb-2 flex items-center gap-2">
                            <Stethoscope className="h-4 w-4 text-rose-500" />
                            <h3 className="font-semibold text-scout text-sm">Symptoms</h3>
                          </div>
                          <p className="text-sm leading-relaxed text-moss">{plant.symptoms}</p>
                        </div>
                      ) : null}
                      {plant.toxic_parts ? (
                        <div className="py-4 last:pb-0">
                          <div className="mb-2 flex items-center gap-2">
                            <FlaskConical className="h-4 w-4 text-rose-500" />
                            <h3 className="font-semibold text-scout text-sm">Toxic Parts</h3>
                          </div>
                          <p className="text-sm leading-relaxed text-moss">{plant.toxic_parts}</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </section>
              ) : null}

              <section className="botanical-card rounded-[1.7rem] p-5">
                <h2 className="font-display text-3xl font-medium tracking-tight text-scout">Evidence</h2>
                <p className="mt-1 text-sm text-moss">Reference links used to support the current safety label.</p>
                {plant.citations.length > 0 ? (
                  <ul className="mt-4 space-y-3">
                    {plant.citations.map((citation) => (
                      <li
                        key={`${citation.source_name}-${citation.source_url}`}
                        className="flex flex-col gap-2 rounded-[1rem] border border-stone-200 bg-white/80 p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span className="text-sm font-medium text-scout">{citation.source_name}</span>
                        <a
                          href={citation.source_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="rounded-sm text-sm font-medium text-moss underline underline-offset-2 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                        >
                          Open source
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-moss">
                    We do not currently have a required source citation for this plant, so this record is considered incomplete.
                  </p>
                )}
              </section>

              <section className="rounded-xl bg-white/75 p-4">
                <p className="text-xs leading-relaxed text-moss">
                  <strong className="font-medium text-scout">Disclaimer:</strong> This information is for educational purposes only and is not a substitute for professional veterinary care. If your cat may have ingested a toxic plant, contact your veterinarian or an emergency animal poison service immediately.
                </p>
              </section>

              {alternatives.length > 0 ? (
                <section>
                  <div className="mb-3">
                    <p className="editorial-kicker text-[11px] font-semibold text-moss">
                      {isToxic ? 'Safer swap' : 'More options'}
                    </p>
                    <h2 className="font-display mt-1 text-3xl font-medium tracking-tight text-scout">
                      {isToxic ? 'Safe alternatives' : 'Other safe plants'}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {alternatives.map((alt) => {
                      const altDisplayStatus = getDisplaySafetyStatus(alt);
                      return (
                        <button
                          key={alt.id}
                          type="button"
                          disabled={pending}
                          aria-busy={pending && selectedAlternative === alt.id}
                          onClick={() => {
                            setSelectedAlternative(alt.id);
                            startNavigation(() => onSelectPlant(alt.id));
                          }}
                          className="group botanical-card-strong cursor-pointer rounded-[1.5rem] p-3 text-left transition-all duration-200 motion-safe:hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                        >
                          <PlantImage
                            src={alt.primary_image_url}
                            alt={`${alt.common_name} photo`}
                            status={altDisplayStatus}
                            width={320}
                            height={240}
                            loading="lazy"
                            className="mb-3 aspect-[4/3] w-full rounded-[1rem]"
                            imageClassName="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.03]"
                            placeholderTestId={`alternative-placeholder-${alt.id}`}
                          />
                          <div className="font-display text-lg font-medium text-scout">
                            {pending && selectedAlternative === alt.id && <Loader2 className="inline size-4 animate-spin" />}
                            {alt.common_name}
                          </div>
                          <div className="truncate text-xs italic text-moss">{alt.scientific_name}</div>
                          <SafetyBadge status={altDisplayStatus} className="mt-2" compact />
                        </button>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </section>
          </div>

          <ScrollToTop />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
