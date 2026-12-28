import { describe, expect, it } from 'vitest';
import {
  buildDirectoryHref,
  buildPlantDetailHref,
  consumeDirectoryStart,
  getDirectoryPosition,
  sanitizeReturnTo,
  setDirectoryPosition,
} from './plant-detail-navigation';

describe('directory browsing', () => {
  it('resets a fresh visit once without consuming a saved card on a return visit', () => {
    const card = { url: '/plants', card: 'plant-10', cardTop: 85, filtersOpen: true };
    setDirectoryPosition(card);
    expect(consumeDirectoryStart()).toBe(false);
    expect(getDirectoryPosition()).toEqual(card);

    setDirectoryPosition('top');
    expect(getDirectoryPosition()).toBeNull();
    expect(consumeDirectoryStart()).toBe(true);
    expect(consumeDirectoryStart()).toBe(false);
  });

  it('returns from a profile to the exact search, filters and page', () => {
    const directory = buildDirectoryHref('?safety=safe_only&color=pink&q=Rose+%26+Lily', 'page', '2');
    expect(directory).toBe('/plants?safety=safe_only&color=pink&q=Rose+%26+Lily&page=2');
    const detail = new URL(buildPlantDetailHref('rose', directory), 'http://localhost');
    expect(sanitizeReturnTo(detail.searchParams.get('returnTo'))).toBe(directory);
  });

  it('resets pagination without dropping other filters or treating a query as a filter', () => {
    expect(buildDirectoryHref('?page=3&safety=toxic_only', 'q', 'all')).toBe('/plants?safety=toxic_only&q=all');
    expect(buildDirectoryHref('?color=red&page=2&q=fern', 'color', 'all')).toBe('/plants?q=fern');
    expect(buildDirectoryHref('?q=fern&page=2', 'q', '')).toBe('/plants');
    expect(buildDirectoryHref('?page=2', 'page', '1')).toBe('/plants');
  });

  it('reveals all matches at page one with the original search spelling', () => {
    expect(buildDirectoryHref('', 'q', "Devil's Ivy")).toBe('/plants?q=Devil%27s+Ivy');
  });

  it('falls back to the directory for an unrelated return destination', () => {
    expect(sanitizeReturnTo('//example.com/plants')).toBe('/plants');
    expect(sanitizeReturnTo('/other')).toBe('/plants');
  });
});
