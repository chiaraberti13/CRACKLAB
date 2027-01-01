import { EcosystemQuestionNav } from './EcosystemQuestionNav';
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
    <article className="eco-question-card" aria-labelledby={name + '-q'}>
      <p className="text-sm text-ink-secondary">{exercise.scenario}</p>
      <fieldset className="eco-assessment-options" disabled={done}>
        <legend id={name + '-q'}>{exercise.question}</legend>
        {exercise.options.map((option, index) => (
          <label key={index} className="eco-assessment-option">
            <input type="radio" name={name} checked={choice === index} onChange={() => setChoice(index)} />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      {!done ? (
        <div className="eco-actions">
          <button
            type="button"
            className="ds-btn ds-btn-primary"
            disabled={choice === null}
            onClick={() => {
              if (choice === null) return;
              setDone(true);
              recordAnswer(id, choice === right);
            }}
          >
            {ui.answerButton}
          </button>
        </div>
      ) : (
        <div aria-live="polite" className="mt-2">
          <div className="eco-assessment-feedback" data-correct={choice === right}>
            <span aria-hidden="true">{choice === right ? '✓' : '✗'}</span>
            <p role="status">
              <strong>{choice === right ? ui.correct : ui.wrong}</strong>
            </p>
          </div>
          <h3 className="mt-2 text-sm font-semibold">{ui.explanationsTitle}</h3>
          <ul className="mt-1 space-y-2">
            {exercise.options.map((option, index) => {
              const misconception = distractorMisconceptions[id][index as 0 | 1 | 2];
              return (
                <li key={index} className="eco-assessment-feedback assess-why" data-correct={index === right}>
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
      <header className="eco-assessment-head">
        <p className="ds-eyebrow">CrackLab</p>
        <h1 className="ds-h1">{ui.title}</h1>
        <p className="ds-lead">{ui.intro}</p>
      </header>
      <section className="eco-controls" aria-label={language === 'it' ? 'Progressi' : 'Progress'}>
        <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
          {ui.syntheticNote}
        </div>
        <p role="status">{ui.progress(answered.length, exerciseIds.length, correct)}</p>
        <p>
          <small>{ui.storageNote}</small>
        </p>
        <button
          type="button"
          className="ds-btn ds-btn--sm"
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
          <h2 className="ds-h2">{ui.groupNames[group]}</h2>
          {exerciseIds
            .filter((id) => exerciseGroup[id] === group)
            .map((id) => (
              <div key={id + round} hidden={focused && id !== active}>
                <ExerciseCard id={id} language={language} />
              </div>
            ))}
        </section>
      ))}
      <section className="eco-assessment-review" aria-label={ui.reviewTitle}>
        <h2 className="mt-0!">{ui.reviewTitle}</h2>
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
