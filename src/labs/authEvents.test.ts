import { describe, expect, it } from 'vitest';
import { DATASETS, T0, analyze, patterns, timestamp, variantIds } from './authEvents';
import { feedback, labUi } from './authEventsCatalog';

const languages = ['it', 'en'] as const;

describe('authentication event engine', () => {
  it('classifies every variant from the events, not from a label', () => {
    expect(analyze(DATASETS.legitimate).pattern).toBe('user-error');
    expect(analyze(DATASETS.ambiguous).pattern).toBe('spray-like');
    expect(analyze(DATASETS.problematic).pattern).toBe('brute-force-like');
    expect(analyze(DATASETS.insufficient).pattern).toBe('insufficient');
  });

  it('computes the counts reproducibly', () => {
    const a = analyze(DATASETS.problematic);
    expect(a).toMatchObject({
      failures: 40,
      successes: 1,
      accounts: 1,
      sources: 1,
      maxFailuresPerAccount: 40,
      windowSeconds: 117,
      successAfterFailures: true,
      lockedOut: false,
      confidence: 'high'
    });
    expect(analyze(DATASETS.ambiguous)).toMatchObject({ accounts: 12, maxFailuresPerAccount: 1, confidence: 'medium' });
    expect(analyze(DATASETS.legitimate).successAfterFailures).toBe(true);
    expect(analyze(DATASETS.insufficient).confidence).toBe('low');
    expect(analyze([])).toMatchObject({ failures: 0, pattern: 'insufficient', failuresPerMinute: 0 });
  });

  it('does not mutate its input and is deterministic', () => {
    const copy = JSON.stringify(DATASETS);
    expect(analyze(DATASETS.ambiguous)).toEqual(analyze(DATASETS.ambiguous));
    expect(JSON.stringify(DATASETS)).toBe(copy);
  });

  it('uses only synthetic identities: .example accounts and RFC 5737 addresses', () => {
    for (const id of variantIds) {
      for (const e of DATASETS[id]) {
        expect(e.account).toMatch(/^user\d{2}@corp\.example$/);
        expect(e.source).toMatch(/^(198\.51\.100|203\.0\.113)\.\d{1,3}$/);
      }
    }
    expect(timestamp(0)).toBe(T0);
    expect(timestamp(90)).toBe('2026-01-15T09:01:30Z');
  });

  it('gives six non-empty feedback parts in both languages for every pattern', () => {
    for (const language of languages) {
      for (const id of variantIds) {
        const parts = feedback(language, analyze(DATASETS[id]));
        expect(parts).toHaveLength(6);
        for (const part of parts) expect(part.trim().length).toBeGreaterThan(10);
        // The observation is built from the computed numbers.
        expect(parts[0]).toContain(String(analyze(DATASETS[id]).failures));
      }
    }
    expect(patterns).toContain('ambiguous');
  });

  it('never claims a compromise or an attack as a fact', () => {
    const banned = /(è stato compromesso|has been compromised|è sotto attacco|is under attack)/i;
    for (const language of languages) {
      for (const id of variantIds) {
        for (const part of feedback(language, analyze(DATASETS[id]))) expect(part).not.toMatch(banned);
      }
    }
  });

  it('keeps the UI catalog identical across languages', () => {
    const keys = (o: unknown, prefix = ''): string[] =>
      typeof o === 'object' && o !== null
        ? Object.entries(o).flatMap(([k, v]) => (typeof v === 'function' ? [prefix + k] : keys(v, prefix + k + '.')))
        : [prefix];
    expect(keys(labUi.en).sort()).toEqual(keys(labUi.it).sort());
    expect(labUi.it.verdict('spray-like', 'spray-like')).not.toBe(labUi.it.verdict('user-error', 'spray-like'));
  });
});
