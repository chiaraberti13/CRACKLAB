import type { Language } from './store';

/**
 * First-visit preference detection.
 *
 * CrackLab already honours `prefers-reduced-motion`; this module extends the same
 * respect for the user agent to the interface language a first-time visitor has not
 * yet chosen. The colour theme is handled by the shared design system (src/ds/theme.ts). Detection only seeds the
 * **initial** store state — an explicit choice, once persisted, always wins (see
 * `src/store.ts`). Everything is read defensively so the logic also works in Node
 * (build scripts, unit tests) and when a browser blocks these APIs.
 */

export interface DetectedPreferences {
  language: Language;
}

/** Product defaults when nothing can be detected: Italian-first. */
export const DEFAULT_PREFERENCES: DetectedPreferences = { language: 'it' };

/**
 * Pure resolver, independent of the DOM so it can be unit-tested directly.
 *
 * @param languages Ordered BCP-47 tags, most preferred first (e.g. `navigator.languages`).
 */
export function resolveInitialPreferences(languages: readonly string[]): DetectedPreferences {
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

  return { language };
}

/** Read the real user-agent preferences, guarding every access. */
export function detectInitialPreferences(): DetectedPreferences {
  let languages: readonly string[] = [];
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
  return resolveInitialPreferences(languages);
}

/** Apply the active language to the document (`<html lang>`). */
export function applyPreferences(language: Language): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language;
}
