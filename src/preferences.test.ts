import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, resolveInitialPreferences } from './preferences';

describe('resolveInitialPreferences', () => {
  it('keeps the Italian-first, dark default when nothing is known', () => {
    expect(resolveInitialPreferences([], undefined)).toEqual(DEFAULT_PREFERENCES);
  });

  it('selects English for an English-speaking browser', () => {
    expect(resolveInitialPreferences(['en-US', 'en'], undefined).language).toBe('en');
  });

  it('selects Italian for an Italian-speaking browser', () => {
    expect(resolveInitialPreferences(['it-IT'], undefined).language).toBe('it');
  });

  it('honours the priority order of the language list', () => {
    expect(resolveInitialPreferences(['en-GB', 'it-IT'], undefined).language).toBe('en');
    expect(resolveInitialPreferences(['it-IT', 'en-GB'], undefined).language).toBe('it');
  });

  it('falls back to Italian for an unsupported language', () => {
    expect(resolveInitialPreferences(['fr-FR', 'de-DE'], undefined).language).toBe('it');
  });

  it('ignores a region-only or malformed tag and keeps the default', () => {
    expect(resolveInitialPreferences(['', 'zz'], undefined).language).toBe('it');
  });

  it('chooses the light theme only when the OS prefers light', () => {
    expect(resolveInitialPreferences([], true).theme).toBe('light');
    expect(resolveInitialPreferences([], false).theme).toBe('dark');
    expect(resolveInitialPreferences([], undefined).theme).toBe('dark');
  });

  it('resolves language and theme independently', () => {
    expect(resolveInitialPreferences(['en'], true)).toEqual({ language: 'en', theme: 'light' });
  });
});
