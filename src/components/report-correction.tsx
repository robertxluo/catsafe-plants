'use client';

import { useRef, useState } from 'react';
import { categories, inbox, makeDraft, type Category } from '@/src/lib/corrections';

interface Props {
  id: string;
  name: string;
  gallery: string[];
  index: number;
}

export function ReportCorrection({ id, name, gallery, index }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLTextAreaElement>(null);
  const [category, setCategory] = useState<Category>(categories[0]);
  const [description, setDescription] = useState('');
  const [source, setSource] = useState('');
  const [message, setMessage] = useState('');
  const [image, setImage] = useState<{ url: string; position: number; total: number }>();
  const draft = makeDraft({ id, name, category, description, source, image });
  const field = 'mt-1 block w-full rounded-xl border border-stone-300 bg-white p-3 text-base text-scout focus-visible:outline-scout';
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft.text);
      setMessage('Draft copied.');
    } catch {
      preview.current?.select();
      setMessage('Select the draft below and copy it manually.');
    }
  }
  return (
    <>
      <button type="button" ref={trigger} aria-haspopup="dialog"
        className="min-h-11 cursor-pointer rounded-full border border-scout/30 px-4 text-sm font-semibold text-scout hover:bg-white"
        onClick={() => {
          setImage(gallery[index] ? { url: gallery[index], position: index + 1, total: gallery.length } : undefined);
          dialog.current?.showModal();
        }}>
        Report a correction
      </button>
      <dialog ref={dialog} aria-labelledby="report-heading"
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(32rem,92vw)] overflow-y-auto overscroll-contain rounded-3xl bg-paper p-5 text-sm text-scout shadow-xl backdrop:bg-black/50 sm:p-7"
        onClose={() => {
          setDescription('');
          setCategory(categories[0]);
          setSource('');
          setMessage('');
          trigger.current?.focus({ preventScroll: true });
        }}>
        <div className="flex items-center justify-between gap-2">
          <h2 id="report-heading" className="font-display text-2xl font-medium">Report a correction</h2>
          <button className="min-h-11 cursor-pointer px-1 underline" onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
        <p className="mb-4 font-semibold">{name}</p>
        <div className="space-y-3" onChange={() => setMessage('')}>
          <label className="block">What needs correcting?
            <select className={field} value={category} onChange={e => setCategory(e.target.value as Category)}>
              {categories.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          {category === 'Photo' && <p>{image ? `Photo ${image.position} of ${image.total}` : 'No photo selected'}</p>}
          <label className="block">Describe the issue
            <textarea rows={2} maxLength={1000} className={field} value={description} onChange={e => setDescription(e.target.value)} />
          </label>
          <label className="block">Supporting link (optional)
            <input type="text" inputMode="url" maxLength={1500} className={field} value={source} aria-invalid={draft.invalid}
              onChange={e => setSource(e.target.value)} />
          </label>
          {draft.invalid && <p role="alert" className="text-rose-900">Use a complete http or https link, or clear the field.</p>}
        </div>
        <p className="mt-4 leading-relaxed">Nothing is sent automatically. Edit the draft in your email app or copy it to <strong className="select-all break-all">{inbox}</strong>.</p>
        <div className="my-3 flex flex-wrap gap-2">
          {draft.href && <a href={draft.href} className="inline-flex min-h-11 items-center rounded-full bg-scout px-4 font-semibold text-white">Open email draft</a>}
          <button disabled={draft.invalid} className="min-h-11 cursor-pointer rounded-full border border-scout/30 px-4 disabled:opacity-50" onClick={copy}>Copy draft</button>
        </div>
        <p role="status">{message || (!draft.invalid && !draft.href ? 'This draft is too long for an email link. Copy it instead.' : '')}</p>
        <textarea ref={preview} aria-label="Email draft" readOnly rows={5} className={field} value={draft.text} />
      </dialog>
    </>
  );
}
