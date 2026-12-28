'use client';

import { UrgentHelpButton } from '@/src/components/ui/urgent-help';

import { useState, useTransition } from 'react';
import { ArrowLeft, Search, Loader2 } from 'lucide-react';
import { ScoutBrand } from './scout-brand';

interface SiteHeaderProps {
  onGoHome: () => void;
  onGoDirectory?: () => void;
  onGoBack?: () => void;
  backLabel?: string;
}

export function SiteHeader({ onGoHome, onGoDirectory, onGoBack, backLabel = 'Back' }: SiteHeaderProps) {
  const [pending, startTransition] = useTransition();
  const [destination, setDestination] = useState('');

  function navigate(name: string, action: () => void) {
    setDestination(name);
    startTransition(action);
  }

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-6 sm:py-6">
      <button
        type="button"
        aria-label="Cat Scout home"
        disabled={pending}
        className="flex min-h-11 items-center gap-2 rounded-full"
        onClick={() => navigate('home', onGoHome)}
      >
        <ScoutBrand compact />
        {pending && destination === 'home' && <Loader2 className="size-4 animate-spin" />}
      </button>
      <nav className="flex items-center gap-2" aria-label="Primary">
        <UrgentHelpButton />
        {onGoBack && (
          <button
            type="button"
            aria-label={backLabel}
            disabled={pending}
            className="scout-link"
            onClick={() => navigate('back', onGoBack)}
          >
            {pending && destination === 'back' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowLeft className="size-4" />
            )}
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
        )}
        {onGoDirectory && (
          <button
            type="button"
            disabled={pending}
            className="scout-link max-sm:px-0"
            aria-label="Browse plants"
            onClick={() => navigate('directory', onGoDirectory)}
          >
            <span className="hidden sm:inline">Browse plants</span>
            {pending && destination === 'directory' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
          </button>
        )}
        {!onGoBack && (
          <button
            type="button"
            className="scout-link"
            disabled={pending}
            onClick={() => navigate('home', onGoHome)}
          >
            <ArrowLeft className="size-4" /> Home
          </button>
        )}
      </nav>
    </header>
  );
}
