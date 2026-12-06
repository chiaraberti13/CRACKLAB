import { describe, expect, it } from 'vitest';
import {
  caseTypes,
  difficulties,
  inertArtifacts,
  scenarioIds,
  scenarioMeta,
  scenarios,
  simulateUi,
  verdicts,
  type ScenarioId
} from './catalog';

const languages = ['it', 'en'] as const;

/** Collect the shape (object key paths) of a value, stopping at non-plain values. */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
    const path = prefix ? prefix + '.' + key : key;
    const nested = keyPaths(child, path);
    return nested.length ? nested : [path];
  });
}

/** Every human-readable string across both languages, for synthetic-data invariants. */
function allText(): string {
  const parts: string[] = [Object.values(inertArtifacts).join(' ')];
  for (const language of languages) {
    for (const id of scenarioIds) {
      const s = scenarios[language][id];
      parts.push(s.title, s.summary, s.context, s.dataNote, s.probeIntro);
      for (const c of s.cases) parts.push(c.claim, c.observe, c.meaning, c.cannot, c.action);
    }
    const ui = simulateUi[language];
    parts.push(ui.title, ui.intro, ui.simulatedBanner);
  }
  return parts.join('\n');
}

describe('simulation catalog integrity', () => {
  it('keeps the id lists, metadata and both languages in sync', () => {
    expect(scenarioIds.length).toBe(7);
    const ids = [...scenarioIds].sort();
    expect(Object.keys(scenarioMeta).sort()).toEqual(ids);
    for (const language of languages) {
      expect(Object.keys(scenarios[language]).sort()).toEqual(ids);
    }
  });

  it('declares valid metadata for every scenario', () => {
    for (const id of scenarioIds) {
      const meta = scenarioMeta[id];
      expect(caseTypes).toContain(meta.type);
      expect(difficulties).toContain(meta.difficulty);
      if (meta.probe === 'estimate') {
        expect(meta.guesses).toBeGreaterThan(0);
        expect(Number.isFinite(meta.guesses)).toBe(true);
      }
    }
    // Every case type and every difficulty is represented, so both filters are useful.
    expect([...new Set(Object.values(scenarioMeta).map((m) => m.type))].sort()).toEqual([...caseTypes].sort());
    expect([...new Set(Object.values(scenarioMeta).map((m) => m.difficulty))].sort()).toEqual([...difficulties].sort());
  });

  it('gives each scenario at least three cases covering all three verdicts, aligned across languages', () => {
    for (const id of scenarioIds) {
      const itCases = scenarios.it[id].cases;
      const enCases = scenarios.en[id].cases;
      expect(itCases.length).toBeGreaterThanOrEqual(3);
      expect(enCases.length).toBe(itCases.length);
      // Same verdict in the same position, so the two languages describe the same case.
      expect(enCases.map((c) => c.verdict)).toEqual(itCases.map((c) => c.verdict));
      for (const verdict of verdicts) {
        expect(
          itCases.some((c) => c.verdict === verdict),
          `${id} is missing a ${verdict} case`
        ).toBe(true);
      }
    }
  });

  it('never leaves a case field empty in either language', () => {
    for (const language of languages) {
      for (const id of scenarioIds) {
        for (const c of scenarios[language][id].cases) {
          for (const field of [c.claim, c.observe, c.meaning, c.cannot, c.action]) {
            expect(field.trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('keeps the UI catalog structurally identical across languages', () => {
    expect(keyPaths(simulateUi.en).sort()).toEqual(keyPaths(simulateUi.it).sort());
  });
});

describe('synthetic-data invariants', () => {
  const text = allText();

  it('uses only RFC 5737 documentation IPv4 ranges', () => {
    const quads = text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) ?? [];
    expect(quads.length).toBeGreaterThan(0);
    for (const quad of quads) {
      const inRange = quad.startsWith('192.0.2.') || quad.startsWith('198.51.100.') || quad.startsWith('203.0.113.');
      expect(inRange, `${quad} is outside the RFC 5737 ranges`).toBe(true);
    }
  });

  it('uses only reserved .example domains and no real top-level domains', () => {
    expect(text).toMatch(/\.example\b/);
    expect(text).not.toMatch(/\.(com|net|org|io|gov|edu|mil|info|biz|xyz|app|dev|cloud|ru|cn)\b/i);
  });

  it('keeps the inert link a lookalike: the visible label is not the real host', () => {
    expect(inertArtifacts.linkFull).toContain(inertArtifacts.linkHost);
    expect(inertArtifacts.linkLabel.startsWith(inertArtifacts.linkHost)).toBe(false);
    // The command is inert text, not a real executable path.
    expect(inertArtifacts.command).toContain('hashcat');
  });
});

/** A tiny compile-time-ish guard that the exported id type stays a closed set. */
describe('scenario id type', () => {
  it('matches the runtime list', () => {
    const sample: ScenarioId = scenarioIds[0];
    expect(scenarioIds).toContain(sample);
  });
});
