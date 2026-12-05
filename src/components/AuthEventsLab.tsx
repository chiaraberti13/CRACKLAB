import { useMemo, useState } from 'react';
import {
  DATASETS,
  analyze,
  timestamp,
  variantIds,
  DATASET_VERSION,
  type Pattern,
  type VariantId
} from '../labs/authEvents';
import { feedback, labReferences, labUi } from '../labs/authEventsCatalog';
import type { Language } from '../store';

/** Prediction options offered to the learner (the engine can also return `ambiguous`). */
const choices: Pattern[] = ['user-error', 'spray-like', 'brute-force-like', 'insufficient'];

/**
 * Authentication Event Viewer: predict the pattern of synthetic 4625/4624 events, then compare
 * with the deterministic engine and read a six-part feedback. Everything is local and inert.
 */
export function AuthEventsLab({ language }: { language: Language }) {
  const ui = labUi[language];
  const [variant, setVariant] = useState<VariantId>('legitimate');
  const [prediction, setPrediction] = useState<Pattern | null>(null);
  const [revealed, setRevealed] = useState(false);
  const events = DATASETS[variant];
  // The analysis is computed from the displayed events, so it cannot disagree with the table.
  const analysis = useMemo(() => analyze(events), [events]);
  const parts = useMemo(() => feedback(language, analysis), [language, analysis]);

  function reset(next?: VariantId) {
    if (next) setVariant(next);
    setPrediction(null);
    setRevealed(false);
  }

  const m = ui.metrics;
  const metrics: [string, string][] = [
    [m.failures, String(analysis.failures)],
    [m.successes, String(analysis.successes)],
    [m.accounts, String(analysis.accounts)],
    [m.sources, String(analysis.sources)],
    [m.window, String(analysis.windowSeconds)],
    [m.perMinute, analysis.failuresPerMinute.toLocaleString(language)],
    [m.maxPerAccount, String(analysis.maxFailuresPerAccount)],
    [m.successAfter, analysis.successAfterFailures ? m.yes : m.no]
  ];

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      <fieldset>
        <legend>{ui.datasetLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {variantIds.map((id) => (
            <button
              key={id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={variant === id}
              title={ui.variants[id].brief}
              onClick={() => reset(id)}
            >
              {ui.variants[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{ui.variants[variant].brief}</p>
      </fieldset>

      <div className="mt-4 overflow-x-auto" role="region" aria-label={ui.tableCaption} tabIndex={0}>
        <table className="w-full text-sm">
          <caption className="text-left text-sm text-ink-muted">{ui.tableCaption}</caption>
          <thead>
            <tr>
              {Object.values(ui.columns).map((label) => (
                <th key={label} scope="col" className="px-2 py-1 text-left">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {events.map((e, index) => (
              <tr key={index}>
                <td className="px-2 py-1 font-mono">{timestamp(e.t).slice(11, 19)}</td>
                <td className="px-2 py-1">{ui.eventNames[e.id]}</td>
                <td className="px-2 py-1 font-mono">{e.account}</td>
                <td className="px-2 py-1 font-mono">{e.source}</td>
                <td className="px-2 py-1">{ui.logonTypes[e.logonType]}</td>
                <td className="px-2 py-1">{e.status ? ui.statusNames[e.status] : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <fieldset disabled={revealed} className="mt-4">
        <legend>{ui.predictLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className="ds-btn"
              aria-pressed={prediction === choice}
              onClick={() => setPrediction(choice)}
            >
              {ui.options[choice]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn ds-btn-primary"
          disabled={prediction === null || revealed}
          onClick={() => setRevealed(true)}
        >
          {ui.reveal}
        </button>
        <button type="button" className="ds-btn" onClick={() => reset()}>
          {ui.reset}
        </button>
      </div>

      <div aria-live="polite">
        {revealed && prediction && (
          <section className="mt-4" aria-label={ui.computedTitle}>
            <p role="status" className="font-semibold">
              {ui.verdict(prediction, analysis.pattern)}
            </p>
            <h3>{ui.computedTitle}</h3>
            <p className="text-sm text-ink-muted">{ui.computedNote}</p>
            <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {metrics.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 border-b border-stroke py-1">
                  <dt className="text-ink-secondary">{label}</dt>
                  <dd className="font-mono">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3">
              <strong>{ui.classification}:</strong> {ui.options[analysis.pattern]} ({ui.confidence[analysis.confidence]}
              )
            </p>
            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', DATASET_VERSION)}</p>
          </section>
        )}
      </div>

      <nav className="mt-4 flex flex-wrap gap-4" aria-label={ui.relatedGuide}>
        <a href="/guida/online-attacks/">{ui.relatedGuide}</a>
        <a href="/simula/sso-failed-logins/">{ui.relatedSimulation}</a>
        <a href="/verifica/">{ui.assessmentLink}</a>
      </nav>
      <h3>{ui.referencesTitle}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {labReferences.map((ref) => (
          <li key={ref.url}>
            <a href={ref.url} target="_blank" rel="noopener noreferrer">
              {ref.label}
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
