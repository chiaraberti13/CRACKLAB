import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, resolveInitialPreferences } from './preferences';

describe('resolveInitialPreferences', () => {
  it('keeps the Italian-first default when nothing is known', () => {
    expect(resolveInitialPreferences([])).toEqual(DEFAULT_PREFERENCES);
  });

  it('selects English for an English-speaking browser', () => {
    expect(resolveInitialPreferences(['en-US', 'en']).language).toBe('en');
  });

  it('selects Italian for an Italian-speaking browser', () => {
    expect(resolveInitialPreferences(['it-IT']).language).toBe('it');
  });

  it('honours the priority order of the language list', () => {
    expect(resolveInitialPreferences(['en-GB', 'it-IT']).language).toBe('en');
    expect(resolveInitialPreferences(['it-IT', 'en-GB']).language).toBe('it');
  });

  it('falls back to Italian for an unsupported language', () => {
    expect(resolveInitialPreferences(['fr-FR', 'de-DE']).language).toBe('it');
  });

  it('ignores a region-only or malformed tag and keeps the default', () => {
    expect(resolveInitialPreferences(['', 'zz']).language).toBe('it');
  });
});
