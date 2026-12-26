'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { DetailView } from '@/src/components/detail-view';
import {
  buildPlantDetailHref,
  getBackLabelForReturnTo,
  sanitizeReturnTo,
  setDirectoryPosition,
} from '@/src/lib/plant-detail-navigation';

export default function PlantDetailPage() {
  const params = useParams<{ id: string | string[] }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const plantId = Array.isArray(params.id) ? params.id[0] : params.id;
  const returnTo = sanitizeReturnTo(searchParams.get('returnTo'));
  const backLabel = getBackLabelForReturnTo(returnTo);

  function browsePlants() {
    setDirectoryPosition('top');
    router.push('/plants');
  }

  return (
    <DetailView
      plantId={plantId ?? ''}
      onBack={() => router.push(returnTo)}
      onGoHome={() => router.push('/')}
      onGoDirectory={returnTo === '/' ? browsePlants : undefined}
      onSelectPlant={(id) => router.push(buildPlantDetailHref(id, returnTo))}
      backLabel={backLabel}
    />
  );
}
