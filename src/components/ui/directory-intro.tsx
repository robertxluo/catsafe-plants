import { useLayoutEffect } from 'react';
import { consumeDirectoryStart } from '@/src/lib/plant-detail-navigation';
import { Skeleton, SkeletonCard } from './skeleton';

export function DirectoryIntro() {
  useLayoutEffect(() => {
    if (consumeDirectoryStart()) window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <header className="mb-6 text-center sm:mb-9">
      <h1
        tabIndex={-1}
        className="font-display text-[clamp(2.5rem,12vw,3rem)] font-[470] tracking-[-0.055em] sm:text-7xl"
      >
        Plant <em className="font-serif font-normal text-moss">directory</em>
      </h1>
      <p className="mt-2 text-sm text-moss sm:text-base">Explore plants by name, cat safety or flower color.</p>
    </header>
  );
}

export function DirectorySkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading plants…</span>
      <div className="botanical-card mb-5 rounded-3xl p-4 sm:p-6">
        <Skeleton className="mx-auto h-12 max-w-xl rounded-full" />
        <Skeleton className="mt-5 h-11 md:h-24" />
      </div>
      {/* Skeleton result count */}
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-4 w-24 rounded-lg" />
          <Skeleton className="mt-1.5 h-3 w-56 rounded-lg" />
        </div>
      </div>

      {/* Skeleton card grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={`dir-skel-${i}`} />
        ))}
      </section>
    </div>
  );
}
