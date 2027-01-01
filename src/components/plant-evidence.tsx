import Link from 'next/link';
import { corrections } from '@/src/lib/corrections';
import { reviewedEvidence } from '@/src/lib/evidence';
import { clinicalDetailNotice, getDisplaySafetyStatus, isToxicStatus, type Plant } from '@/src/lib/plants';
import { ReportCorrection } from './report-correction';

const fda = 'https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination';
const davis = 'https://ccah.vetmed.ucdavis.edu/cats/cat-health';
const aspca = 'https://www.aspca.org/news/houseplant-safe-your-pets';
const supporting = new Map<string, string[][]>([
  ['common-sunflower', [['Veterinary Poisons Information Service · Pet household guidance', 'https://www.vpisglobal.com/wp-content/uploads/2024/07/Pet-safe-plants-version-1.pdf#page=4']]],
  ['daylily', [['FDA · Kidney risk in cats', fda]]],
  ['lily-of-the-valley', [['FDA · Heart rhythm risk', fda]]],
  ['calla-lily', [['FDA · How calla lilies differ from true lilies', fda]]],
  ['lily', [['FDA · Severe risk for cats exposed to true lilies', fda]]],
  ['golden-pothos', [['ASPCA · Severity discussed for pets as a group', aspca]]],
  ['amaryllis', [['Pet Poison Helpline · Group-level risk', 'https://www.petpoisonhelpline.com/poison/amaryllis/']]],
  ['kalanchoe', [['Pet Poison Helpline · Group-level risk', 'https://www.petpoisonhelpline.com/poison/kalanchoe/']]],
  ['dracaena', [['ASPCA · Moderate category for pets', aspca]]],
  ['jade-plant', [['ASPCA · Moderate category for pets', aspca]]],
  ['spider-plant', [
    ['ASPCA · Older guidance describes toxicity', aspca],
    ['ASPCA · Newer guidance supports the species listing', 'https://www.aspca.org/news/do-you-know-which-flowers-and-plants-are-toxic-pets-our-experts-explain'],
  ]],
  ['peruvian-lily', [
    ['FDA · Risk after large exposures', fda],
    ['Pet Poison Helpline · Irritation risk', 'https://www.petpoisonhelpline.com/poison/peruvian-lily/'],
  ]],
  ['cyclamen', [['UC Davis · Serious effects in cats for some species', davis],
    ['UC Davis · Veterinary garden', 'https://www.vetmed.ucdavis.edu/toxic-plant-garden']]],
  ['daffodil', [['UC Davis · Serious effects', davis], ['Published case in a cat', 'https://pubmed.ncbi.nlm.nih.gov/15072199/']]],
  ['chrysanthemum', [['ASPCApro · Mild rating includes cats', 'https://www.aspcapro.org/resource/hazardous-or-harmless-discover-which-fall-plants-are-toxic-pets']]],
]);

function explanation(plant: Plant) {
  if (!reviewedEvidence(plant)) return 'The plant identity, classification or source could not be matched to a completed review. Use caution.';
  if (plant.id === 'common-sunflower') {
    return 'Comal Pet Hospital lists this species as non-toxic to cats. Eating plant material can still cause digestive upset. Check the botanical name to distinguish it from Swamp Sunflower.';
  }
  if (plant.id === 'daylily') return 'The ASPCA and FDA identify a risk of kidney failure in cats from daylilies. These are distinct from true lilies.';
  if (plant.id === 'lily-of-the-valley') return 'The ASPCA confirms toxicity to cats. The FDA describes a risk of life-threatening changes in heart rhythm.';
  switch (getDisplaySafetyStatus(plant)) {
    case 'unknown':
      return 'The available evidence does not support a clear rating for this plant. Use caution.';
    case 'toxic':
      return 'The ASPCA identifies this plant as toxic to cats. The evidence we reviewed doesn’t establish a mild or high rating specifically for cats.';
    case 'non_toxic':
      if (plant.id === 'spider-plant') {
        return 'We follow the ASPCA’s species listing and 2026 guide, which classify Spider Plant as non-toxic to cats. An older article called it mildly toxic. Chewing the leaves can still cause stomach upset.';
      }
      if (plant.id === 'peruvian-lily') {
        return 'The ASPCA lists Alstroemeria as non-toxic to cats. The FDA and Pet Poison Helpline describe digestive irritation. Eating a large amount can cause vomiting or diarrhea. Check the botanical name carefully. True lilies (Lilium) and daylilies (Hemerocallis) can cause kidney failure in cats.';
      }
      return 'The ASPCA lists this botanical identity as non-toxic to cats. This doesn’t apply to every plant with a similar name.';
    case 'mildly_toxic':
      return 'The ASPCA confirms toxicity and its guidance includes cats in the mild rating.';
    case 'highly_toxic':
      return 'The ASPCA confirms toxicity. The additional evidence documents the potential for serious harm to cats. Outcomes can vary by exposure.';
  }
}

export function PlantEvidence({ plant, gallery, index }: { plant: Plant; gallery: string[]; index: number }) {
  const review = reviewedEvidence(plant);
  const notice = clinicalDetailNotice(plant);
  const references = review ? [
    [plant.citations[0].source_name, plant.citations[0].source_url],
    ...supporting.get(plant.id) ?? [],
  ] : [];
  return (
    <section id="evidence" tabIndex={-1} aria-labelledby="evidence-heading"
      className="botanical-card scroll-mt-5 rounded-[1.7rem] p-5 text-sm leading-relaxed text-moss focus:outline-2 focus:outline-offset-2 focus:outline-scout">
      <h2 id="evidence-heading" className="font-display text-3xl font-medium tracking-tight text-scout">Evidence</h2>
      {review && <p className="mt-1 text-xs">Sources checked <time dateTime={review.reviewedOn}>
        {new Date(review.reviewedOn).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}
      </time></p>}
      <p className="mt-3">{explanation(plant)}</p>
      {notice && isToxicStatus(getDisplaySafetyStatus(plant)) && <p className="mt-2">{notice}</p>}
      {references.length > 0 && <ul className="mt-4 space-y-2">
        {references.map(([name, url]) => (
          <li key={url} className="flex flex-col gap-2 rounded-2xl border border-stone-200 bg-white/80 p-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-scout">{name}</span>
            <a href={url} target="_blank" rel="noreferrer noopener" className="shrink-0 font-medium underline underline-offset-2">Open source</a>
          </li>
        ))}
      </ul>}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/how-it-works" className="underline underline-offset-4">How Cat Scout works</Link>
        {corrections.some(c => c.id === plant.id) && <Link className="underline" href="/how-it-works#corrections">Published corrections</Link>}
        <ReportCorrection key={plant.id} id={plant.id} name={plant.common_name} gallery={gallery} index={index} />
      </div>
    </section>
  );
}
