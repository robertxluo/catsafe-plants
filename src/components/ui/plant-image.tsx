'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Leaf } from 'lucide-react';
import type { DisplayStatus } from '@/src/lib/plants';
import { getStatusColor } from '@/src/lib/plants';

// Keep the bloom or canopy visible in both 4:3 cards and square galleries.
const photoPositions = new Map([
  ['/plant-photos/aloe/2.webp', '50% 65%'],
  ['/plant-photos/calla-lily/trumpets.webp', '50% 30%'],
  ['/plant-photos/common-sunflower/sunfola.jpg', '50% 32%'],
  ['/plant-photos/lily/3.webp', '50% 27%'],
  ['/plant-photos/madagascar-dragon-tree/1.webp', '50% 12%'],
  ['/plant-photos/money-tree/tree.webp', '50% 28%'],
  ['/plant-photos/money-tree/3.webp', '50% 12%'],
  ['/plant-photos/parlor-palm/2.webp', '50% 15%'],
  ['/plant-photos/peace-lily/1.webp', '50% 24%'],
  ['/plant-photos/snake-plant/3.webp', '50% 12%'],
  ['/plant-photos/tulip/1.webp', '50% 22%'],
  ['/plant-photos/yucca/2.webp', '50% 79%'],
]);

interface PlantImageProps {
  src: string | null;
  alt: string;
  status: DisplayStatus;
  fallbackLabel?: string;
  className?: string;
  imageClassName?: string;
  placeholderTestId?: string;
  width: number;
  height: number;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  priority?: boolean;
}

export function PlantImage({
  src,
  alt,
  status,
  fallbackLabel,
  className = '',
  imageClassName = '',
  placeholderTestId,
  width,
  height,
  loading,
  fetchPriority,
  sizes,
  priority,
}: PlantImageProps) {
  const [failed, setFailed] = useState(false);
  const color = getStatusColor(status);

  const showFallback = !src || failed;

  return (
    <div className={`relative overflow-hidden ${className}`.trim()}>
      {showFallback ? (
        <div
          className={`flex h-full w-full items-center justify-center ${color.bg}`}
          data-testid={placeholderTestId}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-1.5">
            <Leaf className={`w-8 h-8 ${color.text} opacity-70`} />
            {fallbackLabel ? <span className={`text-[11px] ${color.text} opacity-80`}>{fallbackLabel}</span> : null}
          </div>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={imageClassName}
          style={{ objectPosition: photoPositions.get(src) }}
          loading={loading}
          fetchPriority={fetchPriority}
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
