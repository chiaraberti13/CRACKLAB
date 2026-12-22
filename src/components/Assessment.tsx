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
    <article className="panel" aria-labelledby={name + '-q'}>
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
  const it = language === 'it';
  const active = exerciseIds[current]!;
  useEffect(() => {
    document.title = ui.title + ' · CrackLab';
  }, [ui.title]);

  const answered = exerciseIds.filter((id) => progress[id]);
  const correct = answered.filter((id) => progress[id]?.correct).length;
  const wrong = answered.filter((id) => progress[id] && !progress[id].correct);

  return (
    <>
      <section className="eco-assessment-head panel cl-intro" aria-label={ui.title}>
        <p className="ds-eyebrow">CrackLab</p>
        <h2>{ui.title}</h2>
        <p>{ui.intro}</p>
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

      <section className="panel" aria-label={it ? 'Percorso di verifica' : 'Assessment journey'}>
        <h3 className="mt-0!">{it ? 'Percorso di verifica' : 'Assessment journey'}</h3>
        <p className="text-sm text-ink-secondary">
          {it
            ? 'Ragiona su una decisione alla volta o consulta tutto l’indice. Le risposte di questa visita restano disponibili quando cambi esercizio.'
            : 'Work on one decision at a time or browse the full index. Answers from this visit remain available when you move between exercises.'}
        </p>
        <div
          className="mt-3 flex flex-wrap gap-2"
          role="group"
          aria-label={it ? 'Modalità di visualizzazione' : 'View mode'}
        >
          <button type="button" className="ds-btn" aria-pressed={focused} onClick={() => setFocused(true)}>
            {it ? 'Un esercizio' : 'One exercise'}
          </button>
          <button type="button" className="ds-btn" aria-pressed={!focused} onClick={() => setFocused(false)}>
            {it ? 'Indice completo' : 'Full index'}
          </button>
        </div>
        {focused && (
          <>
            <label className="mt-3 flex flex-col gap-1">
              <span>{it ? 'Scegli esercizio' : 'Choose exercise'}</span>
              <select
                className="ds-select w-full"
                value={current}
                onChange={(event) => setCurrent(Number(event.target.value))}
              >
                {exerciseIds.map((id, index) => (
                  <option value={index} key={id}>
                    {index + 1}. {ui.groupNames[exerciseGroup[id]]} — {exercises[language][id].question}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-3 text-sm text-ink-secondary" aria-live="polite">
              {it ? 'Esercizio' : 'Exercise'} {current + 1} / {exerciseIds.length} ·{' '}
              {ui.groupNames[exerciseGroup[active]]}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="ds-btn"
                disabled={current === 0}
                onClick={() => setCurrent((index) => index - 1)}
              >
                {it ? 'Precedente' : 'Previous'}
              </button>
              <button
                type="button"
                className="ds-btn"
                disabled={current === exerciseIds.length - 1}
                onClick={() => setCurrent((index) => index + 1)}
              >
                {it ? 'Successivo' : 'Next'}
              </button>
            </div>
          </>
        )}
      </section>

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
    </>
  );
}
