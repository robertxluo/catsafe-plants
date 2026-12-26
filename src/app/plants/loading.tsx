'use client';

import { useRouter } from 'next/navigation';
import { SiteHeader } from '@/src/components/ui/site-header';
import { SiteFooter } from '@/src/components/ui/site-footer';
import { DirectoryIntro, DirectorySkeleton } from '@/src/components/ui/directory-intro';

export default function PlantsDirectoryLoading() {
  const router = useRouter();

  return (
    <div className="scout-page relative min-h-screen overflow-hidden">
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader onGoHome={() => router.push('/')} />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-9">
          {/* Page header */}
          <DirectoryIntro />
          <DirectorySkeleton />
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
