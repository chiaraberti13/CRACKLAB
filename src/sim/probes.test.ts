import { describe, expect, it } from 'vitest';
import { exposureLookup, exposureSamples, policyReview, type PolicyFindingKey } from './probes';

describe('exposure simulation (local, synthetic)', () => {
  it('returns a deterministic, non-negative result for every sample', () => {
    for (const sample of exposureSamples) {
      const result = exposureLookup(sample);
      expect(result).toEqual(exposureLookup(sample));
      expect(result.count).toBeGreaterThanOrEqual(0);
      expect(result.status === 'found' ? result.count > 0 : result.count === 0).toBe(true);
    }
  });
  it('covers both a found and an absent example', () => {
    const statuses = exposureSamples.map((sample) => exposureLookup(sample).status);
    expect(statuses).toContain('found');
    expect(statuses).toContain('absent');
  });
});

describe('single-factor policy review', () => {
  it('rewards length and a blocklist but never a mandatory symbol', () => {
    const strong = policyReview({ minLength: 15, blocklist: true, symbol: false });
    expect(strong.map((f) => f.ok)).toEqual([true, true, true]);
    expect(strong.map((f) => f.key)).toEqual(['length-ok', 'blocklist-on', 'symbol-off']);

    const weak = policyReview({ minLength: 8, blocklist: false, symbol: true });
    expect(weak.map((f) => f.ok)).toEqual([false, false, false]);
    expect(weak.map((f) => f.key)).toEqual(['length-low', 'blocklist-off', 'symbol-warn']);
  });

  it('treats exactly 15 as the length threshold', () => {
    expect(policyReview({ minLength: 14, blocklist: true, symbol: false })[0].key).toBe('length-low');
    expect(policyReview({ minLength: 15, blocklist: true, symbol: false })[0].key).toBe('length-ok');
  });

  it('only ever emits declared finding keys', () => {
    const allowed: PolicyFindingKey[] = [
      'length-ok',
      'length-low',
      'blocklist-on',
      'blocklist-off',
      'symbol-warn',
      'symbol-off'
    ];
    for (const minLength of [8, 15]) {
      for (const blocklist of [false, true]) {
        for (const symbol of [false, true]) {
          for (const finding of policyReview({ minLength, blocklist, symbol })) {
            expect(allowed).toContain(finding.key);
          }
        }
      }
    }
  });
});
