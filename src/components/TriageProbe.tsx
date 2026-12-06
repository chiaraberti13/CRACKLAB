import { useMemo, useState } from 'react';
import {
  EMPTY_FILTER,
  TRIAGE_ACCOUNTS,
  TRIAGE_EVENTS,
  assessTriage,
  buildReport,
  correlate,
  distinct,
  filterTriage,
  judgeDecision,
  minuteBuckets,
  rubricKeys,
  scoreInvestigation,
  triageConfidences,
  triageDecisions,
  triageHypotheses,
  triageTimestamp,
  triageVariantIds,
  type InvestigationState,
  type TriageDecision,
  type TriageFilter,
  type TriageHypothesis,
  type TriageVariantId,
  type UserConfidence
} from '../sim/identityTriage';
import { triageUi } from '../sim/triageCatalog';
import type { Language } from '../store';

/**
 * Identity incident workspace (case CL-G01): an Authentication Monitor with counters and a
 * per-minute chart, a Security Event Viewer with an inspection pane, a role matrix, an evidence
 * notebook that keeps facts apart from hypotheses, a decision, and a rubric that scores the
 * reasoning. State lives in the component only: nothing is persisted or sent anywhere.
 */
export function TriageProbe({ language }: { language: Language }) {
  const ui = triageUi[language];
  const [variant, setVariant] = useState<TriageVariantId>('elevated-burst');
  const [filter, setFilter] = useState<TriageFilter>(EMPTY_FILTER);
  const [selected, setSelected] = useState<string | null>(null);
  const [collected, setCollected] = useState<string[]>([]);
  const [roleChecked, setRoleChecked] = useState(false);
  const [hypotheses, setHypotheses] = useState<TriageHypothesis[]>([]);
  const [confidence, setConfidence] = useState<UserConfidence | null>(null);
  const [decision, setDecision] = useState<TriageDecision | null>(null);
  const [revealed, setRevealed] = useState(false);

  const all = TRIAGE_EVENTS[variant];
  const assessment = useMemo(() => assessTriage(all), [all]);
  const rows = filterTriage(all, filter);
  const failures = rows.filter((e) => e.id === 4625).length;
  const buckets = minuteBuckets(rows);
  const peak = Math.max(1, ...buckets.map((b) => Math.max(b.failed, b.success)));
  const hostCount = new Set(rows.map((e) => e.host)).size;
  const current = rows.find((e) => e.eid === selected) ?? null;
  const state: InvestigationState = { variant, collected, roleChecked, hypotheses, confidence, decision };

  const reset = () => {
    setFilter(EMPTY_FILTER);
    setSelected(null);
    setCollected([]);
    setRoleChecked(false);
    setHypotheses([]);
    setConfidence(null);
    setDecision(null);
    setRevealed(false);
  };
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  const setF = (key: keyof TriageFilter, value: string) =>
    setFilter((f) => ({ ...f, [key]: key === 'logonType' && value !== 'all' ? Number(value) : value }));
  const select = (
    key: keyof TriageFilter,
    label: string,
    options: (string | number)[],
    fmt: (o: string | number) => string = String
  ) => (
    <label className="block text-sm">
      {label}{' '}
      <select value={String(filter[key])} onChange={(e) => setF(key, e.target.value)}>
        <option value="all">{ui.filters.all}</option>
        {options.map((o) => (
          <option key={o} value={String(o)}>
            {fmt(o)}
          </option>
        ))}
      </select>
    </label>
  );
  const h4 = 'mt-5 font-semibold text-ink-primary';
  const btn = 'min-h-11 rounded-card border border-stroke-strong px-3 text-sm';
  const result = revealed ? scoreInvestigation(state) : null;
  const report = revealed ? buildReport(state) : '';

  return (
    <section className="mt-5 border-t border-stroke pt-4" aria-label={ui.title}>
      <p className="text-sm text-ink-muted">{ui.intro}</p>
      <fieldset className="mt-2">
        <legend className="text-sm font-semibold">{ui.variantLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {triageVariantIds.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={variant === id}
              className="min-h-11 rounded-pill border border-stroke-strong px-3 text-sm aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent"
              onClick={() => {
                setVariant(id);
                reset();
              }}
            >
              {ui.variants[id]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {select('account', ui.filters.account, distinct(all, 'account'))}
        {select('source', ui.filters.source, distinct(all, 'source'))}
        {select('host', ui.filters.host, distinct(all, 'host'))}
        {select('logonType', ui.filters.logonType, distinct(all, 'logonType'), (o) => ui.logonNames[o as 2 | 3 | 10])}
      </div>

      {/* Authentication Monitor: counters and per-minute chart. */}
      <div
        className="mt-3 overflow-hidden rounded-card border border-stroke-strong"
        role="group"
        aria-label={ui.monitor.title}
      >
        <div className="flex items-center gap-2 bg-code-bg px-3 py-2 text-code-ink">
          <span className="font-mono text-sm">{ui.monitor.title}</span>
          <span className="ml-auto rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">
            {ui.simTag}
          </span>
        </div>
        <div className="bg-code-bg p-3 text-code-ink">
          <dl className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
            {[
              [ui.monitor.failed, failures],
              [ui.monitor.success, rows.length - failures],
              [ui.monitor.hosts, hostCount]
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-code-muted">{label}</dt>
                <dd className="font-mono text-2xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <svg
            viewBox={`0 0 ${buckets.length * 40} 60`}
            role="img"
            aria-label={ui.monitor.chartLabel}
            className="mt-2 h-24 w-full"
          >
            {buckets.map((b, i) => (
              <g key={b.minute}>
                <rect
                  x={i * 40 + 4}
                  y={56 - (b.failed / peak) * 52}
                  width="14"
                  height={(b.failed / peak) * 52}
                  fill="currentColor"
                />
                <rect
                  x={i * 40 + 20}
                  y={56 - (b.success / peak) * 52}
                  width="14"
                  height={(b.success / peak) * 52}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </g>
            ))}
            <line x1="0" y1="57" x2={buckets.length * 40} y2="57" stroke="currentColor" strokeOpacity=".5" />
          </svg>
          <details className="mt-1 text-xs">
            <summary className="min-h-11 cursor-pointer py-2">{ui.monitor.tableSummary}</summary>
            <table className="w-full font-mono">
              <thead>
                <tr className="text-left text-code-muted">
                  <th scope="col">{ui.monitor.minute}</th>
                  <th scope="col">{ui.monitor.failed}</th>
                  <th scope="col">{ui.monitor.success}</th>
                </tr>
              </thead>
              <tbody>
                {buckets.map((b) => (
                  <tr key={b.minute}>
                    <td>{b.minute}</td>
                    <td>{b.failed}</td>
                    <td>{b.success}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      </div>

      {/* Security Event Viewer: selectable rows and an inspection pane. */}
      <div className="mt-3 overflow-hidden rounded-card border border-stroke-strong" role="group" aria-label={ui.title}>
        <div className="flex items-center gap-2 bg-code-bg px-3 py-2 text-code-ink">
          <span className="font-mono text-sm">{ui.title}</span>
          <span className="ml-auto rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">
            {ui.simTag}
          </span>
        </div>
        <div className="bg-code-bg p-3 text-code-ink">
          <p className="font-mono text-sm" aria-live="polite">
            {ui.summary(rows.length, failures, rows.length - failures)}
          </p>
          <p className="mt-1 text-xs text-code-muted">{ui.viewer.hint}</p>
          {rows.length === 0 ? (
            <p className="mt-2 text-code-muted">{ui.empty}</p>
          ) : (
            <div className="mt-2 overflow-x-auto" role="region" aria-label={ui.title} tabIndex={0}>
              <table className="w-full border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-code-muted/30 text-left text-code-muted">
                    {(['time', 'event', 'account', 'host', 'source', 'logon'] as const).map((c) => (
                      <th key={c} scope="col" className="py-1 pr-3">
                        {ui.cols[c]}
                      </th>
                    ))}
                    <th scope="col" className="relative py-1">
                      <span className="sr-only">{ui.viewer.selectRow}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr
                      key={e.eid}
                      className={`border-b border-code-muted/20 ${selected === e.eid ? 'bg-code-muted/20' : ''}`}
                    >
                      <td className="py-1 pr-3">{triageTimestamp(e.t)}</td>
                      <td className="py-1 pr-3">{ui.eventNames[e.id]}</td>
                      <td className="py-1 pr-3">{e.account}</td>
                      <td className="py-1 pr-3">{e.host}</td>
                      <td className="py-1 pr-3">{e.source}</td>
                      <td className="py-1 pr-3">{ui.logonNames[e.logonType]}</td>
                      <td className="py-1">
                        <button
                          type="button"
                          aria-pressed={selected === e.eid}
                          aria-label={`${ui.viewer.selectRow} ${e.eid}`}
                          className="min-h-11 min-w-11 rounded-card border border-code-muted/50 px-2"
                          onClick={() => setSelected(selected === e.eid ? null : e.eid)}
                        >
                          {collected.includes(e.eid) ? '✓' : '›'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-3 border-t border-code-muted/30 pt-2" aria-live="polite">
            <h4 className="text-sm font-semibold">{ui.viewer.detailTitle}</h4>
            {current ? (
              <>
                <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 font-mono text-xs">
                  {(
                    [
                      ['eid', current.eid],
                      ['time', triageTimestamp(current.t)],
                      ['event', ui.eventNames[current.id]],
                      ['account', current.account],
                      ['host', current.host],
                      ['source', current.source],
                      ['logon', ui.logonNames[current.logonType]],
                      ['correlation', ui.viewer.correlation[correlate(current, assessment)]]
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-code-muted">{ui.viewer.fields[k]}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  className="mt-2 min-h-11 rounded-card border border-code-muted/50 px-3 text-sm"
                  onClick={() => setCollected((c) => toggle(c, current.eid))}
                >
                  {collected.includes(current.eid) ? ui.viewer.remove : ui.viewer.add}
                </button>
              </>
            ) : (
              <p className="text-xs text-code-muted">{ui.viewer.noneSelected}</p>
            )}
          </div>
        </div>
      </div>

      <h4 className={h4}>{ui.matrixTitle}</h4>
      <div className="mt-1 overflow-x-auto" role="region" aria-label={ui.matrixTitle} tabIndex={0}>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stroke text-left text-ink-secondary">
              <th scope="col" className="py-1 pr-3">
                {ui.matrixCols.account}
              </th>
              <th scope="col" className="py-1 pr-3">
                {ui.matrixCols.role}
              </th>
              <th scope="col" className="py-1">
                {ui.matrixCols.elevated}
              </th>
            </tr>
          </thead>
          <tbody>
            {TRIAGE_ACCOUNTS.map((a) => {
              const isTarget = a.account === assessment.account;
              return (
                <tr key={a.account} className="border-b border-stroke">
                  <td className="py-1 pr-3 font-mono text-xs">{a.account}</td>
                  <td className="py-1 pr-3">{ui.roles[a.role]}</td>
                  <td className="py-1">
                    {a.elevated ? ui.elevatedYes : ui.elevatedNo}
                    {isTarget && (
                      <button
                        type="button"
                        className={`${btn} ml-2`}
                        aria-pressed={roleChecked}
                        onClick={() => setRoleChecked(true)}
                      >
                        {roleChecked ? ui.roleChecked : ui.checkRole(a.account)}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-sm text-ink-muted">{ui.matrixNote}</p>

      <h4 className={h4}>{ui.notebook.title}</h4>
      <h5 className="mt-2 text-sm font-semibold">{ui.notebook.factsTitle}</h5>
      {collected.length === 0 ? (
        <p className="text-sm text-ink-muted">{ui.notebook.factsEmpty}</p>
      ) : (
        <ul className="list-disc pl-5 font-mono text-xs">
          {all
            .filter((e) => collected.includes(e.eid))
            .map((e) => (
              <li key={e.eid}>
                {e.eid} · {triageTimestamp(e.t)} · {e.id} · {e.account} · {e.source}
              </li>
            ))}
        </ul>
      )}
      <fieldset className="mt-3" disabled={revealed}>
        <legend className="text-sm font-semibold">{ui.notebook.hypothesesTitle}</legend>
        <p className="text-sm text-ink-muted">{ui.notebook.hypothesesNote}</p>
        {triageHypotheses.map((h) => (
          <label key={h} className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={hypotheses.includes(h)}
              onChange={() => setHypotheses((l) => toggle(l, h))}
            />
            {ui.notebook.hypothesisNames[h]}
          </label>
        ))}
        <label className="mt-1 block text-sm">
          {ui.notebook.confidenceLabel}{' '}
          <select
            value={confidence ?? ''}
            onChange={(e) => setConfidence((e.target.value || null) as UserConfidence | null)}
          >
            <option value="">{ui.notebook.unset}</option>
            {triageConfidences.map((c) => (
              <option key={c} value={c}>
                {ui.notebook.confidenceNames[c]}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset className="mt-4" disabled={revealed}>
        <legend className="font-semibold">{ui.decisionLegend}</legend>
        {triageDecisions.map((d) => (
          <label key={d} className="flex min-h-11 items-center gap-2">
            <input type="radio" name="triage-decision" checked={decision === d} onChange={() => setDecision(d)} />
            {ui.decisions[d]}
          </label>
        ))}
      </fieldset>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          className="min-h-11 px-4"
          disabled={decision === null || revealed}
          onClick={() => setRevealed(true)}
        >
          {ui.compare}
        </button>
        <button type="button" className="min-h-11 px-4" onClick={reset}>
          {ui.reset}
        </button>
      </div>

      {revealed && decision && result && (
        <div className="mt-3">
          <p role="status" className="font-medium">
            {ui.verdicts[judgeDecision(decision, assessment)]}
          </p>
          <h5 className="mt-2 font-semibold">{ui.readTitle}</h5>
          <p>{ui.signals[assessment.signal]}</p>
          <p className="font-mono text-xs text-ink-secondary">
            {ui.readLine(
              assessment.failures,
              assessment.windowSeconds === null ? '–' : `${assessment.windowSeconds}s`,
              assessment.sameSource ? ui.yes : ui.no,
              assessment.elevated ? ui.yes : ui.no,
              assessment.unrelated
            )}
          </p>
          <h5 className="mt-2 font-semibold">{ui.missingTitle}</h5>
          <ul className="list-disc pl-5">
            {assessment.missing.map((m) => (
              <li key={m}>{ui.missing[m]}</li>
            ))}
          </ul>
          <h5 className="mt-3 font-semibold">{ui.rubric.title}</h5>
          <p className="text-sm">{ui.rubric.score(result.score, result.total)}</p>
          <ul className="mt-1 text-sm">
            {rubricKeys.map((k) => (
              <li key={k}>
                <span aria-hidden="true">{result.met[k] ? '✓ ' : '✗ '}</span>
                {ui.rubric.names[k]} — <strong>{result.met[k] ? ui.rubric.met : ui.rubric.notMet}</strong>
              </li>
            ))}
          </ul>
          <p className="text-xs text-ink-muted">{ui.rubric.note}</p>
          <h5 className="mt-3 font-semibold">{ui.report.title}</h5>
          <pre className="mt-1 overflow-x-auto rounded-card bg-surface-subtle p-2 text-xs" tabIndex={0}>
            {report}
          </pre>
          <a
            className="mt-1 inline-block min-h-11 py-2 underline"
            href={`data:text/markdown;charset=utf-8,${encodeURIComponent(report)}`}
            download={ui.report.fileName}
          >
            {ui.report.download}
          </a>
          <p className="mt-2 text-sm text-ink-muted">{ui.limit}</p>
        </div>
      )}
    </section>
  );
}
