import { useId } from 'react';

function DetectiveCap() {
  return (
    <g transform="rotate(-2 46 32)" fill="#E9AB58">
      <path d="M17 34Q20 10 46 10T75 34Z" />
      <path
        className="hidden sm:inline"
        d="M38 13v15m9-16v15m9-14v14M28 19h38"
        strokeWidth="3"
        strokeOpacity=".6"
      />
      <path d="M17 34Q16 16 41 11L29 31Zm58 0Q76 16 51 11L63 31Z" strokeWidth="4" />
      <path
        className="scout-leaf"
        d="M46 14Q32 16 30 4q13-1 16 10Q49 4 63 5q-2 11-17 9Z"
        fill="currentColor"
        strokeWidth="2"
      />
      <path d="M16 35C19 23 66 21 74 33Q75 39 65 37Q47 34 28 40Q14 43 16 35Z" strokeWidth="4.5" />
    </g>
  );
}

function KittenFace() {
  const outline = 'M11 48 8 21Q8 17 13 20L33 33H61L78 22Q89 18 86 34L82 48C98 79 72 91 47 91S-7 78 11 48Z';

  return (
    <g transform="rotate(-7 47 55)">
      <g stroke="none">
        <path fill="#FF9B45" d={outline} />
        <path d="m13 27 9 6-8 8Z" fill="#F2B79A" />
        <path d="M15 80Q26 78 31 68Q33 63 38 62Q43 51 48 62Q55 63 59 72Q64 80 78 80Q65 91 47 91Q27 91 15 80Z" />
        <path
          fill="#BE501B"
          d="M30 36H36Q39 55 30 36ZM39 35H47Q43 60 39 35ZM50 34H56Q48 53 50 34ZM7 53Q33 60 6 59ZM6 64Q32 64 7 70Z"
        />
      </g>
      <path d={outline} fill="none" />
      <path d="M72 27Q88 12 89 29Q89 33 88 35L76 30" fill="#F2B79A" strokeWidth="4" />
      <DetectiveCap />
      <g className="scout-gaze" stroke="none">
        <ellipse cx="28" cy="56" rx="5.7" ry="7.1" fill="currentColor" />
        <circle cx="29.5" cy="53.5" r="2.1" />
      </g>
      <path d="M39 63q0-2 4-2t4 2q-4 7-8 0Z" fill="currentColor" stroke="none" />
      <path d="M35 70q4 3.5 8-3 4 6.5 8 3" fill="none" strokeWidth="3.4" />
    </g>
  );
}

function MagnifyingGlass() {
  const lensId = useId();

  return (
    <g className="scout-glass">
      <clipPath id={lensId}>
        <circle cx="71" cy="54" r="16" />
      </clipPath>
      <path d="m81 69 16 24" strokeWidth="10" />
      <circle cx="71" cy="54" r="18.5" fill="#DDEBDD" strokeWidth="5.5" />
      <g clipPath={`url(#${lensId})`} stroke="none">
        <g className="scout-pupil">
          <ellipse cx="69" cy="54" rx="8.1" ry="9.8" fill="currentColor" />
          <path className="hidden sm:inline" d="M67 54q-1-6 7-6 0 7-7 6Z" />
          <circle className="sm:hidden" cx="71" cy="51" r="2.7" />
        </g>
        <path className="scout-glint hidden sm:inline" d="M78 43q5 3 5 9" fill="none" stroke="#FFF6E8" strokeWidth="3" />
      </g>
      <g className="hidden sm:inline">
        <path d="M68 85q0-7 8-10 10-4 13 4 4 10-7 14-12 4-14-8Z" strokeWidth="4.5" />
        <path d="m74 77 2 4m5-6 1 4" strokeWidth="2.6" />
      </g>
    </g>
  );
}

export function ScoutBrand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="scout-brand flex items-center gap-2 font-display text-[22px] font-semibold tracking-[-0.05em] sm:text-3xl">
      <svg
        viewBox="0 0 104 104"
        className="mb-1 size-7 sm:size-10"
        fill="#FFF6E8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
        aria-hidden="true"
      >
        <KittenFace />
        <MagnifyingGlass />
      </svg>
      <span className={compact ? 'max-[420px]:sr-only' : undefined}>Cat Scout</span>
    </span>
  );
}
