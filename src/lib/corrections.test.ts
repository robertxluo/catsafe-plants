import { expect, it } from 'vitest';
import { categories, inbox, makeDraft } from './corrections';

const base = { id: 'lily', name: 'Líly & Rose', description: 'A&B?\nBcc: hidden@example.org', source: 'https://example.org/?a=1&b=2' };
it.each(categories)('encodes %s without creating extra headers', category => {
  const draft = makeDraft({ ...base, category, image: { url: '/photo.jpg?private=yes', position: 2, total: 3 } });
  const link = new URL(draft.href!);
  expect(link.pathname).toBe(inbox);
  expect([...link.searchParams.keys()]).toEqual(['subject', 'body']);
  expect(link.searchParams.get('subject')).toBe('Cat Scout correction — ' + category);
  expect(link.searchParams.get('body')).toContain(base.name);
  expect(link.searchParams.get('body')).toContain(base.source);
  expect(draft.text).not.toContain('private');
  expect(draft.text.includes('Photo 2 of 3 — /photo.jpg')).toBe(category === 'Photo');
});
it('falls back to plain text and handles absent images', () => {
  const draft = makeDraft({ ...base, category: 'Photo', description: '猫'.repeat(800) });
  expect(draft.text).toContain('No photo selected');
  expect(draft.text).toContain('猫'.repeat(800));
  expect(draft.href).toBeNull();
});
it.each(['javascript:x', 'relative', 'https://user:password@example.com', 'https://bad\nsite'])('rejects %s', source => {
  expect(makeDraft({ ...base, category: 'Photo', source })).toMatchObject({ invalid: true, href: null });
});
