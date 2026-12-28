import { expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import HowItWorks from '../app/how-it-works/page';
import { PlantEvidence } from './plant-evidence';
import { plants } from '../lib/plants';
import { corrections, makeDraft } from '../lib/corrections';

vi.mock('../lib/corrections', async importOriginal => ({
  ...await importOriginal<typeof import('../lib/corrections')>(), corrections: [],
}));

it('keeps reports private until a verified correction is entered separately', () => {
  const profile = () => renderToStaticMarkup(<PlantEvidence plant={plants[0]} gallery={[]} index={0} />);
  const history = () => renderToStaticMarkup(<HowItWorks />);
  const report = makeDraft({ id: plants[0].id, name: 'Lily', category: 'Photo', description: 'private detail', source: '' });
  expect(report.text).toContain('private detail');
  expect(history()).toContain('No corrections have been published');
  expect(profile()).not.toContain('#corrections');
  corrections.push({ id: plants[0].id, name: 'Lily', published: '2026-12-28', change: 'Fixture credit fixed', source: 'https://example.org/credit' });
  expect(profile()).toContain('/how-it-works#corrections');
  expect(history()).toContain('Fixture credit fixed');
  expect(history()).toContain('https://example.org/credit');
  expect(history()).not.toContain('private detail');
});
