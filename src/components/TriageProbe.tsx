import { useState } from 'react';
import {
  EMPTY_FILTER,
  TRIAGE_ACCOUNTS,
  TRIAGE_EVENTS,
  assessTriage,
  distinct,
  filterTriage,
  judgeDecision,
  triageDecisions,
  triageTimestamp,
  triageVariantIds,
  type TriageDecision,
  type TriageFilter,
  type TriageVariantId
} from '../sim/identityTriage';
import { triageUi } from '../sim/triageCatalog';
import type { Language } from '../store';

/** Interactive probe for the identity triage scenario: filter events, read the role matrix, decide, compare. */
export function TriageProbe({ language }: { language: Language }) {
  const ui = triageUi[language];
  const [variant, setVariant] = useState<TriageVariantId>('elevated-burst');
  const [filter, setFilter] = useState<TriageFilter>(EMPTY_FILTER);
  const [decision, setDecision] = useState<TriageDecision | null>(null);
  const [revealed, setRevealed] = useState(false);
  const all = TRIAGE_EVENTS[variant];
  const rows = filterTriage(all, filter);
  const assessment = assessTriage(all);
  const failures = rows.filter((e) => e.id === 4625).length;
  const set = <K extends keyof TriageFilter>(key: K, value: string) =>
    setFilter((f) => ({ ...f, [key]: key === 'logonType' && value !== 'all' ? Number(value) : value }));
  const reset = () => {
    setFilter(EMPTY_FILTER);
    setDecision(null);
    setRevealed(false);
  };
  const filterSelect = (
    key: keyof TriageFilter,
    label: string,
    options: (string | number)[],
    format: (o: string | number) => string = String
  ) => (
    <label className="block text-sm">
      {label}{' '}
      <select value={String(filter[key])} onChange={(e) => set(key, e.target.value)}>
        <option value="all">{ui.filters.all}</option>
        {options.map((o) => (
          <option key={o} value={String(o)}>
            {format(o)}
          </option>
        ))}
      </select>
    </label>
  );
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
        {filterSelect('account', ui.filters.account, distinct(all, 'account'))}
        {filterSelect('source', ui.filters.source, distinct(all, 'source'))}
        {filterSelect('host', ui.filters.host, distinct(all, 'host'))}
        {filterSelect(
          'logonType',
          ui.filters.logonType,
          distinct(all, 'logonType'),
          (o) => ui.logonNames[o as 2 | 3 | 10]
        )}
      </div>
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
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr key={`${e.t}-${e.account}-${e.id}`} className="border-b border-code-muted/20">
                      <td className="py-1 pr-3">{triageTimestamp(e.t)}</td>
                      <td className="py-1 pr-3">{ui.eventNames[e.id]}</td>
                      <td className="py-1 pr-3">{e.account}</td>
                      <td className="py-1 pr-3">{e.host}</td>
                      <td className="py-1 pr-3">{e.source}</td>
                      <td className="py-1 pr-3">{ui.logonNames[e.logonType]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <h4 className="mt-4 font-semibold text-ink-primary">{ui.matrixTitle}</h4>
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
            {TRIAGE_ACCOUNTS.map((a) => (
              <tr key={a.account} className="border-b border-stroke">
                <td className="py-1 pr-3 font-mono text-xs">{a.account}</td>
                <td className="py-1 pr-3">{ui.roles[a.role]}</td>
                <td className="py-1">{a.elevated ? ui.elevatedYes : ui.elevatedNo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-sm text-ink-muted">{ui.matrixNote}</p>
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
      {revealed && decision && (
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
          <p className="mt-2 text-sm text-ink-muted">{ui.limit}</p>
        </div>
      )}
    </section>
  );
}
