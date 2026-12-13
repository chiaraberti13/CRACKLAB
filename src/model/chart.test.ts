import { describe, expect, it } from 'vitest';
import { barFractions, barWidth, kindClasses } from './chart';

describe('barFractions', () => {
  it('returns an empty array for no values', () => {
    expect(barFractions([])).toEqual([]);
  });

  it('preserves the input length', () => {
    expect(barFractions([1, 10, 100, 1000])).toHaveLength(4);
  });

  it('gives the largest value the full-length bar', () => {
    const [a, b, c] = barFractions([1, 10, 100]);
    expect(c).toBe(1);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
  });

  it('is monotonic: a larger value never produces a shorter bar', () => {
    const values = [0.5, 3, 42, 9000, 1_000_000, 5e12];
    const fractions = barFractions(values);
    for (let i = 1; i < fractions.length; i++) {
      expect(fractions[i]).toBeGreaterThan(fractions[i - 1]);
    }
  });

  it('tracks orders of magnitude: a ten-fold value moves one decade up the scale', () => {
    const fractions = barFractions([1, 10, 100, 1000]);
    const step = fractions[1] - fractions[0];
    // Four values span three decades plus one of baseline head-room → equal steps.
    expect(fractions[2] - fractions[1]).toBeCloseTo(step, 10);
    expect(fractions[3] - fractions[2]).toBeCloseTo(step, 10);
  });

  it('keeps the smallest real bar perceivable (> 0)', () => {
    const [smallest] = barFractions([1, 1e9]);
    expect(smallest).toBeGreaterThan(0);
    expect(smallest).toBeLessThan(1);
  });

  it('returns full bars when every value is equal', () => {
    expect(barFractions([7, 7, 7])).toEqual([1, 1, 1]);
  });

  it('handles sub-unit values without going negative', () => {
    const fractions = barFractions([0.01, 0.1, 1]);
    expect(Math.min(...fractions)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...fractions)).toBe(1);
  });

  it('maps zero, negative, NaN and infinite values to an empty bar', () => {
    const fractions = barFractions([0, -5, Number.NaN, Number.POSITIVE_INFINITY, 100]);
    expect(fractions[0]).toBe(0);
    expect(fractions[1]).toBe(0);
    expect(fractions[2]).toBe(0);
    expect(fractions[3]).toBe(0);
    expect(fractions[4]).toBe(1);
  });

  it('returns all-empty bars when no value is usable', () => {
    expect(barFractions([0, -1, Number.NaN])).toEqual([0, 0, 0]);
  });

  it('never produces NaN in the output', () => {
    for (const set of [[0], [1], [0, 0], [1, 1000], [1e-9, 1e18], [Number.NaN, 5]]) {
      for (const f of barFractions(set)) {
        expect(Number.isNaN(f)).toBe(false);
      }
    }
  });
});

describe('barWidth', () => {
  it('maps a full fraction to 100%', () => {
    expect(barWidth(1)).toBe('100%');
  });

  it('maps zero to 0%', () => {
    expect(barWidth(0)).toBe('0%');
  });

  it('keeps a 2% floor on any non-zero bar', () => {
    expect(barWidth(0.001)).toBe('2%');
  });

  it('clamps out-of-range and invalid input', () => {
    expect(barWidth(5)).toBe('100%');
    expect(barWidth(-1)).toBe('0%');
    expect(barWidth(Number.NaN)).toBe('0%');
  });
});

describe('kindClasses', () => {
  it('gives each provenance a distinct token pair', () => {
    const measured = kindClasses('measured');
    const derived = kindClasses('derived');
    const assumption = kindClasses('assumption');
    expect(new Set([measured, derived, assumption]).size).toBe(3);
    expect(measured).toContain('defense');
    expect(derived).toContain('accent');
    expect(assumption).toContain('assumption');
  });
});
