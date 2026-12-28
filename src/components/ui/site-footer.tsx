import Link from 'next/link';
import { inbox } from '@/src/lib/corrections';
import Image from 'next/image';
import { Mail } from 'lucide-react';

export const PLANT_REQUEST_HREF = 'mailto:' + inbox + '?subject=Cat%20Scout%20-%20Plant%20Request';

interface SiteFooterProps {
  showRequest?: boolean;
}

export function SiteFooter({ showRequest = true }: SiteFooterProps) {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-12 pt-16 sm:px-6 sm:pt-20 animate-fade-up-soft motion-reduce:animate-none">
      <div className="border-t border-stone-200 pt-8 text-center">
        {showRequest && (
          <div className="mb-10 flex flex-col items-center justify-center gap-3">
            <p className="text-[14px] font-medium text-slate-700 sm:text-[15px]">Can&apos;t find the plant you&apos;re looking for?</p>
            <a
              href={PLANT_REQUEST_HREF}
              className="group flex min-h-11 items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-4 text-[13px] font-medium text-scout shadow-sm transition-colors hover:bg-scout hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:px-5 sm:text-[14px]"
            >
              <Mail className="h-4 w-4 motion-safe:transition-transform group-hover:-rotate-12" />
              Request a plant
            </a>
          </div>
        )}

        <p className="text-slate-600 text-[13px] sm:text-[14px] leading-relaxed">
          Safety guidance is informational and should not replace professional veterinary advice.
        </p>
        <p className="mt-2.5 inline-flex items-center gap-1.5 text-slate-500 text-[13px] sm:text-[14px]">
          <Image src="/icon.svg" alt="" width={14} height={14} className="size-6" aria-hidden="true" />
          For cat owners, by a cat lover.
        </p>
        <div className="flex flex-wrap justify-center gap-x-5">
          <Link href="/how-it-works" className="inline-flex min-h-11 items-center text-sm text-moss underline underline-offset-4 hover:text-scout">How Cat Scout works</Link>
          <a href="/plant-photos/credits.html" className="inline-flex min-h-11 items-center rounded-md text-sm text-moss underline underline-offset-4 hover:text-scout">
            Photo credits
          </a>
        </div>
      </div>
    </footer>
  );
}
