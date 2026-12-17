import { describe, expect, it } from 'vitest';
import { MFA_DATASETS, analyzeMfa, mfaVariantIds, mfaTimestamp, type MfaVariantId } from './mfaPush';

describe('mfaPush engine', () => {
  it('classifies each synthetic dataset by its shape', () => {
    const pattern = (id: MfaVariantId) => analyzeMfa(MFA_DATASETS[id]).pattern;
    expect(pattern('expected')).toBe('expected');
    expect(pattern('fatigue')).toBe('fatigue-like');
    expect(pattern('travel')).toBe('unusual-location');
    expect(pattern('insufficient')).toBe('insufficient');
  });

  it('counts the burst and window for the fatigue dataset', () => {
    const a = analyzeMfa(MFA_DATASETS.fatigue);
    expect(a.count).toBe(6);
    expect(a.anyUserInitiated).toBe(false);
    expect(a.maxPerMinute).toBeGreaterThanOrEqual(4);
    expect(a.windowSeconds).toBe(75);
  });

  it('marks only the expected request as user-initiated', () => {
    expect(analyzeMfa(MFA_DATASETS.expected).anyUserInitiated).toBe(true);
    expect(analyzeMfa(MFA_DATASETS.travel).anyUserInitiated).toBe(false);
  });

  it('exposes every variant and a stable timestamp helper', () => {
    for (const id of mfaVariantIds) expect(MFA_DATASETS[id].length).toBeGreaterThan(0);
    expect(mfaTimestamp(0)).toBe('2026-02-10T21:30:00.000Z');
  });

  it('gives every request a two-digit (10-99) number-matching value', () => {
    for (const id of mfaVariantIds) {
      for (const r of MFA_DATASETS[id]) {
        expect(r.matchNumber).toBeGreaterThanOrEqual(10);
        expect(r.matchNumber).toBeLessThanOrEqual(99);
      }
    }
  });

  it('uses only synthetic documentation addresses (RFC 5737)', () => {
    const ips = mfaVariantIds.flatMap((id) => MFA_DATASETS[id].map((r) => r.ip));
    for (const ip of ips) {
      const prefix = ip.split('.').slice(0, 3).join('.');
      expect(['192.0.2', '198.51.100', '203.0.113']).toContain(prefix);
    }
  });
});
