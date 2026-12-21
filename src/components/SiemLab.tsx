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
  const [sourceFilter, setSourceFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | 'success' | 'failed'>('all');
  const [eventIndex, setEventIndex] = useState<number | null>(null);
  const it = language === 'it';
  const visibleEvents = SIEM_EVENTS.map((event, index) => ({ event, index })).filter(
    ({ event }) =>
      (sourceFilter === 'all' || event.source === sourceFilter) &&
      (outcomeFilter === 'all' || event.outcome === outcomeFilter)
  );
  const selectedEvent = eventIndex === null ? null : SIEM_EVENTS[eventIndex]!;
  const visiblePosition = visibleEvents.findIndex(({ index }) => index === eventIndex);

  const analysis = useMemo(() => analyzeSiem(SIEM_EVENTS), []);
  const parts = useMemo(() => siemFeedback(language, analysis), [language, analysis]);
  const correct = analysis.sprayingSource;

  function reset() {
    setPicked(null);
    setRevealed(false);
    setSourceFilter('all');
    setOutcomeFilter('all');
    setEventIndex(null);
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

      <section
        className="mt-4 rounded-card border border-stroke p-4"
        aria-label={it ? 'Esplora la timeline' : 'Explore timeline'}
      >
        <h3 className="mt-0!">{it ? 'Esplora la timeline' : 'Explore timeline'}</h3>
        <p className="mt-1 text-sm text-ink-secondary">
          {it
            ? 'Filtra il registro per osservare i dati, non per anticipare la classificazione. La correlazione finale usa l’intero dataset.'
            : 'Filter the log to inspect the data, not to predict the classification. Final correlation uses the full dataset.'}
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span>{it ? 'Filtra sorgente' : 'Filter source'}</span>
            <select
              className="ds-select w-full"
              value={sourceFilter}
              onChange={(event) => {
                setSourceFilter(event.target.value);
                setEventIndex(null);
              }}
            >
              <option value="all">{it ? 'Tutte' : 'All'}</option>
              {analysis.perSource.map((item) => (
                <option key={item.source} value={item.source}>
                  {item.source}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span>{it ? 'Filtra esito' : 'Filter outcome'}</span>
            <select
              className="ds-select w-full"
              value={outcomeFilter}
              onChange={(event) => {
                setOutcomeFilter(event.target.value as typeof outcomeFilter);
                setEventIndex(null);
              }}
            >
              <option value="all">{it ? 'Tutti' : 'All'}</option>
              <option value="failed">{c.outcome.failed}</option>
              <option value="success">{c.outcome.success}</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="ds-btn"
            disabled={visiblePosition <= 0}
            onClick={() => setEventIndex(visibleEvents[visiblePosition - 1]!.index)}
          >
            {it ? 'Evento precedente' : 'Previous event'}
          </button>
          <button
            type="button"
            className="ds-btn"
            disabled={visiblePosition >= visibleEvents.length - 1}
            onClick={() => setEventIndex(visibleEvents[visiblePosition + 1]!.index)}
          >
            {it ? 'Evento successivo' : 'Next event'}
          </button>
          <button
            type="button"
            className="ds-btn ds-btn-ghost"
            onClick={() => {
              setSourceFilter('all');
              setOutcomeFilter('all');
              setEventIndex(null);
            }}
          >
            {it ? 'Azzera filtri' : 'Reset filters'}
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-secondary" aria-live="polite">
          {visibleEvents.length} / {SIEM_EVENTS.length} {it ? 'eventi visibili' : 'visible events'}
          {eventIndex !== null && ` · ${it ? 'evento' : 'event'} ${visiblePosition + 1}`}
        </p>
        {selectedEvent && (
          <section
            className="cl-evidence-active mt-3 rounded-card border border-stroke bg-surface-subtle p-3"
            aria-label={it ? 'Dettaglio evento' : 'Event detail'}
          >
            <h4 className="font-semibold">{it ? 'Dettaglio evento' : 'Event detail'}</h4>
            <dl className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt>{c.columns.time} (UTC)</dt>
                <dd className="font-mono">{clock(selectedEvent.t)}</dd>
              </div>
              <div>
                <dt>{c.columns.source}</dt>
                <dd className="font-mono">{selectedEvent.source}</dd>
              </div>
              <div className="min-w-0">
                <dt>{c.columns.user}</dt>
                <dd className="break-all font-mono">{selectedEvent.user}</dd>
              </div>
              <div>
                <dt>{c.columns.outcome}</dt>
                <dd>
                  {c.outcome[selectedEvent.outcome]} · {selectedEvent.outcome === 'failed' ? '50126' : '0'}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-sm text-ink-secondary">
              {it
                ? 'È un singolo fatto osservato: da solo non prova una compromissione.'
                : 'This is one observed fact: it does not prove a compromise on its own.'}
            </p>
          </section>
        )}
      </section>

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
                {visibleEvents.map(({ event: e, index }) => (
                  <tr
                    key={index}
                    className={`border-b border-code-muted/15 ${eventIndex === index ? 'bg-code-muted/20' : ''}`}
                  >
                    <td className="py-1 pr-3 text-code-muted">
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm font-mono"
                        aria-pressed={eventIndex === index}
                        aria-label={`${it ? 'Ispeziona evento' : 'Inspect event'} ${clock(e.t)}`}
                        onClick={() => setEventIndex(index)}
                      >
                        {clock(e.t)}
                      </button>
                    </td>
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
          {visibleEvents.length === 0 && (
            <p className="mt-2 text-sm text-code-ink">{it ? 'Nessun evento corrispondente.' : 'No matching events.'}</p>
          )}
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
            <div className={`cl-verdict font-semibold ${picked === correct ? 'text-defense' : 'text-attack'}`}>
              <span aria-hidden="true" className="cl-verdict-mark">
                {picked === correct ? '✓' : '✗'}
              </span>
              <p role="status" className="m-0">
                {ui.verdict(picked, correct)}
              </p>
            </div>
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
