/**
 * A small, coherent inline-SVG icon set for the five sections and for the
 * scenario type/difficulty badges. Every icon shares one 24×24 grid and a
 * uniform 1.75 stroke, uses `currentColor` so it inherits the surrounding text
 * colour (and theme), and is purely decorative — `aria-hidden` with no label —
 * because the visible section name always sits beside it. No icon ever carries
 * meaning on its own.
 */

import type { ReactElement } from 'react';

type IconProps = { className?: string };

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false
};

/** Prova — a beaker: try an example and watch the result. */
function TryIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M9 3h6" />
      <path d="M10 3v6.5L5.5 17a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 9.5V3" />
      <path d="M8 14h8" />
    </svg>
  );
}

/** Capisci — a lightbulb: guided experiments that build understanding. */
function LearnIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

/** Progetta — sliders: measure and configure parameters on your device. */
function DesignIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7h10" />
      <path d="M18 7h2" />
      <path d="M4 17h2" />
      <path d="M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}

/** Simula — a terminal prompt: realistic cases and inert tool mockups. */
function SimulateIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 3-3 3" />
      <path d="M13 15h4" />
    </svg>
  );
}

/** Studia — a graduation cap: the two-level study guide. */
function StudyIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 4 2 9l10 5 10-5-10-5Z" />
      <path d="M6 11v4.5c0 1 2.7 2.5 6 2.5s6-1.5 6-2.5V11" />
      <path d="M22 9v5" />
    </svg>
  );
}

const SECTION_ICONS: Record<string, (p: IconProps) => ReactElement> = {
  '': TryIcon,
  capisci: LearnIcon,
  progetta: DesignIcon,
  simula: SimulateIcon,
  studia: StudyIcon
};

/** The icon for a section, keyed by its path segment ('' is the Prova home). */
export function SectionIcon({ section, className }: { section: string; className?: string }) {
  const Icon = SECTION_ICONS[section] ?? TryIcon;
  return <Icon className={className} />;
}
