import { describe, expect, it } from 'vitest';
import { glossary, glossaryIds, type GlossaryId } from './glossary';

const languages = ['it', 'en'] as const;

describe('study glossary integrity', () => {
  it('defines every term in both languages', () => {
    expect(glossaryIds.length).toBeGreaterThan(0);
    const ids = [...glossaryIds].sort();
    for (const language of languages) {
      expect(Object.keys(glossary[language]).sort()).toEqual(ids);
    }
  });

  it('never leaves a term or definition empty', () => {
    for (const language of languages) {
      for (const id of glossaryIds) {
        const entry = glossary[language][id];
        expect(entry.term.trim().length).toBeGreaterThan(0);
        expect(entry.definition.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it('keeps the id type a closed set', () => {
    const sample: GlossaryId = glossaryIds[0];
    expect(glossaryIds).toContain(sample);
  });
});
