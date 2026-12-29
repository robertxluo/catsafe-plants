import { normalizePlantName } from '@/src/lib/plant-search';
import { PLANT_REQUEST_HREF } from './site-footer';

interface SearchRecoveryProps {
  suggestions: string[];
  onSuggestion: (term: string) => void;
}

export function SearchRecovery({ suggestions, onSuggestion }: SearchRecoveryProps) {
  return (
    <div className="px-5 py-5 text-center text-sm text-scout">
      <div role="status">
        <p className="font-semibold">No plants found for that name</p>
        <p className="mx-auto mt-1 max-w-sm text-moss">
          We can’t confirm safety for this name.{' '}
          {suggestions.length ? 'Check the spelling below.' : 'Try a different spelling or botanical name.'}
        </p>
      </div>
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {suggestions.map((term) => (
            <button
              key={term}
              type="button"
              className="min-h-11 cursor-pointer rounded-full bg-scout px-4 py-2 font-medium text-white [overflow-wrap:anywhere] hover:bg-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-scout"
              onClick={() => onSuggestion(term)}
            >
              Search for “{term}”
            </button>
          ))}
        </div>
      )}
      <a className="mt-1 inline-flex min-h-11 items-center font-medium underline underline-offset-4" href={PLANT_REQUEST_HREF}>
        Request a plant
      </a>
    </div>
  );
}

export function MatchAlias({ alias }: { alias?: string }) {
  if (!alias) return null;
  return <span className="mt-1 block text-xs text-moss sm:text-sm">Also known as {alias}</span>;
}

export const COMPARE_PLANTS = 'Compare photos and botanical names before choosing a plant.';

export function RubberPlantNotice({ query }: { query: string }) {
  if (!['rubber', 'rubber plant'].includes(normalizePlantName(query))) return null;
  return (
    <span className="mt-1 block text-sm text-amber-900">
      Baby Rubber Plant is a different species from Rubber Tree (Ficus elastica). We haven’t confirmed a safety label for Rubber Tree.
    </span>
  );
}
