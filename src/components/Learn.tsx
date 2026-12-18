import { CaseComparison } from './CaseComparison';
import { SectionIcon } from './icons';
import { useEffect, useState } from 'react';
import { lessonIds, lessonIndex, lessons, type LessonId } from '../lessons/catalog';
import { scene } from '../lessons/scene';
import { labCategories, labs, type LabCategory } from '../labs/catalog';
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
  if (id) {
    // A lesson is open: the index becomes a compact side navigation.
    return (
      <>
        <nav aria-label={copy.title} className="panel">
          <ul className="space-y-2">
            {lessonIds.map((k) => (
              <li key={k}>
                <a
                  href={'/laboratori/' + k + '/'}
                  aria-current={k === id ? 'page' : undefined}
                  className="inline-block py-1 aria-[current=page]:font-semibold"
                >
                  {lessons[language][k].title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Exercise id={id} language={language} />
      </>
    );
  }
  // A simulated lab is open at its own slug: render the matching tool.
  const lab = isEventLab ? (
    <AuthEventsLab language={language} />
  ) : isIamLab ? (
    <IamLab language={language} />
  ) : isMfaLab ? (
    <MfaPushLab language={language} />
  ) : isSiemLab ? (
    <SiemLab language={language} />
  ) : isFedLab ? (
    <FederationLab language={language} />
  ) : isPortalLab ? (
    <AccessPortalLab language={language} />
  ) : isVaultLab ? (
    <VaultLab language={language} />
  ) : isIamConsole ? (
    <IamConsoleLab language={language} />
  ) : isCaseReplay ? (
    <CaseReplayLab language={language} />
  ) : isCaLab ? (
    <ConditionalAccessLab language={language} />
  ) : isLockoutLab ? (
    <LockoutLab language={language} />
  ) : null;
  if (lab) return lab;
  return <Catalog language={language} missing={!!slug} />;
}

const categoryNames = {
  it: {
    credentials: 'Credenziali',
    authentication: 'Autenticazione',
    authorization: 'Autorizzazione',
    investigation: 'Analisi delle evidenze'
  },
  en: {
    credentials: 'Credentials',
    authentication: 'Authentication',
    authorization: 'Authorization',
    investigation: 'Evidence analysis'
  }
};
const levelNames = {
  it: { base: 'Base', intermediate: 'Intermedio', advanced: 'Avanzato' },
  en: { base: 'Foundation', intermediate: 'Intermediate', advanced: 'Advanced' }
};

function Catalog({ language, missing }: { language: Language; missing: boolean }) {
  const copy = lessonIndex[language];
  const it = language === 'it';
  const [category, setCategory] = useState<LabCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase(language);
  const matching = labs.filter(
    (lab) =>
      (category === 'all' || lab.category === category) &&
      (!term ||
        [lab[language].title, lab[language].objective, lab[language].prerequisite].some((text) =>
          text.toLocaleLowerCase(language).includes(term)
        ))
  );
  return (
    <div className="space-y-6">
      <section aria-labelledby="experiment-index">
        <h2 id="experiment-index" className="flex items-center gap-2.5 text-lg font-semibold text-ink-primary">
          <SectionIcon section="capisci" className="h-6 w-6 shrink-0 text-accent" />
          {copy.title}
        </h2>
        <p className="mt-1 text-ink-secondary">{missing ? copy.missingLesson : copy.introduction}</p>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {lessonIds.map((id) => (
            <li key={id}>
              <a
                href={'/laboratori/' + id + '/'}
                className="flex h-full flex-col gap-2 rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent"
              >
                <span className="font-semibold text-ink-primary">{lessons[language][id].title}</span>
                <span className="text-sm text-ink-secondary">{controls[language][lessonIds.indexOf(id)]}</span>
                <span className="mt-auto text-sm font-medium text-accent">
                  {it ? 'Apri esperimento →' : 'Open experiment →'}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="specialist-index">
        <div className="rounded-xl border border-stroke bg-surface p-4 sm:p-5">
          <h2 id="specialist-index" className="text-lg font-semibold text-ink-primary">
            {it ? 'Laboratori specialistici' : 'Specialist labs'}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            {it
              ? 'Configura controlli, osserva risultati e interpreta evidenze in ambienti sintetici.'
              : 'Configure controls, observe outcomes and interpret evidence in synthetic environments.'}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span>{it ? 'Cerca laboratorio' : 'Search labs'}</span>
              <input
                className="ds-input w-full"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span>{it ? 'Area' : 'Area'}</span>
              <select
                className="ds-select w-full"
                value={category}
                onChange={(event) => setCategory(event.target.value as LabCategory | 'all')}
              >
                <option value="all">{it ? 'Tutte' : 'All'}</option>
                {labCategories.map((key) => (
                  <option key={key} value={key}>
                    {categoryNames[language][key]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm text-ink-muted" role="status">
            {matching.length} / {labs.length} {it ? 'laboratori' : 'labs'}
          </p>
        </div>
        {matching.length === 0 ? (
          <div className="ds-state mt-4">
            <p>{it ? 'Nessun laboratorio corrispondente.' : 'No matching labs.'}</p>
            <button
              type="button"
              className="ds-btn mt-2"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
            >
              {it ? 'Azzera filtri' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matching.map((lab) => (
              <li key={lab.slug}>
                <a
                  href={'/laboratori/' + lab.slug + '/'}
                  className="flex h-full flex-col gap-2 rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent"
                >
                  <span className="flex flex-wrap gap-2 text-xs">
                    <span className="ds-badge">{categoryNames[language][lab.category]}</span>
                    <span className="ds-badge">{levelNames[language][lab.level]}</span>
                  </span>
                  <span className="font-semibold text-ink-primary">{lab[language].title}</span>
                  <span className="text-sm text-ink-secondary">{lab[language].objective}</span>
                  <span className="mt-auto text-xs text-ink-muted">
                    {it ? 'Prerequisito: ' : 'Prerequisite: '}
                    {lab[language].prerequisite}
                  </span>
                  <span className="mt-1 text-sm font-medium text-accent">
                    {it ? 'Apri laboratorio →' : 'Open lab →'}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
