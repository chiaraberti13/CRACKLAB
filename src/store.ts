import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SCENARIOS, type Scenario } from './model/types';
import { detectInitialPreferences } from './preferences';
import { exerciseIds, type ExerciseId } from './assessment/ids';

/**
 * Global state. This module is the **only approved persistence boundary** (see
 * eslint.config.js): it may touch localStorage, but only through the versioned,
 * allowlisted preference schema below. The sample password (`sample`) is held in
 * memory and is **never** persisted, put in a URL, or written to any storage.
 */

export type Language = 'it' | 'en';

/** Persisted, non-sensitive UI preferences only. */
interface Preferences {
  language: Language;
  scenario: Scenario;
  /** Assessment progress: only the exercise id, the outcome and the day (YYYY-MM-DD). */
  assessment: Partial<Record<ExerciseId, AssessmentEntry>>;
  /** Glossary bookmarks (term ids): non-sensitive, bounded and validated. */
  glossarySaved: string[];
}

export interface AssessmentEntry {
  correct: boolean;
  /** Day of the last answer, `YYYY-MM-DD`. */
  at: string;
}

interface CrackLabState extends Preferences {
  /** The sample under study. In-memory only; cleared by `clearAll`. Never persisted. */
  sample: string;
  setLanguage: (language: Language) => void;
  setScenario: (scenario: Scenario) => void;
  setSample: (sample: string) => void;
  recordAnswer: (id: ExerciseId, correct: boolean) => void;
  resetAssessment: () => void;
  setGlossarySaved: (ids: string[]) => void;
  /** Wipe the input, results-bound sample and reset transient state. */
  clearAll: () => void;
}

const PREFERENCES_VERSION = 1;

/** Keep only well-formed progress entries for known exercises; drop everything else. */
function sanitizeAssessment(value: unknown): Preferences['assessment'] {
  const clean: Preferences['assessment'] = {};
  if (typeof value !== 'object' || value === null) return clean;
  for (const id of exerciseIds) {
    const entry = (value as Record<string, unknown>)[id];
    if (typeof entry !== 'object' || entry === null) continue;
    const { correct, at } = entry as Record<string, unknown>;
    if (typeof correct === 'boolean' && typeof at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(at)) {
      clean[id] = { correct, at };
    }
  }
  return clean;
}

/** Bookmarked glossary term ids: strings of a safe shape, de-duplicated and bounded. */
export function sanitizeGlossarySaved(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value.filter(
    (x): x is string =>
      typeof x === 'string' &&
      x.length > 0 &&
      x.length <= 120 &&
      x.trim() === x &&
      ![...x].some((c) => c.charCodeAt(0) < 32)
  );
  return [...new Set(ids)].slice(0, 500);
}

/** One-time move of the bookmarks the glossary stored under its own key before they joined the store. */
function takeLegacyGlossarySaved(): string[] {
  try {
    const key = 'cracklab.glossary.saved';
    const raw = localStorage.getItem(key);
    if (raw === null) return [];
    localStorage.removeItem(key);
    return sanitizeGlossarySaved(JSON.parse(raw));
  } catch {
    return [];
  }
}

const ONBOARDING_KEY = 'cracklab-onboarded';
/** Whether the first-visit welcome has been seen (its own non-sensitive key, read on start). */
export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) !== null;
  } catch {
    return true;
  }
}
export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1');
  } catch {
    /* storage unavailable: the welcome simply shows again next time */
  }
}

// First-visit defaults follow the user agent (browser language, OS colour scheme).
// A persisted choice overrides these through `merge`, so detection seeds only the
// very first visit or a session where storage is unavailable.
const initialPreferences = detectInitialPreferences();

// Preferences remain usable in the store when browser storage is unavailable.
const preferenceStorage = createJSONStorage<Preferences>(() => ({
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // The preference has already been applied to in-memory state.
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Storage access can be disabled by the browser.
    }
  }
}));

export const useStore = create<CrackLabState>()(
  persist(
    (set) => ({
      language: initialPreferences.language,
      scenario: 'central',
      assessment: {},
      glossarySaved: [],
      sample: '',
      setLanguage: (language) => set({ language }),
      setScenario: (scenario) => set({ scenario }),
      setSample: (sample) => set({ sample }),
      recordAnswer: (id, correct) =>
        set((state) => ({
          assessment: { ...state.assessment, [id]: { correct, at: new Date().toISOString().slice(0, 10) } }
        })),
      resetAssessment: () => set({ assessment: {} }),
      setGlossarySaved: (ids) => set({ glossarySaved: sanitizeGlossarySaved(ids) }),
      clearAll: () => set({ sample: '' })
    }),
    {
      name: 'cracklab:prefs',
      version: PREFERENCES_VERSION,
      storage: preferenceStorage,
      merge: (persisted, current) => {
        if (typeof persisted !== 'object' || persisted === null)
          return { ...current, glossarySaved: takeLegacyGlossarySaved() };
        const { language, scenario, assessment, glossarySaved } = persisted as Partial<
          Record<keyof Preferences, unknown>
        >;
        const saved = sanitizeGlossarySaved(glossarySaved);
        return {
          ...current,
          language: language === 'it' || language === 'en' ? language : current.language,
          scenario: SCENARIOS.find((candidate) => candidate === scenario) ?? current.scenario,
          assessment: sanitizeAssessment(assessment),
          // Bookmarks used to live under their own key; carry them over once.
          glossarySaved: saved.length ? saved : takeLegacyGlossarySaved()
        };
      },
      // The allowlist: only non-sensitive preferences persist. `sample` is omitted
      // on purpose, so the password input can never be written to storage.
      partialize: (state) => ({
        language: state.language,
        scenario: state.scenario,
        assessment: state.assessment,
        glossarySaved: state.glossarySaved
      })
    }
  )
);

/**
 * One-time migration for the theme: before the shared design system the theme was
 * persisted inside this store. `initTheme` adopts it once and stores it under the
 * shared `ds-theme` key. This module is the approved persistence boundary, so the
 * legacy read lives here.
 */
export function readLegacyTheme(): 'light' | 'dark' | null {
  try {
    const raw = localStorage.getItem('cracklab:prefs');
    const theme = raw ? (JSON.parse(raw) as { state?: { theme?: unknown } }).state?.theme : null;
    return theme === 'light' || theme === 'dark' ? theme : null;
  } catch {
    return null;
  }
}
