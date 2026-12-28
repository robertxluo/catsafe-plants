'use client';

import { ExternalLink, LifeBuoy, X } from 'lucide-react';

const dialogId = 'urgent-help';

export function UrgentHelpButton() {
  function openHelp(trigger: HTMLButtonElement) {
    const dialog = document.getElementById(dialogId);
    if (!(dialog instanceof HTMLDialogElement)) return;
    trigger.focus({ preventScroll: true });
    dialog.addEventListener('close', () => {
      const target = trigger.isConnected && !trigger.closest('[inert]')
        ? trigger
        : document.querySelector<HTMLElement>('[data-mobile-search-mode="open"] [data-help-trigger], header:not([inert]) [data-help-trigger]');
      target?.focus({ preventScroll: true });
    }, { once: true });
    dialog.showModal();
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-controls={dialogId}
      data-help-trigger
      onClick={(event) => openHelp(event.currentTarget)}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-800/30 bg-rose-50 px-3 text-xs font-semibold whitespace-nowrap text-rose-900 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:text-sm"
    >
      <LifeBuoy aria-hidden="true" className="size-4" />
      Urgent help
    </button>
  );
}

// Keep the dialog mounted when a loading skeleton gives way to the page.
export function UrgentHelpDialog() {
  return (
    <dialog
      id={dialogId}
      aria-labelledby="urgent-help-title"
      aria-describedby="urgent-help-guidance"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(28rem,92vw)] overflow-y-auto overscroll-contain rounded-3xl bg-paper p-5 text-scout shadow-xl backdrop:bg-black/50 sm:p-7"
    >
      <form method="dialog" className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-semibold text-rose-900">
          <LifeBuoy aria-hidden="true" className="size-5" /> Urgent help
        </span>
        <button className="grid size-11 cursor-pointer place-items-center rounded-full border border-scout/20 hover:bg-white focus-visible:outline-2" aria-label="Close urgent help">
          <X aria-hidden="true" className="size-5" />
        </button>
      </form>
      <h2 id="urgent-help-title" className="mt-4 font-display text-3xl leading-tight font-medium tracking-tight">
        Did your cat eat a plant?
      </h2>
      <p id="urgent-help-guidance" className="mt-3 leading-relaxed">
        If your cat may have ingested a toxic plant, contact your veterinarian or an emergency animal poison service immediately.
      </p>
      <a
        href="https://www.aspca.org/pet-care/aspca-poison-control"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-full bg-scout px-3 py-3 text-center text-sm font-semibold text-white hover:bg-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-scout"
      >
        ASPCA Poison Control <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
      </a>
      <p className="mt-2 text-center text-xs text-moss">A consultation fee may apply.</p>
      <p className="mt-5 border-t border-scout/15 pt-4 text-sm text-moss">
        Cat Scout provides information only and cannot replace professional veterinary care.
      </p>
    </dialog>
  );
}
