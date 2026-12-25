'use client';

import { useRouter } from 'next/navigation';
import { HomeView } from '@/src/components/home-view';
import { buildPlantDetailHref } from '@/src/lib/plant-detail-navigation';

export default function Home() {
  const router = useRouter();

  function navigateToPlant(id: string) {
    router.push(buildPlantDetailHref(id, '/'));
    // A smooth scroll can stop mid-animation when WebKit swaps routes.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  return <HomeView onSelectPlant={navigateToPlant} />;
}
