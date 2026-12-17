import { describe, expect, it } from 'vitest';
import { SIEM_EVENTS, analyzeSiem, siemSources, siemTimestamp } from './siem';

describe('siem engine', () => {
  const a = analyzeSiem(SIEM_EVENTS);

  it('summarises events, sources and distinct users', () => {
    expect(a.events).toBe(SIEM_EVENTS.length);
    expect(a.sources).toBe(4);
    expect(a.failed).toBeGreaterThan(a.events - a.failed); // mostly failures
    expect(a.users).toBeGreaterThanOrEqual(6);
  });

  it('flags exactly one spraying source: one origin, many distinct accounts', () => {
    const spraying = a.perSource.filter((s) => s.signal === 'spraying');
    expect(spraying).toHaveLength(1);
    expect(a.sprayingSource).toBe('198.51.100.23');
    expect(spraying[0].users).toBeGreaterThanOrEqual(4);
  });

  it('separates stuffing (few users, many failures) from ordinary use', () => {
    const byId = Object.fromEntries(a.perSource.map((s) => [s.source, s]));
    expect(byId['198.51.100.77'].signal).toBe('stuffing');
    expect(byId['192.0.2.10'].signal).toBe('normal');
    expect(byId['203.0.113.9'].signal).toBe('normal');
  });

  it('lists distinct sources in first-seen order', () => {
    expect(siemSources(SIEM_EVENTS)).toEqual(['198.51.100.23', '198.51.100.77', '192.0.2.10', '203.0.113.9']);
  });

  it('uses only synthetic RFC 5737 sources and example.com users, with a stable clock', () => {
    const rfc5737 = /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/;
    for (const e of SIEM_EVENTS) {
      expect(e.source, e.source).toMatch(rfc5737);
      expect(e.user, e.user).toMatch(/^[a-z]+@example\.com$/);
    }
    expect(siemTimestamp(0)).toBe('2026-02-11T09:00:00.000Z');
  });
});
