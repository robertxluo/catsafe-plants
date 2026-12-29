import Link from 'next/link';
import { ScoutBrand } from '@/src/components/ui/scout-brand';
import { SiteFooter } from '@/src/components/ui/site-footer';
import { UrgentHelpButton } from '@/src/components/ui/urgent-help';
import { SafetyBadge } from '@/src/components/ui/safety-badge';
import { corrections } from '@/src/lib/corrections';

export const metadata = { title: 'How Cat Scout works | Cat Scout' };

const labels = [
  ['non_toxic', 'Listed as non-toxic to cats for the botanical identity shown. This isn’t a guarantee that eating it will be harmless.'],
  ['mildly_toxic', 'A source specifically includes cats in its mild rating.'],
  ['highly_toxic', 'Evidence shows the potential for serious harm to cats.'],
  ['toxic', 'Toxicity is confirmed for cats. A mild or high rating hasn’t been established in our review.'],
  ['unknown', 'Evidence is incomplete, conflicting or doesn’t match the record. We exclude these plants from safe suggestions and both safety filters.'],
] as const;

const heading = 'font-display text-3xl font-medium tracking-tight text-scout';
const link = 'font-medium text-scout underline underline-offset-4';

export default function HowItWorks() {
  return (
    <div className="scout-page min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" aria-label="Cat Scout home"><ScoutBrand compact /></Link>
        <UrgentHelpButton />
      </header>
      <main className="mx-auto max-w-3xl space-y-8 px-5 pt-6 leading-relaxed text-moss sm:px-8 sm:pt-12">
        <h1 className="font-display text-5xl font-medium tracking-tight text-scout sm:text-6xl">How Cat Scout works</h1>
        <section className="space-y-3">
          <h2 className={heading}>Why I built Cat Scout</h2>
          <p>Hi, I’m Rob, a cat lover and a developer who loves building beautiful websites.</p>
          <p>I built Cat Scout for a simple question that can be surprisingly hard to answer. Can I bring this plant home to my cat?</p>
          <p>Take “lily.” A <Link className={link} href="/plants/lily">true lily</Link> and a <Link className={link} href="/plants/peace-lily">peace lily</Link> share a word, but they don’t carry the same risk. Check the botanical name as well as the photos before choosing a plant.</p>
          <div className="flex flex-wrap gap-x-6">
            <Link className={link} href="/plants">Browse plants</Link>
            <a className={link} href="#corrections">Published corrections</a>
          </div>
        </section>
        <section className="space-y-3">
          <h2 className={heading}>How I check the evidence</h2>
          <p>I maintain Cat Scout. AI helps compare names, sources and labels. I decide what gets published. These checks don’t replace veterinary advice.</p>
          <p>Each review starts with the botanical identity and a cat-specific reference from the ASPCA or another veterinary source. Veterinary toxicology, government and university sources help check the severity separately. Botanical references help with names. You can see the review date and supporting links under Evidence on each reviewed profile.</p>
        </section>
        <section className="botanical-card rounded-3xl p-5 sm:p-7">
          <h2 className={heading}>What the labels mean</h2>
          <dl className="mt-3 divide-y divide-stone-200">
            {labels.map(([status, text]) => (
              <div key={status} className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
                <dt><SafetyBadge status={status} /></dt>
                <dd className="text-sm leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="space-y-3">
          <h2 className={heading}>Spotted a mistake?</h2>
          <p>Choose <strong>Report a correction</strong> under Evidence on the plant’s page. For a photo, select it first. You can add a source and review the email before sending. I check the report against the references or photo credits before publishing a verified change. Reports and contact details stay out of the public log.</p>
          <p>Cat Scout may earn a commission from Amazon affiliate links. Shopping links aren’t evidence for a safety label.</p>
        </section>
        <section id="corrections" className="scroll-mt-6 space-y-3">
          <h2 className={heading}>Published corrections</h2>
          {!corrections.length && <p>No corrections have been published yet.</p>}
          {corrections.map(entry => (
            <article key={entry.id + entry.published}>
              <time>{entry.published}</time> · <a className={link} href={'/plants/' + entry.id}>{entry.name}</a>
              <p>{entry.change} <a className={link} href={entry.source}>Source</a></p>
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
