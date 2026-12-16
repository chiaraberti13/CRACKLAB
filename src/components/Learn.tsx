import { CaseComparison } from './CaseComparison';
import { useEffect, useState } from 'react';
import { lessonIds, lessonIndex, lessons, type LessonId } from '../lessons/catalog';
import { scene } from '../lessons/scene';
import type { Language } from '../store';
import { IamLab, IAM_LAB_SLUG, iamTitle } from './IamLab';
import { AuthEventsLab } from './AuthEventsLab';
import { AUTH_LAB_SLUG } from '../labs/authEvents';
import { labUi } from '../labs/authEventsCatalog';
import { MfaPushLab, MFA_LAB_TITLE } from './MfaPushLab';
import { MFA_LAB_SLUG } from '../labs/mfaPush';
import { SiemLab, SIEM_LAB_TITLE } from './SiemLab';
import { SIEM_LAB_SLUG } from '../labs/siem';
import { FederationLab, FED_LAB_TITLE } from './FederationLab';
import { FED_LAB_SLUG } from '../labs/federation';
import { AccessPortalLab, PORTAL_LAB_TITLE } from './AccessPortalLab';
import { PORTAL_LAB_SLUG } from '../labs/accessPortal';
import { VaultLab, VAULT_LAB_TITLE } from './VaultLab';
import { VAULT_LAB_SLUG } from '../labs/vault';
import { IamConsoleLab, IAM_CONSOLE_TITLE } from './IamConsoleLab';
import { IAM_CONSOLE_SLUG } from '../labs/iamConsole';
import { CaseReplayLab, CASE_REPLAY_TITLE } from './CaseReplayLab';
import { CASE_REPLAY_SLUG } from '../labs/caseReplay';
import { ConditionalAccessLab, CA_LAB_TITLE } from './ConditionalAccessLab';
import { CA_LAB_SLUG } from '../labs/conditionalAccess';
import { LockoutLab, LOCKOUT_LAB_TITLE } from './LockoutLab';
import { LOCKOUT_LAB_SLUG } from '../labs/lockout';
const controls = {
  it: ['Salt unici', 'Salt unico', 'Correlazione tra account', 'Secondo fattore richiesto'],
  en: ['Unique salts', 'Unique salt', 'Cross-account correlation', 'Second factor required']
};

