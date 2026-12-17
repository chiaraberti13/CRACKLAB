import { useMemo, useState } from 'react';
import { SIEM_DATASET_VERSION, SIEM_EVENTS, analyzeSiem, siemTimestamp } from '../labs/siem';
import { siemFeedback, siemLabUi, siemReferences } from '../labs/siemCatalog';
import type { Language } from '../store';

export const SIEM_LAB_TITLE = { it: siemLabUi.it.title, en: siemLabUi.en.title };

/** HH:MM:SS (UTC) for the event stream. */
const clock = (t: number) => siemTimestamp(t).slice(11, 19);

/**
 * SIEM correlation lab: a console-style mockup shows a synthetic sign-in stream and a
 * per-source correlation table. The learner picks the source they read as password
 * spraying, then compares with the deterministic engine and reads a six-part feedback.
 * Everything is local, synthetic and inert.
 */
export function SiemLab({ language }: { language: Language }) {
  const ui = siemLabUi[language];
  const c = ui.console;
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const analysis = useMemo(() => analyzeSiem(SIEM_EVENTS), []);
  const parts = useMemo(() => siemFeedback(language, analysis), [language, analysis]);
  const correct = analysis.sprayingSource;

  function reset() {
    setPicked(null);
    setRevealed(false);
  }

  const tiles: [string, string][] = [
    [ui.tiles.events, String(analysis.events)],
    [ui.tiles.failed, String(analysis.failed)],
    [ui.tiles.sources, String(analysis.sources)],
    [ui.tiles.users, String(analysis.users)]
  ];

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      {/* SIEM console — always-dark code surface, window chrome in both themes. */}
      <div className="mt-4 overflow-hidden rounded-card border border-stroke-strong bg-code-bg text-code-ink shadow-lg">
        <div className="flex flex-wrap items-center gap-2 border-b border-code-muted/30 px-3 py-2">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
          </span>
          <span className="min-w-0 break-words font-mono text-xs text-code-muted">{c.name}</span>
          <span className="ml-auto rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">
            {c.tag}
          </span>
        </div>
        <div className="border-b border-code-muted/30 px-3 py-1 font-mono text-xs text-code-muted">{c.path}</div>

        {/* Query bar and time range — a SIEM console is query-driven (read-only here). */}
        <div className="border-b border-code-muted/30 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="shrink-0 text-xs font-semibold text-code-muted">{c.queryLabel}</span>
            <code className="min-w-0 flex-1 whitespace-pre-wrap break-words rounded border border-code-muted/30 px-2 py-1 font-mono text-[0.7rem] text-code-ink">
              {c.query}
            </code>
            <span className="shrink-0 rounded-pill border border-code-muted/30 px-2 py-0.5 text-[0.7rem] text-code-muted">
              {c.timeRangeLabel}: {c.timeRange}
            </span>
          </div>
        </div>

        <div className="p-3">
          {/* Metric tiles. */}
          <h3 className="sr-only">{c.tilesTitle}</h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {tiles.map(([label, value]) => (
              <li key={label} className="rounded-card border border-code-muted/30 px-3 py-2">
                <span className="block font-mono text-lg font-semibold text-code-ink">{value}</span>
                <span className="block text-xs text-code-muted">{label}</span>
              </li>
            ))}
          </ul>

          {/* Event stream. */}
          <h3 className="mt-4 text-sm font-semibold text-code-ink">{c.streamTitle}</h3>
          <div className="mt-2 overflow-x-auto" role="region" aria-label={c.streamTitle} tabIndex={0}>
            <table className="w-full border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-code-muted/30 text-left text-code-muted">
                  <th scope="col" className="py-1 pr-3 font-medium">
                    {c.columns.time}
                  </th>
                  <th scope="col" className="py-1 pr-3 font-medium">
                    {c.columns.source}
                  </th>
                  <th scope="col" className="py-1 pr-3 font-medium">
                    {c.columns.user}
                  </th>
                  <th scope="col" className="py-1 pr-3 font-medium">
                    {c.columns.result}
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    {c.columns.outcome}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SIEM_EVENTS.map((e, index) => (
                  <tr key={index} className="border-b border-code-muted/15">
                    <td className="py-1 pr-3 text-code-muted">{clock(e.t)}</td>
                    <td className="py-1 pr-3">{e.source}</td>
                    <td className="py-1 pr-3">{e.user}</td>
                    <td className="py-1 pr-3 text-code-muted">{e.outcome === 'failed' ? '50126' : '0'}</td>
                    <td
                      className={`py-1 ${e.outcome === 'failed' ? 'font-semibold text-code-ink' : 'text-code-muted'}`}
                    >
                      {c.outcome[e.outcome]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[0.7rem] text-code-muted">{c.resultCodeNote}</p>
        </div>
      </div>

      {/* Per-source correlation — pick the spraying source before revealing. */}
      <fieldset disabled={revealed} className="mt-4">
        <legend>{ui.prompt}</legend>
        <p className="text-sm text-ink-muted">{ui.promptHint}</p>
        <div className="mt-2 overflow-x-auto" role="region" aria-label={ui.prompt} tabIndex={0}>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-stroke text-left text-ink-secondary">
                <th scope="col" className="py-1 pr-3">
                  {ui.tableColumns.source}
                </th>
                <th scope="col" className="py-1 pr-3">
                  {ui.tableColumns.attempts}
                </th>
                <th scope="col" className="py-1 pr-3">
                  {ui.tableColumns.failed}
                </th>
                <th scope="col" className="py-1 pr-3">
                  {ui.tableColumns.users}
                </th>
                <th scope="col" className="py-1 pr-3">
                  {ui.tableColumns.peak}
                </th>
                {revealed && (
                  <th scope="col" className="py-1">
                    {ui.tableColumns.signal}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {analysis.perSource.map((s) => (
                <tr key={s.source} className="border-b border-stroke">
                  <td className="py-1 pr-3">
                    <button
                      type="button"
                      aria-pressed={picked === s.source}
                      className="ds-btn ds-btn--sm font-mono"
                      onClick={() => setPicked(picked === s.source ? null : s.source)}
                    >
                      {s.source}
                    </button>
                  </td>
                  <td className="py-1 pr-3 font-mono">{s.attempts}</td>
                  <td className="py-1 pr-3 font-mono">{s.failed}</td>
                  <td className="py-1 pr-3 font-mono">{s.users}</td>
                  <td className="py-1 pr-3 font-mono">{s.peakPerMinute}</td>
                  {revealed && <td className="py-1 font-semibold">{ui.signalNames[s.signal]}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </fieldset>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn ds-btn-primary"
          disabled={picked === null || revealed}
          onClick={() => setRevealed(true)}
        >
          {ui.reveal}
        </button>
        <button type="button" className="ds-btn" onClick={reset}>
          {ui.reset}
        </button>
      </div>

      <div aria-live="polite">
        {revealed && picked && (
          <section className="mt-4" aria-label={ui.classification}>
            <p role="status" className="font-semibold">
              {ui.verdict(picked, correct)}
            </p>
            <p className="mt-2">
              <strong>{ui.classification}:</strong>{' '}
              {correct ? `${ui.signalNames.spraying} — ${correct}` : ui.signalNames.normal}
            </p>
            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', SIEM_DATASET_VERSION)}</p>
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
        {siemReferences.map((ref) => (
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
