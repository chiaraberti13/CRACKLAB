import { useEffect, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  MonitorPlay,
  FlaskConical,
  PencilRuler,
  ArrowLeft,
  ArrowRight,
  Database,
  Globe,
  Timer,
  DatabaseZap,
  ListChecks,
  FileSearch,
  UserSearch
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Topic icon for each study module: the card tile shows what the module is about. */
const MODULE_ICON: Record<string, LucideIcon> = {
  'storage-and-salt': Database,
  'online-attacks': Globe,
  'time-and-cost': Timer,
  'breach-exposure': DatabaseZap,
  'password-policy': ListChecks,
  'incident-artifacts': FileSearch,
  'iam-detection': UserSearch
};
import { InfoNote } from './InfoNote';
import { labs } from '../labs/catalog';
import { lessons, type LessonId } from '../lessons/catalog';
import {
  moduleScenario,
  studyModuleIds,
  studyModules,
  studyUi,
  tracks,
  type StudyModule,
  type StudyModuleId,
  type StudyUi,
  type Track
} from '../study/catalog';
import { glossary, type GlossaryId } from '../study/glossary';
import { scenarioMeta, scenarios, simulateUi } from '../sim/catalog';
import type { Language } from '../store';

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-secondary">
      {items.map((line, index) => (
        <li key={index}>{line}</li>
      ))}
    </ul>
  );
}

/** One glossary term as a dismissible inline definition (Escape / outside click). */
function Term({ id, language, closeLabel }: { id: GlossaryId; language: Language; closeLabel: string }) {
  const entry = glossary[language][id];
  return (
    <InfoNote label={entry.term} closeLabel={closeLabel}>
      {entry.definition}
    </InfoNote>
  );
}

function BaseView({ module: m, ui }: { module: StudyModule; ui: StudyUi }) {
  return (
    <div className="scene-step">
      <h3>{ui.objectivesTitle}</h3>
      <Bullets items={m.base.objectives} />
      <h3>{ui.intuitionTitle}</h3>
      <p>{m.base.intuition}</p>
      <h3>{ui.guidedTitle}</h3>
      <dl className="mt-2 space-y-3">
        {m.base.guidedParams.map((p) => (
          <div key={p.label}>
            <dt className="font-mono text-sm font-semibold text-ink-primary">{p.label}</dt>
            <dd className="mt-0.5 text-ink-secondary">{p.body}</dd>
          </div>
        ))}
      </dl>
      <h3>{ui.mistakesTitle}</h3>
      <Bullets items={m.base.commonMistakes} />
    </div>
  );
}

