import { useEffect, useState } from 'react';
import { InfoNote } from './InfoNote';
import {
  caseTypes,
  difficulties,
  inertArtifacts,
  scenarioIds,
  scenarioMeta,
  scenarios,
  simulateUi,
  studyModuleFor,
  verdicts,
  type CaseType,
  type Difficulty,
  type ScenarioId,
  type SimCase,
  type SimulateUi,
  type Verdict
} from '../sim/catalog';
import { offlineWork, reviewLog, type Defense, type LogCase, type Strategy } from '../sim/teachingCases';
import { exposureLookup, exposureSamples, policyReview, type ExposureSample } from '../sim/probes';
import { benchmarks, pricing } from '../model/data';
import { estimateAll, magnitudeKey } from '../model/estimate';
import { SCENARIOS, type Scenario as AttackScenario } from '../model/types';
import { localeFor, useCatalog } from '../i18n';
import type { Catalog } from '../i18n';
import type { Language } from '../store';

function Rows({ rows }: { rows: [string, string | number][] }) {
  return (
    <dl aria-live="polite" className="mt-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 border-b border-stroke py-1.5">
          <dt className="text-ink-secondary">{label}</dt>
          <dd className="font-mono text-defense">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function OfflineProbe({ ui }: { ui: SimulateUi }) {
  const [strategy, setStrategy] = useState<Strategy>('dictionary');
  const [unique, setUnique] = useState(true);
  const [slow, setSlow] = useState(true);
  const work = offlineWork(strategy, unique, slow);
  return (
    <>
      <label className="block">
        {ui.probe.offlineStrategy}{' '}
        <select value={strategy} onChange={(e) => setStrategy(e.target.value as Strategy)}>
          <option value="dictionary">{ui.probe.offlineSpaces.dictionary}</option>
          <option value="mask">{ui.probe.offlineSpaces.mask}</option>
          <option value="exhaustive">{ui.probe.offlineSpaces.exhaustive}</option>
        </select>
      </label>
      <label className="block">
        <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> {ui.probe.offlineSalts}
      </label>
      <label className="block">
        <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /> {ui.probe.offlineSlow}
      </label>
      <Rows
        rows={[
          [ui.probe.offlinePossibilities, work.possibilities],
          [ui.probe.offlineChecks, work.checks],
          [ui.probe.offlineUnits, work.units]
        ]}
      />
    </>
  );
}

function LogProbe({ ui }: { ui: SimulateUi }) {
  const [log, setLog] = useState<LogCase>('spraying');
  const [control, setControl] = useState<Defense>('correlate');
  const review = reviewLog(log, control);
  return (
    <>
      <label className="block">
        {ui.probe.logLog}{' '}
        <select value={log} onChange={(e) => setLog(e.target.value as LogCase)}>
          <option value="dictionary">{ui.probe.logLogs.dictionary}</option>
          <option value="stuffing">{ui.probe.logLogs.stuffing}</option>
          <option value="spraying">{ui.probe.logLogs.spraying}</option>
        </select>
      </label>
      <label className="block">
        {ui.probe.logControl}{' '}
        <select value={control} onChange={(e) => setControl(e.target.value as Defense)}>
          {(['observe', 'lockout', 'rate', 'delay', 'correlate', 'mfa'] as const).map((key) => (
            <option key={key} value={key}>
              {ui.probe.logControls[key]}
            </option>
          ))}
        </select>
      </label>
      <Rows
        rows={[
          [ui.probe.logRows.total, review.total],
          [ui.probe.logRows.known, review.known],
          [ui.probe.logRows.firstFactor, review.firstFactor],
          [ui.probe.logRows.access, review.access],
          [ui.probe.logRows.blocked, review.blocked],
          [ui.probe.logRows.detected, review.detected ? ui.probe.yes : ui.probe.no],
          [ui.probe.logRows.wait, review.waitUnits]
        ]}
      />
    </>
  );
}

function EstimateProbe({
  ui,
  t,
  language,
  guesses
}: {
  ui: SimulateUi;
  t: Catalog;
  language: Language;
  guesses: number;
}) {
  const [scenario, setScenario] = useState<AttackScenario>('central');
  const estimates = estimateAll(guesses, scenario, benchmarks, pricing);
  const cost = (usd: number) =>
    new Intl.NumberFormat(localeFor(language), {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(usd);
  return (
    <>
      <label className="block">
        {ui.probe.estimateScenario}{' '}
        <select value={scenario} onChange={(e) => setScenario(e.target.value as AttackScenario)}>
          {SCENARIOS.map((id) => (
            <option key={id} value={id}>
              {t.scenarios[id].name}
            </option>
          ))}
        </select>
      </label>
      <dl aria-live="polite" className="mt-2">
        {estimates.map((e) => (
          <div
            key={e.algorithm}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-stroke py-2"
          >
            <dt className="font-mono font-medium text-ink-primary">{t.algorithm[e.algorithm]}</dt>
            <dd className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-ink-secondary">
                {t.timeLabel}:{' '}
                <span className="font-semibold text-defense">{t.magnitude[magnitudeKey(e.seconds)]}</span>
              </span>
              <span className="font-mono text-ink-secondary">{cost(e.usd)}</span>
              <span className="rounded bg-assumption-soft px-2 py-0.5 text-xs font-medium text-assumption">
                {t.kind[e.hashrateKind]}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-ink-muted">{t.notAPrediction}</p>
    </>
  );
}

function ExposureProbe({ ui }: { ui: SimulateUi }) {
  const [sample, setSample] = useState<ExposureSample>('summer-2021');
  const result = exposureLookup(sample);
  return (
    <>
      <label className="block">
        {ui.probe.exposureSample}{' '}
        <select value={sample} onChange={(e) => setSample(e.target.value as ExposureSample)}>
          {exposureSamples.map((id) => (
            <option key={id} value={id}>
              {ui.probe.exposureSampleNames[id]}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-2" aria-live="polite">
        <span className="text-ink-muted">{ui.probe.exposureResult}: </span>
        <span className={result.status === 'found' ? 'font-semibold text-attack' : 'font-semibold text-defense'}>
          {result.status === 'found' ? ui.probe.exposureFound(result.count.toLocaleString()) : ui.probe.exposureAbsent}
        </span>
      </p>
    </>
  );
}

function PolicyProbe({ ui }: { ui: SimulateUi }) {
  const [minimum, setMinimum] = useState(15);
  const [blocklist, setBlocklist] = useState(true);
  const [symbol, setSymbol] = useState(false);
  const findings = policyReview({ minLength: minimum, blocklist, symbol });
  return (
    <>
      <label className="block">
        {ui.probe.policyLength}{' '}
        <select value={minimum} onChange={(e) => setMinimum(Number(e.target.value))}>
          {[8, 12, 15, 20].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <input type="checkbox" checked={blocklist} onChange={(e) => setBlocklist(e.target.checked)} />{' '}
        {ui.probe.policyBlocklist}
      </label>
      <label className="block">
        <input type="checkbox" checked={symbol} onChange={(e) => setSymbol(e.target.checked)} /> {ui.probe.policySymbol}
      </label>
      <ul aria-live="polite" className="mt-2 list-disc pl-5">
        {findings.map((f) => (
          <li key={f.key} className={f.ok ? 'text-defense' : 'text-attack'}>
            {ui.probe.policyFindings[f.key]}
          </li>
        ))}
      </ul>
    </>
  );
}

function InertProbe({ ui }: { ui: SimulateUi }) {
  return (
    <>
      <p className="font-medium text-ink-secondary">{ui.probe.inertCommand}</p>
      <pre className="mt-1 overflow-x-auto rounded-lg bg-code-bg p-3 font-mono text-sm text-code-ink">
        <code>{inertArtifacts.command}</code>
      </pre>
      <p className="mt-3 font-medium text-ink-secondary">{ui.probe.inertLink}</p>
      <dl className="mt-1">
        <div className="flex flex-wrap justify-between gap-4 border-b border-stroke py-1.5">
          <dt className="text-ink-muted">{ui.probe.inertVisible}</dt>
          <dd className="font-mono break-all">{inertArtifacts.linkLabel}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-4 border-b border-stroke py-1.5">
          <dt className="text-ink-muted">{ui.probe.inertReal}</dt>
          <dd className="font-mono break-all text-attack">{inertArtifacts.linkFull}</dd>
        </div>
      </dl>
      <p className="mt-2 text-sm text-ink-muted">{ui.probe.inertDisabled}</p>
    </>
  );
}

function Probe({ id, ui, t, language }: { id: ScenarioId; ui: SimulateUi; t: Catalog; language: Language }) {
  const meta = scenarioMeta[id];
  switch (meta.probe) {
    case 'offline':
      return <OfflineProbe ui={ui} />;
    case 'log':
      return <LogProbe ui={ui} />;
    case 'estimate':
      return <EstimateProbe ui={ui} t={t} language={language} guesses={meta.guesses ?? 0} />;
    case 'exposure':
      return <ExposureProbe ui={ui} />;
    case 'policy':
      return <PolicyProbe ui={ui} />;
    case 'inert':
      return <InertProbe ui={ui} />;
  }
}

function Field({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{term}</dt>
      <dd className="mt-0.5 text-ink-secondary">{children}</dd>
    </div>
  );
}

function CaseCard({ item, ui }: { item: SimCase; ui: SimulateUi }) {
  const [pick, setPick] = useState<Verdict | null>(null);
  const correct = pick === item.verdict;
  return (
    <article className="rounded-xl border border-stroke bg-surface p-4">
      <p className="font-medium text-ink-primary">{item.claim}</p>
      <fieldset>
        <legend className="text-sm text-ink-secondary">{ui.verdictPrompt}</legend>
        <div className="mt-1 flex flex-wrap">
          {verdicts.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={pick === v}
              title={ui.verdictHint[v]}
              onClick={() => setPick(v)}
            >
              {ui.verdict[v]}
            </button>
          ))}
        </div>
      </fieldset>
      {pick && (
        <div className="scene-step">
          <p role="status" className={correct ? 'font-medium text-defense' : 'font-medium text-attack'}>
            {correct ? ui.pickCorrect : ui.pickWrong(ui.verdict[item.verdict])}
          </p>
          <dl className="mt-3 space-y-3">
            <Field term={ui.observe}>{item.observe}</Field>
            <Field term={ui.meaning}>{item.meaning}</Field>
            <Field term={ui.cannot}>{item.cannot}</Field>
            <Field term={ui.action}>{item.action}</Field>
          </dl>
        </div>
      )}
    </article>
  );
}

function Badge({ children, tone }: { children: string; tone: 'difficulty' | 'type' }) {
  const classes = tone === 'difficulty' ? 'bg-accent-soft text-accent' : 'bg-assumption-soft text-assumption';
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${classes}`}>{children}</span>;
}

function ScenarioView({ id, language }: { id: ScenarioId; language: Language }) {
  const ui = simulateUi[language];
  const t = useCatalog(language);
  const scenario = scenarios[language][id];
  const meta = scenarioMeta[id];
  return (
    <>
      <nav className="panel flex flex-wrap gap-x-6 gap-y-2" aria-label={ui.title}>
        <a href="/simula/">{ui.backToIndex}</a>
        <a href={'/studia/' + studyModuleFor[id] + '/'}>{ui.openStudy}</a>
      </nav>
      <article className="panel">
        <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
          {ui.simulatedBanner}
        </div>
        <h2 className="mt-4">{scenario.title}</h2>
        <div className="mt-1 flex flex-wrap gap-2">
          <Badge tone="difficulty">{ui.difficulty[meta.difficulty]}</Badge>
          <Badge tone="type">{ui.type[meta.type]}</Badge>
        </div>

        <h3>{ui.contextTitle}</h3>
        <p>{scenario.context}</p>

        <h3>{ui.dataTitle}</h3>
        <p>{scenario.dataNote}</p>
      </article>

      <section className="panel" aria-label={ui.probeTitle}>
        <h3 className="mt-0!">
          {ui.probeTitle}{' '}
          <InfoNote label={ui.info} closeLabel={ui.closeNote}>
            {ui.provenance}
          </InfoNote>
        </h3>
        <p>{scenario.probeIntro}</p>
        <Probe id={id} ui={ui} t={t} language={language} />
      </section>

      <section className="panel" aria-label={ui.casesTitle}>
        <h3 className="mt-0!">{ui.casesTitle}</h3>
        <div className="space-y-4">
          {scenario.cases.map((item, index) => (
            <CaseCard key={index} item={item} ui={ui} />
          ))}
        </div>
      </section>
    </>
  );
}

function Index({ language }: { language: Language }) {
  const ui = simulateUi[language];
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [type, setType] = useState<CaseType | 'all'>('all');
  const list = scenarioIds.filter((id) => {
    const meta = scenarioMeta[id];
    return (difficulty === 'all' || meta.difficulty === difficulty) && (type === 'all' || meta.type === type);
  });
  return (
    <>
      <section className="panel" aria-label={ui.title}>
        <h2>{ui.title}</h2>
        <p>{ui.intro}</p>
        <fieldset>
          <legend className="text-sm text-ink-secondary">{ui.filterDifficulty}</legend>
          <div className="mt-1 flex flex-wrap">
            <button type="button" aria-pressed={difficulty === 'all'} onClick={() => setDifficulty('all')}>
              {ui.all}
            </button>
            {difficulties.map((d) => (
              <button key={d} type="button" aria-pressed={difficulty === d} onClick={() => setDifficulty(d)}>
                {ui.difficulty[d]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm text-ink-secondary">{ui.filterType}</legend>
          <div className="mt-1 flex flex-wrap">
            <button type="button" aria-pressed={type === 'all'} onClick={() => setType('all')}>
              {ui.all}
            </button>
            {caseTypes.map((ty) => (
              <button key={ty} type="button" aria-pressed={type === ty} onClick={() => setType(ty)}>
                {ui.type[ty]}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
          {ui.count(list.length)}
        </p>
      </section>

      {list.length === 0 ? (
        <p className="panel text-ink-muted">{ui.noMatch}</p>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {list.map((id) => {
            const meta = scenarioMeta[id];
            const scenario = scenarios[language][id];
            return (
              <li key={id}>
                <a
                  href={'/simula/' + id + '/'}
                  className="flex h-full flex-col gap-2 rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent"
                >
                  <span className="font-semibold text-ink-primary">{scenario.title}</span>
                  <span className="text-sm text-ink-secondary">{scenario.summary}</span>
                  <span className="mt-auto flex flex-wrap gap-2 pt-1">
                    <Badge tone="difficulty">{ui.difficulty[meta.difficulty]}</Badge>
                    <Badge tone="type">{ui.type[meta.type]}</Badge>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export function Simulate({ language }: { language: Language }) {
  const ui = simulateUi[language];
  const slug = location.pathname.split('/')[2];
  const id = scenarioIds.find((x) => x === slug);
  const title = id ? scenarios[language][id].title : ui.title;
  useEffect(() => {
    document.title = title + ' · CrackLab';
  }, [title]);
  if (slug && !id) {
    return (
      <section className="panel">
        <h2>{ui.title}</h2>
        <p>{ui.missing}</p>
        <a href="/simula/">{ui.backToIndex}</a>
      </section>
    );
  }
  return id ? <ScenarioView id={id} language={language} /> : <Index language={language} />;
}
