export interface Correction {
  id: string;
  name: string;
  published: string;
  change: string;
  source: string;
}

// Only verified, published changes belong here. Reports never feed this list.
export const corrections: Correction[] = [
  {
    id: 'sunflower',
    name: 'Swamp Sunflower',
    published: '2026-12-28',
    change: 'We replaced the photos on this profile because the cover showed Common Sunflower. The gallery now shows Swamp Sunflower (Helianthus angustifolius).',
    source: '/plant-photos/credits.html#sunflower',
  },
];

export const inbox = 'robertluo.dev@gmail.com';
export const categories = ['Name or alias', 'Safety or source', 'Photo'] as const;
export type Category = typeof categories[number];

interface Report {
  id: string;
  name: string;
  category: Category;
  description: string;
  source: string;
  image?: { url: string; position: number; total: number };
}

function validLink(value: string) {
  try {
    const url = new URL(value);
    return /^https?:\/\//i.test(value) && !/\s/.test(value) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function makeDraft({ id, name, category, description, source, image }: Report) {
  const link = source.trim();
  const invalid = Boolean(link && !validLink(link));
  const clean = (text: string) => text.replace(/[\r\n]+/g, ' ').trim();
  const subject = 'Cat Scout correction — ' + category;
  const body = [
    clean(name) + ' (' + clean(id) + ')',
    'https://catsafe.robertluo.dev/plants/' + encodeURIComponent(id),
    category,
    ...(category === 'Photo' ? [image
      ? `Photo ${image.position} of ${image.total} — ${clean(image.url.split(/[?#]/)[0])}`
      : 'No photo selected'] : []),
    '',
    description.trim(),
    ...(link && !invalid ? ['', link] : []),
  ].join('\r\n');
  const url = 'mailto:' + inbox + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  return { invalid, text: subject + '\n\n' + body, href: invalid || url.length > 1800 ? null : url };
}