function Exercise({ id, language }: { id: LessonId; language: Language }) {
  const it = language === 'it',
    lesson = lessons[language][id];
  const [prediction, predict] = useState<number | null>(null),
    [revealed, reveal] = useState(false),
    [guard, setGuard] = useState(true),
    [quiz, setQuiz] = useState<number | null>(null);
  const [answers, setAnswers] = useState({ responses: 0, correct: 0 });
  function answer(choice: number) {
    if (quiz === null)
      setAnswers((previous) => ({
        responses: previous.responses + 1,
        correct: previous.correct + Number(choice === lesson.answer)
      }));
    setQuiz(choice);
  }
  const rows = scene(id, guard, language);
  // SVG content is sourced exclusively from the fixed lesson catalog.
  const card =
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="380" viewBox="0 0 900 380"><rect width="900" height="380" fill="#141925"/><g fill="#eef1f7" font-family="sans-serif"><text x="40" y="60" font-size="28">CrackLab</text><text x="40" y="140" font-size="23">' +
    lesson.title +
    '</text>' +
    lesson.defense
      .match(/.{1,56}(?:\s|$)|\S+/g)
      ?.map((line, i) => '<text x="40" y="' + (220 + i * 35) + '" font-size="21">' + line.trim() + '</text>')
      .join('') +
    '</g></svg>';
  return (
    <article className="panel">
      <h2>{lesson.title}</h2>
      <fieldset disabled={revealed}>
        <legend>{it ? 'La tua previsione' : 'Your prediction'}</legend>
        {lesson.prediction.map((choice, i) => (
          <button className="ds-btn" key={i} aria-pressed={prediction === i} onClick={() => predict(i)}>
            {choice}
          </button>
        ))}
      </fieldset>
      <button
        className="ds-btn ds-btn-primary"
        disabled={prediction === null}
        onClick={() => {
          if (revealed) {
            predict(null);
            setQuiz(null);
            setGuard(true);
          }
          reveal(!revealed);
        }}
      >
        {revealed ? (it ? 'Ricomincia' : 'Restart') : it ? 'Mostra l’esperimento' : 'Show experiment'}
      </button>
      <p role="status" className="empty:m-0!">
        {revealed &&
          (prediction === lesson.correct
            ? it
              ? 'Previsione corretta.'
              : 'Correct prediction.'
            : it
              ? 'Osserva dove cambia il risultato.'
              : 'Look for where the outcome changes.')}
      </p>
      {revealed && (
        <div className="scene-step">
          <h3>{lesson.evidence}</h3>
          <label className="block">
            <input className="ds-check" type="checkbox" checked={guard} onChange={(e) => setGuard(e.target.checked)} />{' '}
            {controls[language][lessonIds.indexOf(id)]}
          </label>
          <dl aria-live="polite" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="rounded border border-stroke p-3">
                <dt>{k}</dt>
                <dd className="font-mono text-defense">{v}</dd>
              </div>
            ))}
          </dl>
          <p>{lesson.explanation}</p>
          <p>
            <strong>{it ? 'Limite del modello' : 'Model limit'}</strong> · {lesson.limit}
          </p>
          <p>
            <strong>{it ? 'Difesa' : 'Defense'}</strong> · {lesson.defense}
          </p>
          <CaseComparison language={language} online={id === 'lockout' || id === 'mfa'} />
          <details>
            <summary>{it ? 'Verifica cosa hai capito' : 'Check your understanding'}</summary>
            <fieldset>
              <legend>{lesson.quiz}</legend>
              {lesson.choices.map((choice, i) => (
                <button className="ds-btn" key={i} aria-pressed={quiz === i} onClick={() => answer(i)}>
                  {choice}
                </button>
              ))}
            </fieldset>
            <p role="status">
              {quiz === null
                ? ''
                : quiz === lesson.answer
                  ? it
                    ? 'Corretto.'
                    : 'Correct.'
                  : (it ? 'Riprova. ' : 'Try again. ') + lesson.explanation}
            </p>
          </details>
          {answers.responses > 0 && (
            <details>
              <summary>{it ? 'Risultati della lezione' : 'Lesson results'}</summary>
              <p>
                {it ? 'Prime risposte corrette in questa pagina' : 'Correct first responses on this page'}:{' '}
                {answers.correct} / {answers.responses}.{' '}
                {it
                  ? 'Ricomincia per una nuova prova. I conteggi si azzerano uscendo dalla pagina.'
                  : 'Restart for a new trial. Counts reset when you leave the page.'}
              </p>
              <a
                href={
                  'data:application/json;charset=utf-8,' +
                  encodeURIComponent(JSON.stringify({ lesson: id, ...answers }))
                }
                download={'cracklab-quiz-' + id + '.json'}
              >
                {it ? 'Esporta i conteggi anonimi' : 'Export anonymous counts'}
              </a>
            </details>
          )}
          <a download={'cracklab-' + id + '.svg'} href={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(card)}>
            {it ? 'Scarica la scheda didattica' : 'Download lesson card'}
          </a>
        </div>
      )}
    </article>
  );
}
export function Learn({ language }: { language: Language }) {
  const slug = location.pathname.split('/')[2];
  const id = lessonIds.find((x) => x === slug);
  const isEventLab = slug === AUTH_LAB_SLUG;
  const isIamLab = slug === IAM_LAB_SLUG;
  const isMfaLab = slug === MFA_LAB_SLUG;
  const isSiemLab = slug === SIEM_LAB_SLUG;
  const isFedLab = slug === FED_LAB_SLUG;
  const isPortalLab = slug === PORTAL_LAB_SLUG;
  const isVaultLab = slug === VAULT_LAB_SLUG;
  const isIamConsole = slug === IAM_CONSOLE_SLUG;
  const isCaseReplay = slug === CASE_REPLAY_SLUG;
  const isCaLab = slug === CA_LAB_SLUG;
  const isLockoutLab = slug === LOCKOUT_LAB_SLUG;
  const copy = lessonIndex[language];
  const eventLab = labUi[language];
  const title = id
    ? lessons[language][id].title
    : isEventLab
      ? eventLab.title
      : isIamLab
        ? iamTitle[language]
        : isMfaLab
          ? MFA_LAB_TITLE[language]
          : isSiemLab
            ? SIEM_LAB_TITLE[language]
            : isFedLab
              ? FED_LAB_TITLE[language]
              : isPortalLab
                ? PORTAL_LAB_TITLE[language]
                : isVaultLab
                  ? VAULT_LAB_TITLE[language]
                  : isIamConsole
                    ? IAM_CONSOLE_TITLE[language]
                    : isCaseReplay
                      ? CASE_REPLAY_TITLE[language]
                      : isCaLab
                        ? CA_LAB_TITLE[language]
                        : isLockoutLab
                          ? LOCKOUT_LAB_TITLE[language]
                          : copy.title;
  useEffect(() => {
    document.title = title + ' · CrackLab';
  }, [title]);
  const inLab = Boolean(
    id ||
      isEventLab ||
      isIamLab ||
      isMfaLab ||
      isSiemLab ||
      isFedLab ||
      isPortalLab ||
      isVaultLab ||
      isIamConsole ||
      isCaseReplay ||
      isCaLab ||
      isLockoutLab
  );
  const entries = [
    ...lessonIds.map((k) => ({ slug: k, title: lessons[language][k].title, current: k === id })),
    { slug: AUTH_LAB_SLUG, title: eventLab.title, current: isEventLab },
    { slug: IAM_LAB_SLUG, title: iamTitle[language], current: isIamLab },
    { slug: MFA_LAB_SLUG, title: MFA_LAB_TITLE[language], current: isMfaLab },
    { slug: SIEM_LAB_SLUG, title: SIEM_LAB_TITLE[language], current: isSiemLab },
    { slug: FED_LAB_SLUG, title: FED_LAB_TITLE[language], current: isFedLab },
    { slug: PORTAL_LAB_SLUG, title: PORTAL_LAB_TITLE[language], current: isPortalLab },
    { slug: VAULT_LAB_SLUG, title: VAULT_LAB_TITLE[language], current: isVaultLab },
    { slug: IAM_CONSOLE_SLUG, title: IAM_CONSOLE_TITLE[language], current: isIamConsole },
    { slug: CASE_REPLAY_SLUG, title: CASE_REPLAY_TITLE[language], current: isCaseReplay },
    { slug: CA_LAB_SLUG, title: CA_LAB_TITLE[language], current: isCaLab },
    { slug: LOCKOUT_LAB_SLUG, title: LOCKOUT_LAB_TITLE[language], current: isLockoutLab }
  ];
  return (
    <>
      <nav aria-label={copy.title} className="panel">
        {!inLab && (
          <>
            <h2>{copy.title}</h2>
            <p>{slug ? copy.missingLesson : copy.introduction}</p>
          </>
        )}
        <ul className={inLab ? 'flex flex-wrap gap-x-2 gap-y-1' : 'grid grid-cols-1 gap-2 sm:grid-cols-2'}>
          {entries.map((entry) => (
            <li key={entry.slug}>
              <a
                href={'/laboratori/' + entry.slug + '/'}
                aria-current={entry.current ? 'page' : undefined}
                className={
                  inLab
                    ? 'inline-flex min-h-11 items-center rounded-lg px-3 aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold'
                    : 'flex h-full min-h-11 items-center rounded-lg border border-stroke px-3 py-2 hover:border-accent'
                }
              >
                {entry.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {id && <Exercise id={id} language={language} />}
      {isEventLab && <AuthEventsLab language={language} />}
      {isIamLab && <IamLab language={language} />}
      {isMfaLab && <MfaPushLab language={language} />}
      {isSiemLab && <SiemLab language={language} />}
      {isFedLab && <FederationLab language={language} />}
      {isPortalLab && <AccessPortalLab language={language} />}
      {isVaultLab && <VaultLab language={language} />}
      {isIamConsole && <IamConsoleLab language={language} />}
      {isCaseReplay && <CaseReplayLab language={language} />}
      {isCaLab && <ConditionalAccessLab language={language} />}
      {isLockoutLab && <LockoutLab language={language} />}
    </>
  );
}
