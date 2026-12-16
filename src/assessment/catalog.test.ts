import { describe, expect, it } from 'vitest';
import { studyModuleIds } from '../study/catalog';
import {
  answers,
  assessmentUi,
  canonicalMisconceptions,
  distractorMisconceptions,
  exerciseGroup,
  exerciseGroups,
  exerciseIds,
  exercises,
  groupModule,
  misconceptionLabels,
  misconceptions
} from './catalog';

const languages = ['it', 'en'] as const;

describe('assessment catalog', () => {
  it('defines every exercise in both languages with three explained options', () => {
    for (const language of languages) {
      expect(Object.keys(exercises[language]).sort()).toEqual([...exerciseIds].sort());
      for (const id of exerciseIds) {
        const exercise = exercises[language][id];
        expect(exercise.scenario.trim().length).toBeGreaterThan(20);
        expect(exercise.question.trim().length).toBeGreaterThan(5);
        expect(exercise.options).toHaveLength(3);
        for (const option of exercise.options) {
          expect(option.text.trim().length).toBeGreaterThan(5);
          expect(option.why.trim().length).toBeGreaterThan(10);
        }
      }
    }
  });

  it('has exactly one correct option per exercise, identical across languages', () => {
    for (const id of exerciseIds) expect([0, 1, 2]).toContain(answers[id]);
    // The correct answer is never systematically the first option.
    expect(new Set(exerciseIds.map((id) => answers[id])).size).toBe(3);
  });

  it('links each exercise to a known group and each group to a guide module', () => {
    for (const id of exerciseIds) expect(exerciseGroups).toContain(exerciseGroup[id]);
    for (const group of exerciseGroups) {
      if (group === 'iam') expect(groupModule[group]).toBeNull();
      else expect(studyModuleIds).toContain(groupModule[group]);
    }
    // Every group has at least one exercise and a localized name.
    for (const group of exerciseGroups) {
      expect(exerciseIds.some((id) => exerciseGroup[id] === group)).toBe(true);
      for (const language of languages) expect(assessmentUi[language].groupNames[group].length).toBeGreaterThan(2);
    }
  });

  it('only uses documentation ranges and .example domains in scenarios', () => {
    const text = languages.flatMap((l) => exerciseIds.map((id) => exercises[l][id].scenario)).join(' ');
    const ips = text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) ?? [];
    for (const ip of ips) expect(ip).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)\./);
    const emails = text.match(/[\w.]+@[\w.]+/g) ?? [];
    for (const email of emails) expect(email.replace(/\.+$/, '')).toMatch(/\.example$/);
  });

  it('keeps the UI catalog identical across languages', () => {
    const keys = (o: unknown, prefix = ''): string[] =>
      typeof o === 'object' && o !== null
        ? Object.entries(o).flatMap(([k, v]) => (typeof v === 'function' ? [prefix + k] : keys(v, prefix + k + '.')))
        : [prefix];
    expect(keys(assessmentUi.en).sort()).toEqual(keys(assessmentUi.it).sort());
    expect(assessmentUi.it.progress(1, 11, 1)).toContain('11');
  });

  it('maps every distractor to a conceptual error and never the correct option (DF-02)', () => {
    for (const id of exerciseIds) {
      const map = distractorMisconceptions[id];
      // Exactly the two non-correct indices are tagged; the correct one is never tagged.
      const tagged = Object.keys(map)
        .map(Number)
        .sort((a, b) => a - b);
      const expected = [0, 1, 2].filter((index) => index !== answers[id]);
      expect(tagged, id).toEqual(expected);
      expect(map[answers[id]], `${id} correct option must not be tagged`).toBeUndefined();
      for (const value of Object.values(map)) expect(misconceptions).toContain(value);
    }
  });

  it('covers every conceptual error AGENTS.md requires (DF-02)', () => {
    const used = new Set(Object.values(distractorMisconceptions).flatMap((m) => Object.values(m)));
    for (const canonical of canonicalMisconceptions)
      expect(used, `missing coverage of ${canonical}`).toContain(canonical);
    // Every vocabulary entry is actually used (no dead categories) and has a label in both languages.
    for (const m of misconceptions) {
      expect(used, `unused misconception ${m}`).toContain(m);
      for (const language of languages) expect(misconceptionLabels[language][m].length).toBeGreaterThan(5);
    }
  });

  it('does not let option length give away the correct answer (DF-01)', () => {
    // Chance level for three options is 1/3 (about 5.7 of 17). Fail well above it, with a little slack.
    for (const language of languages) {
      const longest = exerciseIds.filter((id) => {
        const lengths = exercises[language][id].options.map((o) => o.text.length);
        return lengths[answers[id]] === Math.max(...lengths);
      });
      expect(longest.length, `${language}: ${longest.join(', ')}`).toBeLessThanOrEqual(
        Math.ceil(exerciseIds.length * 0.4)
      );
      // The correct option must never be longer than the longest distractor by more than 25%.
      for (const id of exerciseIds) {
        const lengths = exercises[language][id].options.map((o) => o.text.length);
        const others = lengths.filter((_, index) => index !== answers[id]);
        expect(lengths[answers[id]], `${language}/${id}`).toBeLessThanOrEqual(Math.max(...others) * 1.25);
      }
    }
  });
});
