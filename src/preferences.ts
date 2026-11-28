import type { Language, Theme } from './store';

/**
 * First-visit preference detection.
 *
 * CrackLab already honours `prefers-reduced-motion`; this module extends the same
 * respect for the user agent to the two preferences a first-time visitor has not
 * yet chosen: the interface language and the colour theme. Detection only seeds the
 * **initial** store state — an explicit choice, once persisted, always wins (see
 * `src/store.ts`). Everything is read defensively so the logic also works in Node
 * (build scripts, unit tests) and when a browser blocks these APIs.
 */

export interface DetectedPreferences {
  language: Language;
  theme: Theme;
}

/** Product defaults when nothing can be detected: Italian-first, dark bench. */
export const DEFAULT_PREFERENCES: DetectedPreferences = { language: 'it', theme: 'dark' };

/**
 * Pure resolver, independent of the DOM so it can be unit-tested directly.
 *
 * @param languages Ordered BCP-47 tags, most preferred first (e.g. `navigator.languages`).
 * @param prefersLightScheme Whether the OS reports a light colour scheme, or `undefined` when unknown.
 */
export function resolveInitialPreferences(
  languages: readonly string[],
  prefersLightScheme: boolean | undefined
): DetectedPreferences {
  let language: Language = DEFAULT_PREFERENCES.language;
  // The product ships Italian and English only. Pick the first supported match in
  // the user's priority order; anything else keeps the Italian-first default.
  for (const tag of languages) {
    const code = (tag ?? '').toLowerCase();
    if (code.startsWith('it')) {
      language = 'it';
      break;
    }
    if (code.startsWith('en')) {
      language = 'en';
      break;
    }
  }

  const theme: Theme = prefersLightScheme === true ? 'light' : DEFAULT_PREFERENCES.theme;
  return { language, theme };
}

/** Read the real user-agent preferences, guarding every access. */
export function detectInitialPreferences(): DetectedPreferences {
  let languages: readonly string[] = [];
  let prefersLight: boolean | undefined;
  try {
    if (typeof navigator !== 'undefined') {
      languages =
        Array.isArray(navigator.languages) && navigator.languages.length
          ? navigator.languages
          : typeof navigator.language === 'string'
            ? [navigator.language]
            : [];
    }
  } catch {
    languages = [];
  }
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    }
  } catch {
    prefersLight = undefined;
  }
  return resolveInitialPreferences(languages, prefersLight);
}

/**
 * Apply the active preferences to the document. Single source of truth for the
 * `<html>` `lang`/`data-theme` attributes and the address-bar `theme-color`, reused
 * by the initial paint (`main.tsx`) and every later change (`App.tsx`). The
 * `theme-color` value is read back from the computed canvas colour so it always
 * tracks the CSS design tokens instead of hard-coding a hex.
 */
export function applyPreferences(language: Language, theme: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.lang = language;
  root.dataset.theme = theme;
  try {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && typeof getComputedStyle === 'function') {
      const canvas = getComputedStyle(document.body).backgroundColor;
      if (canvas) meta.setAttribute('content', canvas);
    }
  } catch {
    // The address-bar tint is cosmetic; a failure here must never break rendering.
  }
}
