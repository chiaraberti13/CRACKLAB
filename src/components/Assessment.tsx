import { EcosystemQuestionNav } from './EcosystemQuestionNav';
import '../ecosystem-layout.css';
import { useEffect, useState } from 'react';
import {
  answers,
  assessmentUi,
  distractorMisconceptions,
  exerciseGroup,
  exerciseGroups,
  exerciseIds,
  exercises,
  groupModule,
  misconceptionLabels,
  type ExerciseId
} from '../assessment/catalog';
import { studyModules } from '../study/catalog';
import { useStore, type Language } from '../store';

function ExerciseCard({ id, language }: { id: ExerciseId; language: Language }) {
  const ui = assessmentUi[language];
  const exercise = exercises[language][id];
  const recordAnswer = useStore((s) => s.recordAnswer);
  const [choice, setChoice] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const right = answers[id];
  const name = 'exercise-' + id;
  return (
    <article className="panel eco-question-card" aria-labelledby={name + '-q'}>
      <p className="text-sm text-ink-secondary">{exercise.scenario}</p>
      <fieldset disabled={done}>
        <legend id={name + '-q'}>{exercise.question}</legend>
        {exercise.options.map((option, index) => (
          <label key={index} className="mt-1 flex min-h-11 cursor-pointer items-start gap-2 py-2">
            <input
              type="radio"
              name={name}
              checked={choice === index}
              onChange={() => setChoice(index)}
              className="mt-1"
            />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      {!done ? (
        <button
          type="button"
          className="ds-btn ds-btn-primary mt-2"
          disabled={choice === null}
          onClick={() => {
            if (choice === null) return;
            setDone(true);
            recordAnswer(id, choice === right);
          }}
        >
          {ui.answerButton}
        </button>
      ) : (
        <div aria-live="polite" className="mt-2">
          <p role="status" className="font-semibold">
            {choice === right ? ui.correct : ui.wrong}
          </p>
          <h4 className="mt-2 text-sm font-semibold">{ui.explanationsTitle}</h4>
          <ul className="mt-1 space-y-2">
            {exercise.options.map((option, index) => {
              const misconception = distractorMisconceptions[id][index as 0 | 1 | 2];
              return (
                <li key={index} className="assess-why text-sm text-ink-secondary">
                  <strong>
                    {index === right ? '✓ ' : '✗ '}
                    {index === choice ? ui.yourChoice + ': ' : ''}
                  </strong>
                  {option.text} — {option.why}
                  {misconception && (
                    <span className="mt-1 block text-xs text-ink-muted">
                      {ui.misconceptionPrefix}: {misconceptionLabels[language][misconception]}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

export function Assessment({ language }: { language: Language }) {
  const ui = assessmentUi[language];
  const progress = useStore((s) => s.assessment);
  const resetAssessment = useStore((s) => s.resetAssessment);
  // Changing the key remounts the cards, clearing their local choices after a reset.
  const [round, setRound] = useState(0);
  const [focused, setFocused] = useState(true);
  const [current, setCurrent] = useState(() => {
    const next = exerciseIds.findIndex((id) => !progress[id]);
    return next < 0 ? 0 : next;
  });
  const active = exerciseIds[current]!;
  useEffect(() => {
    document.title = ui.title + ' · CrackLab';
  }, [ui.title]);

  const answered = exerciseIds.filter((id) => progress[id]);
  const correct = answered.filter((id) => progress[id]?.correct).length;
  const wrong = answered.filter((id) => progress[id] && !progress[id].correct);

  return (
    <div className="eco-assessment-shell">
      <section className="eco-assessment-head intro" aria-label={ui.title}>
        <p className="ds-eyebrow">CrackLab</p>
        <h1>{ui.title}</h1>
        <p className="lead">{ui.intro}</p>
        <div
          role="note"
          className="mt-2 rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense"
        >
          {ui.syntheticNote}
        </div>
        <p className="mt-3 text-sm text-ink-muted" aria-live="polite">
          {ui.progress(answered.length, exerciseIds.length, correct)}
        </p>
        <p className="text-xs text-ink-muted">{ui.storageNote}</p>
        <button
          type="button"
          className="ds-btn ds-btn--sm mt-2"
          title={ui.resetNote}
          onClick={() => {
            resetAssessment();
            setRound((value) => value + 1);
            setCurrent(0);
          }}
        >
          {ui.resetButton}
        </button>
      </section>

      <EcosystemQuestionNav
        lang={language}
        count={exerciseIds.length}
        index={current}
        onChange={setCurrent}
        all={!focused}
        onAllChange={(all) => setFocused(!all)}
        answered={answered.length}
        labels={exerciseIds.map((id) => ui.groupNames[exerciseGroup[id]])}
      />
      {exerciseGroups.map((group) => (
        <section
          key={group + round}
          hidden={focused && exerciseGroup[active] !== group}
          aria-label={ui.groupNames[group]}
        >
          <h3 className="mt-6">{ui.groupNames[group]}</h3>
          {exerciseIds
            .filter((id) => exerciseGroup[id] === group)
            .map((id) => (
              <div key={id + round} hidden={focused && id !== active}>
                <ExerciseCard id={id} language={language} />
              </div>
            ))}
        </section>
      ))}
      <section className="panel" aria-label={ui.reviewTitle}>
        <h3 className="mt-0!">{ui.reviewTitle}</h3>
        {wrong.length === 0 ? (
          <p className="text-sm text-ink-muted">{ui.reviewEmpty}</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">{ui.reviewIntro}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {wrong.map((id) => {
                const moduleId = groupModule[exerciseGroup[id]];
                return (
                  <li key={id}>
                    {exercises[language][id].question}{' '}
                    <a href={moduleId === null ? '/laboratori/privilegi-iam/' : '/guida/' + moduleId + '/'}>
                      {moduleId === null
                        ? ui.groupNames.iam
                        : ui.openGuide + ': ' + studyModules[language][moduleId].title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
