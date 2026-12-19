import { describe, expect, it } from 'vitest';
import { conditionalTrace, federationTrace, portalTrace, vaultTrace } from './causalTraceCatalog';

describe('causal trace catalog', () => {
  it('keeps equivalent IT/EN stages for every laboratory state', () => {
    for (const getSteps of [
      (language: 'it' | 'en') => portalTrace(language, 'signin', false),
      (language: 'it' | 'en') => portalTrace(language, 'result', true),
      (language: 'it' | 'en') => conditionalTrace(language, false),
      (language: 'it' | 'en') => conditionalTrace(language, true),
      (language: 'it' | 'en') => federationTrace(language, false),
      (language: 'it' | 'en') => federationTrace(language, true),
      (language: 'it' | 'en') => vaultTrace(language, false),
      (language: 'it' | 'en') => vaultTrace(language, true)
    ]) {
      const italian = getSteps('it');
      const english = getSteps('en');
      expect(italian).toHaveLength(english.length);
      for (const steps of [italian, english]) {
        expect(new Set(steps.map(({ title }) => title)).size).toBe(steps.length);
        expect(steps.every(({ title, detail }) => title.trim().length > 0 && detail.trim().length > 0)).toBe(true);
      }
    }
  });

  it('only updates the terminal detail when the real operation is completed', () => {
    for (const getSteps of [
      (done: boolean) => portalTrace('it', done ? 'result' : 'signin', false),
      (done: boolean) => conditionalTrace('it', done),
      (done: boolean) => federationTrace('it', done),
      (done: boolean) => vaultTrace('it', done)
    ]) {
      expect(getSteps(false).slice(0, -1)).toEqual(getSteps(true).slice(0, -1));
      expect(getSteps(false).at(-1)?.detail).not.toEqual(getSteps(true).at(-1)?.detail);
    }
  });
});
