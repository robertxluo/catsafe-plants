import records from './plant-reviews.json';
import type { Plant, DisplayStatus } from './plants';

// Only the original Phase 2B records share a review date.
const originalReviewDate = '2026-12-28';

interface Review {
  name: string;
  scientific: string;
  stored: string;
  decision: string;
  display?: string;
  reviewedOn?: string;
  source_name?: string;
  source_url?: string;
  aliases: string[];
  terms: string[];
}

const reviews = new Map<string, Review>(Object.entries(records));

function identity(plant: Plant) {
  const review = reviews.get(plant.id);
  if (!review || !plant.common_name || review.scientific !== plant.scientific_name ||
      (plant.common_name !== review.name && plant.common_name !== review.display)) return;
  return review;
}

export function reviewedEvidence(plant: Plant) {
  const review = identity(plant);
  const citation = plant.citations?.[0];
  if (!review || review.stored !== plant.safety_status || !Array.isArray(plant.citations) || plant.citations.length !== 1 ||
      citation?.source_name !== (review.source_name ?? 'ASPCA Animal Poison Control - ' + review.name) ||
      citation.source_url !== (review.source_url ?? 'https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/' + plant.id)) return;
  if (review.source_url && !review.reviewedOn) return;
  return { ...review, reviewedOn: review.reviewedOn ?? originalReviewDate };
}

export function reviewedStatus(plant: Plant): DisplayStatus {
  const review = reviewedEvidence(plant);
  if (review?.decision === 'toxic') return 'toxic';
  return review?.decision === plant.safety_status ? plant.safety_status : 'unknown';
}

// Rebuild approved names from the review even when reading a legacy cache.
export function withReviewedNames(plant: Plant): Plant {
  const review = identity(plant);
  return {
    ...plant,
    common_name: review?.display ?? plant.common_name,
    aka_names: review?.aliases ?? [],
    search_terms: review?.terms ?? [],
  };
}