function AdvancedView({ module: m, ui }: { module: StudyModule; ui: StudyUi }) {
  return (
    <div className="scene-step">
      <h3>{ui.internalsTitle}</h3>
      <p>{m.advanced.internals}</p>
      {m.advanced.standards.length > 0 && (
        <>
          <h3>{ui.standardsTitle}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {m.advanced.standards.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noopener noreferrer">
                  {ref.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>{ui.edgeCasesTitle}</h3>
      <Bullets items={m.advanced.edgeCases} />
      <h3>{ui.correlationTitle}</h3>
      <p>{m.advanced.correlation}</p>
      <h3>{ui.limitsTitle}</h3>
      <p>{m.advanced.limits}</p>
    </div>
  );
}

function Checklist({ module: m, ui }: { module: StudyModule; ui: StudyUi }) {
  const groups: [string, string[], boolean][] = [
    [ui.before, m.checklist.before, false],
    [ui.during, m.checklist.during, false],
    [ui.after, m.checklist.after, false],
    [ui.doNot, m.checklist.doNot, true]
  ];
  return (
    <section className="panel eco-manual-panel" id="study-checklist" aria-label={ui.checklistTitle}>
      <h3 className="mt-0!">{ui.checklistTitle}</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {groups.map(([title, items, warn]) => (
          <div key={title}>
            <h4 className={`text-xs font-semibold uppercase tracking-wide ${warn ? 'text-attack' : 'text-ink-muted'}`}>
              {title}
            </h4>
            <Bullets items={items} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Glossary({ ids, language, ui }: { ids: GlossaryId[]; language: Language; ui: StudyUi }) {
  return (
    <section className="panel eco-manual-panel" id="study-glossary" aria-label={ui.glossaryTitle}>
      <h3 className="mt-0!">{ui.glossaryTitle}</h3>
      <p className="text-sm text-ink-muted">{ui.glossaryHint}</p>
      <div className="mt-1 flex flex-wrap">
        {ids.map((id) => (
          <Term key={id} id={id} language={language} closeLabel={ui.closeNote} />
        ))}
      </div>
    </section>
  );
}

function RelatedSimulation({ id, language, ui }: { id: StudyModuleId; language: Language; ui: StudyUi }) {
  const scenario = moduleScenario[id];
  const sim = simulateUi[language];
  const meta = scenarioMeta[scenario];
  return (
    <section className="panel eco-manual-panel" id="study-simulation" aria-label={ui.relatedTitle}>
      <h3 className="mt-0!">{ui.relatedTitle}</h3>
      <a
        href={'/simula/' + scenario + '/'}
        className="flex flex-col gap-2 rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent"
      >
        <span className="font-semibold text-accent">{ui.openSimulation}</span>
        <span className="text-sm text-ink-secondary">{scenarios[language][scenario].title}</span>
        <span className="flex flex-wrap gap-2 pt-1">
          <span className="inline-block rounded bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
            {sim.difficulty[meta.difficulty]}
          </span>
          <span className="inline-block rounded bg-assumption-soft px-2 py-0.5 text-xs font-medium text-assumption">
            {sim.type[meta.type]}
          </span>
        </span>
      </a>
    </section>
  );
}

const practiceLinks: Record<
  StudyModuleId,
  { labs?: readonly (typeof labs)[number]['slug'][]; lessons?: readonly LessonId[]; tools?: true }
> = {
  'storage-and-salt': { lessons: ['same-password', 'salt'] },
  'online-attacks': {
    labs: ['portale-accessi', 'richieste-mfa', 'blocco-account', 'eventi-autenticazione'],
    lessons: ['lockout', 'mfa']
  },
  'time-and-cost': { tools: true, lessons: ['salt'] },
  'breach-exposure': { labs: ['vault-password'] },
  'password-policy': { tools: true, labs: ['blocco-account', 'vault-password'] },
  'incident-artifacts': { labs: ['eventi-autenticazione', 'correlazione-siem', 'taccuino-caso'] },
  'iam-detection': {
    labs: ['privilegi-iam', 'console-iam', 'accesso-condizionale', 'accesso-federato', 'taccuino-caso']
  }
};

function RelatedPractice({ id, language }: { id: StudyModuleId; language: Language }) {
  const it = language === 'it';
  const picks = practiceLinks[id];
  const related = labs.filter((lab) => picks.labs?.includes(lab.slug));
  return (
    <section className="panel eco-manual-panel" aria-labelledby="related-practice">
      <h3 id="related-practice" className="mt-0!">
        {it ? 'Metti in pratica il concetto' : 'Put the concept into practice'}
      </h3>
      <p className="text-sm text-ink-secondary">
        {it
          ? 'Scegli un’attività collegata agli obiettivi di questo capitolo.'
          : 'Choose an activity connected to the goals of this chapter.'}
      </p>
      <ul className="eco-grid eco-practice-grid">
        {related.map((lab) => (
          <li key={lab.slug}>
            <a className="eco-card" href={'/laboratori/' + lab.slug + '/'}>
              <span className="eco-tile" aria-hidden="true">
                <FlaskConical />
              </span>
              <span className="eco-card-title">{lab[language].title}</span>
              <span className="eco-card-desc">{lab[language].objective}</span>
              <span className="eco-actions">
                {it ? 'Apri' : 'Open'} <ArrowRight aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
        {(picks.lessons ?? []).map((lesson) => (
          <li key={lesson}>
            <a className="eco-card" href={'/laboratori/' + lesson + '/'}>
              <span className="eco-tile" aria-hidden="true">
                <FlaskConical />
              </span>
              <span className="eco-card-title">{lessons[language][lesson].title}</span>
              <span className="eco-card-desc">{lessons[language][lesson].summary}</span>
              <span className="eco-actions">
                {it ? 'Apri esperimento' : 'Open experiment'} <ArrowRight aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
        {picks.tools && (
          <li>
            <a className="eco-card" href="/strumenti/">
              <span className="eco-tile" aria-hidden="true">
                <PencilRuler />
              </span>
              <span className="eco-card-title">
                {it ? 'Strumenti e misure locali' : 'Tools and local measurements'}
              </span>
              <span className="eco-card-desc">
                {it
                  ? 'Confronta ipotesi e misurazioni effettuate sul dispositivo.'
                  : 'Compare assumptions and measurements made on the device.'}
              </span>
              <span className="eco-actions">
                {it ? 'Apri' : 'Open'} <ArrowRight aria-hidden="true" />
              </span>
            </a>
          </li>
        )}
      </ul>
    </section>
  );
}

function ModulePager({ id, language }: { id: StudyModuleId; language: Language }) {
  const ui = studyUi[language];
  const pos = studyModuleIds.indexOf(id);
  const prev = pos > 0 ? studyModuleIds[pos - 1] : null;
  const next = pos < studyModuleIds.length - 1 ? studyModuleIds[pos + 1] : null;
  if (!prev && !next) return null;
  return (
    <nav className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label={ui.pagerLabel}>
      {prev ? (
        <a
          href={'/guida/' + prev + '/'}
          className="flex flex-col gap-1 rounded-card border border-stroke p-3 no-underline hover:border-accent"
        >
          <span className="text-xs font-medium text-ink-muted">← {ui.prevModule}</span>
          <span className="font-semibold text-ink-primary">{studyModules[language][prev].title}</span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a
          href={'/guida/' + next + '/'}
          className="flex flex-col gap-1 rounded-card border border-stroke p-3 text-right no-underline hover:border-accent"
        >
          <span className="text-xs font-medium text-ink-muted">{ui.nextModule} →</span>
          <span className="font-semibold text-ink-primary">{studyModules[language][next].title}</span>
        </a>
      ) : (
        <span />
      )}
    </nav>
  );
}

function ModuleView({ id, language }: { id: StudyModuleId; language: Language }) {
  const ui = studyUi[language];
  const m = studyModules[language][id];
  const [track, setTrack] = useState<Track>('base');
  return (
    <>
      <nav className="eco-actions" aria-label={ui.title}>
        <a className="ds-btn" href="/guida/">
          <ArrowLeft size={16} aria-hidden="true" /> {ui.backToIndex}
        </a>
      </nav>
      <header className="eco-manual-head">
        <p className="ds-eyebrow">CrackLab</p>
        <h1>{m.title}</h1>
        <p>{m.summary}</p>
      </header>
      <div className="eco-manual-reader">
        <nav className="eco-manual-rail" aria-label={language === 'it' ? 'In questa pagina' : 'On this page'}>
          <h2 className="eco-subhead">{language === 'it' ? 'In questa pagina' : 'On this page'}</h2>
          {[
            ['study-theory', language === 'it' ? 'Teoria' : 'Theory'],
            ['study-checklist', ui.checklistTitle],
            ['study-glossary', ui.glossaryTitle],
            ['related-practice', language === 'it' ? 'Pratica' : 'Practice'],
            ['study-simulation', ui.relatedTitle]
          ].map(([target, label]) => (
            <button
              key={target}
              type="button"
              className="eco-manual-jump"
              onClick={() => {
                const el = document.getElementById(target);
                if (!el) return;
                el.setAttribute('tabindex', '-1');
                el.focus({ preventScroll: true });
                el.scrollIntoView({
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                  block: 'center'
                });
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="eco-manual-body">
          <article className="panel eco-manual-panel" id="study-theory">
            <div
              role="note"
              className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense"
            >
              {ui.syntheticNote}
            </div>
            <div className="ds-seg mt-2" role="group" aria-label={ui.trackLabel}>
              {tracks.map((t) => (
                <button
                  className="ds-btn ds-btn--sm"
                  key={t}
                  type="button"
                  aria-pressed={track === t}
                  onClick={() => setTrack(t)}
                >
                  {ui.track[t]}
                </button>
              ))}
            </div>

            {track === 'base' ? <BaseView module={m} ui={ui} /> : <AdvancedView module={m} ui={ui} />}
          </article>

          <Checklist module={m} ui={ui} />
          <Glossary ids={m.glossary} language={language} ui={ui} />
          <RelatedPractice id={id} language={language} />
          <RelatedSimulation id={id} language={language} ui={ui} />
          <ModulePager id={id} language={language} />
        </div>
      </div>
    </>
  );
}

function Index({ language }: { language: Language }) {
  const ui = studyUi[language];
  const it = language === 'it';
  const [query, setQuery] = useState('');
  const fold = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const simCount = new Set(Object.values(moduleScenario)).size;
  const stats: [number, string][] = [
    [studyModuleIds.length, it ? 'Moduli' : 'Modules'],
    [tracks.length, it ? 'Livelli per modulo' : 'Levels per module'],
    [simCount, it ? 'Simulazioni collegate' : 'Linked simulations']
  ];
  const visible = studyModuleIds
    .map((id) => ({ id, m: studyModules[language][id] }))
    .filter(
      ({ m }) =>
        !query.trim() ||
        fold(
          [
            m.title,
            m.summary,
            ...m.base.objectives,
            m.base.intuition,
            ...m.base.guidedParams.flatMap((p) => [p.label, p.body]),
            ...m.base.commonMistakes,
            m.advanced.internals,
            ...m.advanced.standards.map((r) => r.label),
            ...m.advanced.edgeCases,
            m.advanced.correlation,
            m.advanced.limits,
            ...Object.values(m.checklist).flat()
          ].join(' ')
        ).includes(fold(query.trim()))
    );
  return (
    <section className="eco-glossary eco-catalog-stack" aria-label={ui.title}>
      <header className="eco-manual-head">
        <p className="ds-eyebrow">CrackLab</p>
        <h1>{ui.title}</h1>
        <p>{ui.intro}</p>
      </header>
      <div className="eco-stats">
        {stats.map(([n, label], index) => {
          const StatIcon = [BookOpen, GraduationCap, MonitorPlay][index]!;
          return (
            <div className="eco-stat" key={label}>
              <div className="eco-stat-top">
                <strong>{n}</strong>
                <StatIcon className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <section className="eco-controls">
        <div className="eco-searchrow">
          <label>
            {it ? 'Cerca nel manuale' : 'Search the manual'}
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={it ? 'Titolo, descrizione o contenuto…' : 'Title, description or content…'}
            />
          </label>
          <button type="button" className="ds-btn" disabled={!query} onClick={() => setQuery('')}>
            {it ? 'Azzera filtri' : 'Reset filters'}
          </button>
        </div>
      </section>
      <p className="eco-count" role="status">
        {visible.length + ' ' + (it ? 'di' : 'of') + ' ' + studyModuleIds.length + ' ' + (it ? 'moduli' : 'modules')}
      </p>
      <ul className="eco-manual-grid">
        {visible.map(({ id, m }) => (
          <li key={id}>
            <a href={'/guida/' + id + '/'} className="eco-card eco-manual-card">
              <span className="eco-tile" aria-hidden="true">
                {(() => {
                  const Icon = MODULE_ICON[id] ?? BookOpen;
                  return <Icon />;
                })()}
              </span>
              <h2>{m.title}</h2>
              <p>{m.summary}</p>
              <span className="eco-actions">
                {it ? 'Apri' : 'Open'} <ArrowRight aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      {!visible.length && <p>{it ? 'Nessun modulo corrisponde alla ricerca.' : 'No module matches the search.'}</p>}
    </section>
  );
}

export function Study({ language }: { language: Language }) {
  const ui = studyUi[language];
  const slug = location.pathname.split('/')[2];
  const id = studyModuleIds.find((x) => x === slug);
  const title = id ? studyModules[language][id].title : ui.title;
  useEffect(() => {
    document.title = title + ' · CrackLab';
  }, [title]);
  if (slug && !id) {
    return (
      <section className="panel">
        <h2>{ui.title}</h2>
        <p>{ui.missing}</p>
        <a href="/guida/">{ui.backToIndex}</a>
      </section>
    );
  }
  return id ? <ModuleView id={id} language={language} /> : <Index language={language} />;
}
