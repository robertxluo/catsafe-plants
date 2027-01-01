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
  const swamp = { id: 'sunflower', name: 'Swamp Sunflower' };
  const profile = (id: string) => renderToStaticMarkup(
    <PlantEvidence plant={{ ...plants[0], id }} gallery={[]} index={0} />
  );
  const history = () => renderToStaticMarkup(<HowItWorks />);
  const report = makeDraft({ ...swamp, category: 'Photo', description: 'private detail', source: '' });
  expect(report.text).toContain('private detail');
  expect(history()).toContain('No corrections have been published');
  expect(profile('sunflower')).not.toContain('#corrections');
  corrections.push({ ...swamp, published: '2000-01-01', change: 'Fixture credit fixed', source: 'https://example.org/credit' });
  expect(profile('sunflower')).toContain('/how-it-works#corrections');
  expect(profile('common-sunflower')).not.toContain('#corrections');
  const published = history();
  expect(published).toContain('href="/plants/sunflower"');
  expect(published).toContain('Swamp Sunflower');
  expect(published).toContain('2000-01-01');
  expect(published).not.toContain('No corrections have been published');
  expect(published).toContain('Fixture credit fixed');
  expect(published).toContain('https://example.org/credit');
  expect(published).not.toContain('private detail');
});
