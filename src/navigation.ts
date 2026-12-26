/**
 * Section navigation (see docs/LEARNING_MODEL.md). CrackLab is a multi-page
 * static site: every section is a real path with its own pre-rendered document, so
 * deep links, reload and Back/Forward work without a router or any network request.
 * The header shows the five canonical sections shared across the ecosystem
 * (Panoramica · Guida · Pratica · Glossario · Verifica); `practice` is a hub that
 * gathers the hands-on areas (tools, labs, simulate), each still a real path of its
 * own. The previous paths keep working as aliases (`ROUTE_ALIASES`) and are tested.
 */
export const SECTIONS = [
  'overview',
  'guide',
  'practice',
  'tools',
  'labs',
  'simulate',
  'glossary',
  'assessment'
] as const;
export type Section = (typeof SECTIONS)[number];

/** Canonical path segment of each section ('' = home). */
export const SECTION_PATH: Record<Section, string> = {
  overview: '',
  guide: 'guida',
  practice: 'pratica',
  tools: 'strumenti',
  labs: 'laboratori',
  simulate: 'simula',
  glossary: 'glossario',
  assessment: 'verifica'
};

/** Previous path segments → the section that now owns them. One table, covered by tests. */
export const ROUTE_ALIASES: Readonly<Record<string, Section>> = {
  prova: 'tools',
  progetta: 'tools',
  capisci: 'labs',
  studia: 'guide'
};

export type Page = Section | 'hibp' | 'unknown';

export interface Route {
  page: Page;
  /** Optional item (module, lab, scenario, exercise group) from the second path segment. */
  item?: string | undefined;
}

const BY_SEGMENT: ReadonlyMap<string, Section> = new Map(
  SECTIONS.map((section) => [SECTION_PATH[section], section] as const)
);

/** Interpret a location pathname. Never throws. */
export function parsePath(pathname: string): Route {
  const [first = '', second] = pathname.split('/').filter((_, index) => index > 0);
  const head = first.toLowerCase();
  if (head === 'hibp') return { page: 'hibp' };
  const section = BY_SEGMENT.get(head) ?? ROUTE_ALIASES[head];
  if (!section) return { page: 'unknown' };
  return second ? { page: section, item: second } : { page: section };
}

/** Canonical href of a section (and optional item). */
export function hrefFor(section: Section, item?: string): string {
  const base = SECTION_PATH[section];
  if (!base) return '/';
  return '/' + base + '/' + (item ? item + '/' : '');
}

/** Every path segment that has its own pre-rendered document (canonical + legacy). */
export const ALL_SEGMENTS: readonly string[] = [
  ...SECTIONS.map((section) => SECTION_PATH[section]).filter(Boolean),
  ...Object.keys(ROUTE_ALIASES)
];
