import { describe, expect, it } from 'vitest';
import { scenarioIds, studyModuleFor } from '../sim/catalog';
import { glossary, glossaryIds } from './glossary';
import { moduleScenario, studyModules, studyModuleIds, studyUi, tracks, type StudyModuleId } from './catalog';

const languages = ['it', 'en'] as const;

function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
    const path = prefix ? prefix + '.' + key : key;
    const nested = keyPaths(child, path);
    return nested.length ? nested : [path];
  });
}

/** Human-readable prose only — standards URLs/labels are excluded (they are real). */
function allProse(): string {
  const parts: string[] = [];
  for (const language of languages) {
    for (const id of studyModuleIds) {
      const m = studyModules[language][id];
      parts.push(m.title, m.summary, m.base.intuition, m.advanced.internals, m.advanced.correlation, m.advanced.limits);
      parts.push(...m.base.objectives, ...m.base.commonMistakes, ...m.advanced.edgeCases);
      for (const p of m.base.guidedParams) parts.push(p.label, p.body);
      const c = m.checklist;
      parts.push(...c.before, ...c.during, ...c.after, ...c.doNot);
    }
    for (const id of glossaryIds) {
      parts.push(glossary[language][id].term, glossary[language][id].definition);
    }
    const ui = studyUi[language];
    parts.push(ui.title, ui.intro, ui.syntheticNote);
  }
  return parts.join('\n');
}

describe('study catalog integrity', () => {
  it('keeps the module ids and both languages in sync', () => {
    expect(studyModuleIds.length).toBe(7);
    const ids = [...studyModuleIds].sort();
    for (const language of languages) {
      expect(Object.keys(studyModules[language]).sort()).toEqual(ids);
    }
  });

  it('keeps the module structure identical across languages', () => {
    expect(keyPaths(studyModules.en).sort()).toEqual(keyPaths(studyModules.it).sort());
    expect(keyPaths(studyUi.en).sort()).toEqual(keyPaths(studyUi.it).sort());
  });

  it('matches array lengths across languages and never leaves a required field empty', () => {
    for (const id of studyModuleIds) {
      const mi = studyModules.it[id];
      const me = studyModules.en[id];
      const arrays = (m: typeof mi) => [
        m.base.objectives,
        m.base.commonMistakes,
        m.base.guidedParams,
        m.advanced.standards,
        m.advanced.edgeCases,
        m.checklist.before,
        m.checklist.during,
        m.checklist.after,
        m.checklist.doNot,
        m.glossary
      ];
      const ai = arrays(mi);
      const ae = arrays(me);
      ai.forEach((arr, index) => {
        expect(arr.length, `${id} array ${index} length`).toBe(ae[index].length);
      });
      for (const m of [mi, me]) {
        expect(m.base.objectives.length).toBeGreaterThan(0);
        expect(m.base.guidedParams.length).toBeGreaterThan(0);
        expect(m.base.commonMistakes.length).toBeGreaterThan(0);
        expect(m.advanced.edgeCases.length).toBeGreaterThan(0);
        for (const list of [m.checklist.before, m.checklist.during, m.checklist.after, m.checklist.doNot]) {
          expect(list.length).toBeGreaterThan(0);
          for (const line of list) expect(line.trim().length).toBeGreaterThan(0);
        }
        for (const text of [
          m.title,
          m.summary,
          m.base.intuition,
          m.advanced.internals,
          m.advanced.correlation,
          m.advanced.limits
        ]) {
          expect(text.trim().length).toBeGreaterThan(0);
        }
        for (const p of m.base.guidedParams) {
          expect(p.label.trim().length).toBeGreaterThan(0);
          expect(p.body.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('links every module to a valid scenario and back, bijectively', () => {
    // moduleScenario covers exactly the module ids.
    expect(Object.keys(moduleScenario).sort()).toEqual([...studyModuleIds].sort());
    // Its values cover exactly the scenario ids (a bijection).
    expect(Object.values(moduleScenario).sort()).toEqual([...scenarioIds].sort());
    // The two maps invert each other, so theory <-> practice links stay consistent.
    for (const id of studyModuleIds) {
      const scenario = moduleScenario[id];
      expect(scenarioIds).toContain(scenario);
      expect(studyModuleFor[scenario]).toBe(id);
    }
    for (const scenario of scenarioIds) {
      const moduleId = studyModuleFor[scenario] as StudyModuleId;
      expect(studyModuleIds).toContain(moduleId);
      expect(moduleScenario[moduleId]).toBe(scenario);
    }
  });

  it('references only glossary terms that resolve', () => {
    for (const language of languages) {
      for (const id of studyModuleIds) {
        for (const term of studyModules[language][id].glossary) {
          expect(glossaryIds, `${id} references unknown term ${term}`).toContain(term);
          expect(glossary[language][term]).toBeDefined();
        }
      }
    }
  });

  it('cites only real, allow-listed standards', () => {
    const allowed = new Set(['https://pages.nist.gov/800-63-4/sp800-63b.html', 'https://zxcvbn-ts.github.io/zxcvbn/']);
    for (const language of languages) {
      for (const id of studyModuleIds) {
        for (const ref of studyModules[language][id].advanced.standards) {
          expect(ref.label.trim().length).toBeGreaterThan(0);
          expect(allowed, `${id} cites ${ref.url}`).toContain(ref.url);
        }
      }
    }
  });

  it('declares the expected track set', () => {
    expect([...tracks]).toEqual(['base', 'advanced']);
  });
});

describe('study synthetic-data invariants', () => {
  const text = allProse();

  it('uses only RFC 5737 documentation IPv4 ranges', () => {
    const quads = text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) ?? [];
    for (const quad of quads) {
      const inRange = quad.startsWith('192.0.2.') || quad.startsWith('198.51.100.') || quad.startsWith('203.0.113.');
      expect(inRange, `${quad} is outside the RFC 5737 ranges`).toBe(true);
    }
  });

  it('mentions no real top-level domains in prose', () => {
    expect(text).not.toMatch(/\.(com|net|org|io|gov|edu|mil|biz|xyz|app|dev|cloud|ru|cn)\b/i);
  });
});
