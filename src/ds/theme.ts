/**
 * Studio Design System — theme controller (framework-free core + React hook).
 *
 * Behaviour, identical in every application:
 *  - the explicit choice is stored under `ds-theme` ("light" | "dark");
 *  - with no stored choice the operating-system preference is followed live;
 *  - Light only when the system asks for it; otherwise (including no preference) Dark;
 *  - the first paint is already correct: public/ds-theme-init.js applies the
 *    theme synchronously from <head> (CSP: script-src 'self', so no inline script).
 */
import { useCallback, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
export const THEME_STORAGE_KEY = 'ds-theme';
const QUERY = '(prefers-color-scheme: light)';

/** Browser UI colour per theme; equals the header surface of each theme. */
export const THEME_COLORS: Record<Theme, string> = { dark: '#020617', light: '#ffffff' };

const listeners = new Set<() => void>();
let stored: Theme | null = null;
let initialised = false;

const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

function systemTheme(): Theme {
  if (typeof matchMedia !== 'function') return 'dark';
  return matchMedia(QUERY).matches ? 'light' : 'dark';
}

function readStored(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

/** Sets <html data-theme>, `color-scheme` and the browser theme-color. */
export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

/** The theme in force: the explicit choice, or the system preference. */
export function getTheme(): Theme {
  return stored ?? systemTheme();
}

function emit(): void {
  applyTheme(getTheme());
  listeners.forEach((fn) => fn());
}

/**
 * Call once before the first render. `legacy` may return a theme a previous
 * version of the app stored elsewhere; it is adopted once and then persisted
 * under the shared key, so no visitor loses a saved preference.
 */
export function initTheme(legacy?: () => Theme | null): void {
  if (initialised) return;
  initialised = true;
  stored = readStored();
  if (!stored && legacy) {
    const old = legacy();
    if (isTheme(old)) {
      stored = old;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, old);
      } catch {
        /* storage unavailable: the choice lasts for this visit only */
      }
    }
  }
  applyTheme(getTheme());
  if (typeof matchMedia === 'function') {
    matchMedia(QUERY).addEventListener('change', () => {
      if (!stored) emit();
    });
  }
  if (typeof window !== 'undefined') {
    // Another tab changed the preference.
    window.addEventListener('storage', (event) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      stored = isTheme(event.newValue) ? event.newValue : null;
      emit();
    });
  }
}

/** Explicit user choice: persisted and applied everywhere at once. */
export function setTheme(theme: Theme): void {
  stored = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* see initTheme */
  }
  emit();
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** React binding: [effective theme, setter]. */
export function useTheme(): [Theme, (theme: Theme) => void] {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'dark' as Theme);
  const set = useCallback((next: Theme) => setTheme(next), []);
  return [theme, set];
}
