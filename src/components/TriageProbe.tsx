import { useMemo, useState, type ReactNode } from 'react';
import {
  EMPTY_FILTER,
  TRIAGE_ACCOUNTS,
  TRIAGE_EVENTS,
  TRIAGE_HOST,
  TRIAGE_PRIVILEGED_GROUPS,
  TRIAGE_PROVIDER,
  assessTriage,
  buildReport,
  correlate,
  distinct,
  eventDetails,
  filterTriage,
  judgeDecision,
  minuteBuckets,
  rubricKeys,
  scoreInvestigation,
  triageConfidences,
  triageDateTime,
  triageDecisions,
  triageHypotheses,
  triageVariantIds,
  type InvestigationState,
  type TriageDecision,
  type TriageEvent,
  type TriageFilter,
  type TriageHypothesis,
  type TriageVariantId,
  type UserConfidence
} from '../sim/identityTriage';
import { triageUi } from '../sim/triageCatalog';
import { desktopUi } from '../sim/desktopCatalog';
import type { Language } from '../store';

type App = 'monitor' | 'viewer' | 'directory' | 'notebook';
const apps: App[] = ['monitor', 'viewer', 'directory', 'notebook'];

/** An application window: title bar with a «Simulation» tag, a decorative menu bar and an inert body. */
function Window({
  title,
  simTag,
  menu,
  children
}: {
  title: string;
  simTag: string;
  menu?: string[];
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-card border border-stroke-strong" role="group" aria-label={title}>
      <div className="flex flex-wrap items-center gap-2 bg-code-bg px-3 py-2 text-code-ink">
        <span aria-hidden="true" className="flex gap-1">
          <span className="block h-2.5 w-2.5 rounded-full bg-code-muted/60" />
          <span className="block h-2.5 w-2.5 rounded-full bg-code-muted/60" />
          <span className="block h-2.5 w-2.5 rounded-full bg-code-muted/60" />
        </span>
        <span className="min-w-0 break-words font-mono text-sm">{title}</span>
        <span className="ml-auto rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">
          {simTag}
        </span>
      </div>
      {menu && (
        <div
          className="flex gap-4 border-b border-stroke bg-surface-subtle px-3 py-1.5 text-xs text-ink-muted"
          aria-hidden="true"
        >
          {menu.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      )}
      <div className="bg-surface text-ink-primary">{children}</div>
    </div>
  );
}

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
const pill = 'ds-btn ds-btn--sm';

/**
 * Identity incident workspace (case CL-G01) as a small simulated desktop: a sign-in monitor with an
 * alert, an Event Viewer with the real log layout (log tree, event list, General/Details panes, filter),
 * a directory console (Member Of) and an evidence notebook with a reasoning rubric. State lives in the
 * component only: nothing is persisted or sent anywhere.
 */
export function TriageProbe({ language }: { language: Language }) {
  const ui = triageUi[language];
  const d = desktopUi[language];
  const [app, setApp] = useState<App>('monitor');
  const [variant, setVariant] = useState<TriageVariantId>('elevated-burst');
  const [log, setLog] = useState<'application' | 'security' | 'system'>('security');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<TriageFilter>(EMPTY_FILTER);
  const [selected, setSelected] = useState<string | null>(null);
  const [evTab, setEvTab] = useState<'general' | 'details'>('general');
  const [dirSel, setDirSel] = useState<string | null>(null);
  const [dirTab, setDirTab] = useState<'general' | 'memberOf'>('general');
  const [collected, setCollected] = useState<string[]>([]);
  const [roleChecked, setRoleChecked] = useState(false);
  const [hypotheses, setHypotheses] = useState<TriageHypothesis[]>([]);
  const [confidence, setConfidence] = useState<UserConfidence | null>(null);
  const [decision, setDecision] = useState<TriageDecision | null>(null);
  const [revealed, setRevealed] = useState(false);

  const all = TRIAGE_EVENTS[variant];
  const assessment = useMemo(() => assessTriage(all), [all]);
  const rows = log === 'security' ? filterTriage(all, filter) : [];
  const failures = all.filter((e) => e.id === 4625).length;
  const buckets = minuteBuckets(all);
  const peak = Math.max(1, ...buckets.map((b) => Math.max(b.failed, b.success)));
  const current = rows.find((e) => e.eid === selected) ?? null;
  const state: InvestigationState = { variant, collected, roleChecked, hypotheses, confidence, decision };
  const result = revealed ? scoreInvestigation(state) : null;
  const report = revealed ? buildReport(state) : '';

  const reset = () => {
    setFilter(EMPTY_FILTER);
    setFilterOpen(false);
    setSelected(null);
    setDirSel(null);
    setDirTab('general');
    setEvTab('general');
    setLog('security');
    setCollected([]);
    setRoleChecked(false);
    setHypotheses([]);
    setConfidence(null);
    setDecision(null);
    setRevealed(false);
  };
  const setF = (key: keyof TriageFilter, value: string) =>
    setFilter((f) => ({
      ...f,
      [key]: (key === 'logonType' || key === 'eventId') && value !== 'all' ? Number(value) : value
    }));
  const select = (
    key: keyof TriageFilter,
    label: string,
    options: (string | number)[],
    fmt: (o: string | number) => string = String
  ) => (
    <label className="block text-sm">
      {label}{' '}
      <select className="ds-select" value={String(filter[key])} onChange={(e) => setF(key, e.target.value)}>
        <option value="all">{ui.filters.all}</option>
        {options.map((o) => (
          <option key={o} value={String(o)}>
            {fmt(o)}
          </option>
        ))}
      </select>
    </label>
  );

  const renderDetail = (e: TriageEvent) => {
    const det = eventDetails(e);
    const val = (v: string) => (v === '%%2313' ? d.viewer.failureReason : v);
    return evTab === 'general' ? (
      <div className="font-mono text-xs">
        <p className="font-semibold">{d.viewer.intro[det.kind]}</p>
        {det.sections.map((s) => {
          // A section with an empty header (the 4625 "Logon Type:" line) renders as a bare
          // top-level field row, matching how Windows writes that event.
          const heading = d.viewer.sections[s.key];
          return (
            <div key={s.key} className="mt-2">
              {heading && <p className="font-semibold">{heading}</p>}
              <dl className={(heading ? 'ml-4 ' : '') + 'grid grid-cols-[auto_1fr] gap-x-3'}>
                {s.fields.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-ink-secondary">{d.viewer.fields[k]}:</dt>
                    <dd className="break-all">{val(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="font-mono text-xs">
        <p className="font-semibold">{d.viewer.friendlyView}</p>
        <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3">
          {det.sections.flatMap((s) =>
            s.fields.map(([k, v]) => (
              <div key={s.key + k} className="contents">
                <dt className="text-ink-secondary">
                  {s.key}.{k}
                </dt>
                <dd className="break-all">{v}</dd>
              </div>
            ))
          )}
        </dl>
      </div>
    );
  };

  const target = TRIAGE_ACCOUNTS.find((a) => a.account === dirSel) ?? null;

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
              className={pill}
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

      <div
        role="toolbar"
        aria-label={d.taskbar}
        className="mt-3 flex flex-wrap gap-2 rounded-card border border-stroke bg-surface-subtle p-2"
      >
        {apps.map((a) => (
          <button key={a} type="button" aria-pressed={app === a} className={pill} onClick={() => setApp(a)}>
            {d.apps[a]}
          </button>
        ))}
      </div>

      <div className="mt-3">
        {app === 'monitor' && (
          <Window title={ui.monitor.title} simTag={ui.simTag}>
            <div className="p-3">
              <div role="note" className="rounded-card border border-stroke-strong bg-surface-subtle p-3">
                <p className="font-semibold">{d.alert.title}</p>
                <p className="text-sm">{d.alert.body(assessment.account, TRIAGE_HOST)}</p>
                <button type="button" className={pill + ' mt-2'} onClick={() => setApp('viewer')}>
                  {d.alert.open}
                </button>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  [ui.monitor.failed, failures],
                  [ui.monitor.success, all.length - failures],
                  [ui.monitor.hosts, new Set(all.map((e) => e.host)).size]
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-ink-secondary">{label}</dt>
                    <dd className="font-mono text-2xl font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <svg
                viewBox={`0 0 ${buckets.length * 40} 60`}
                role="img"
                aria-label={ui.monitor.chartLabel}
                className="mt-2 h-24 w-full text-ink-primary"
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
              <details className="text-xs">
                <summary className="min-h-[var(--ds-control-min)] cursor-pointer py-2">
                  {ui.monitor.tableSummary}
                </summary>
                <table className="w-full table-fixed font-mono">
                  <thead>
                    <tr className="text-left text-ink-secondary">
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
          </Window>
        )}

        {app === 'viewer' && (
          <Window title={d.viewer.windowTitle} simTag={ui.simTag} menu={d.viewer.menu}>
            <div className="flex flex-wrap items-center gap-2 border-b border-stroke p-2">
              <button type="button" className={pill} aria-pressed={filterOpen} onClick={() => setFilterOpen((o) => !o)}>
                {d.viewer.filterOpen}
              </button>
              <button type="button" className={pill} onClick={() => setFilter(EMPTY_FILTER)}>
                {d.viewer.filterClear}
              </button>
            </div>
            {filterOpen && (
              <div
                role="group"
                aria-label={d.viewer.filterTitle}
                className="grid gap-2 border-b border-stroke bg-surface-subtle p-3 sm:grid-cols-2"
              >
                {select('eventId', d.viewer.eventIds, [4624, 4625])}
                {select('account', ui.filters.account, distinct(all, 'account'))}
                {select('source', ui.filters.source, distinct(all, 'source'))}
                {select('host', ui.filters.host, distinct(all, 'host'))}
                {select(
                  'logonType',
                  ui.filters.logonType,
                  distinct(all, 'logonType'),
                  (o) => ui.logonNames[o as 2 | 3 | 10]
                )}
              </div>
            )}
            <div className="grid md:grid-cols-[11rem_1fr_9rem]">
              <nav
                aria-label={d.viewer.tree.root}
                className="border-b border-stroke p-2 text-sm md:border-b-0 md:border-r"
              >
                <p className="font-semibold">{d.viewer.tree.root}</p>
                <p className="ml-3 text-ink-secondary">{d.viewer.tree.custom}</p>
                <p className="ml-3 text-ink-secondary">{d.viewer.tree.windows}</p>
                {(['application', 'security', 'system'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={log === l}
                    className={pill + ' ml-6 mt-1 block w-[calc(100%-1.5rem)] text-left'}
                    onClick={() => {
                      setLog(l);
                      setSelected(null);
                    }}
                  >
                    {d.viewer.tree[l]}
                  </button>
                ))}
              </nav>
              <div className="min-w-0 border-b border-stroke md:border-b-0 md:border-r">
                <p
                  className="border-b border-stroke bg-surface-subtle px-2 py-1 text-xs font-semibold"
                  aria-live="polite"
                >
                  {log === 'security' ? d.viewer.listTitle(rows.length) : d.viewer.tree[log]}
                </p>
                {log !== 'security' || rows.length === 0 ? (
                  <p className="p-3 text-sm text-ink-muted">{log !== 'security' ? d.viewer.emptyLog : ui.empty}</p>
                ) : (
                  <div
                    className="max-h-64 overflow-auto"
                    role="region"
                    aria-label={d.viewer.listTitle(rows.length)}
                    tabIndex={0}
                  >
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-stroke text-left text-ink-secondary">
                          {(['level', 'dateTime', 'source', 'eventId', 'category'] as const).map((c) => (
                            <th key={c} scope="col" className="whitespace-nowrap px-2 py-1">
                              {d.viewer.columns[c]}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((e) => (
                          <tr
                            key={e.eid}
                            aria-selected={selected === e.eid}
                            className={`border-b border-stroke ${selected === e.eid ? 'bg-accent-soft' : ''}`}
                          >
                            <td className="whitespace-nowrap px-2 py-1">
                              <button
                                type="button"
                                className="min-h-[var(--ds-control-min)] text-left underline"
                                aria-label={`${e.id === 4625 ? d.viewer.levels.failed : d.viewer.levels.success} ${e.eid}`}
                                aria-pressed={selected === e.eid}
                                onClick={() => setSelected(selected === e.eid ? null : e.eid)}
                              >
                                {e.id === 4625 ? d.viewer.levels.failed : d.viewer.levels.success}
                              </button>
                            </td>
                            <td className="whitespace-nowrap px-2 py-1 font-mono">{triageDateTime(e.t)}</td>
                            <td className="whitespace-nowrap px-2 py-1">{TRIAGE_PROVIDER}</td>
                            <td className="px-2 py-1 font-mono">{e.id}</td>
                            <td className="px-2 py-1">{d.viewer.category}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="border-t border-stroke p-2" aria-live="polite">
                  <div className="flex gap-2">
                    {(['general', 'details'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={evTab === t}
                        className={pill}
                        onClick={() => setEvTab(t)}
                      >
                        {d.viewer.tabs[t]}
                      </button>
                    ))}
                  </div>
                  <div
                    className="mt-2 max-h-72 overflow-auto"
                    role="region"
                    aria-label={d.viewer.tabs[evTab]}
                    tabIndex={0}
                  >
                    {current ? renderDetail(current) : <p className="text-xs text-ink-muted">{d.viewer.selectHint}</p>}
                  </div>
                </div>
              </div>
              <aside aria-label={d.viewer.actions} className="p-2 text-sm">
                <p className="font-semibold">{d.viewer.actions}</p>
                {current ? (
                  <button
                    type="button"
                    className={pill + ' mt-2'}
                    onClick={() => setCollected((c) => toggle(c, current.eid))}
                  >
                    {collected.includes(current.eid) ? d.viewer.uncopy : d.viewer.copy}
                  </button>
                ) : (
                  <p className="mt-2 text-xs text-ink-muted">{d.viewer.selectHint}</p>
                )}
                <p className="mt-2 text-xs text-ink-secondary">
                  {d.viewer.inNotebook}: {collected.length}
                </p>
              </aside>
            </div>
            <p className="border-t border-stroke px-3 py-2 text-xs text-ink-muted">{d.viewer.note}</p>
          </Window>
        )}

        {app === 'directory' && (
          <Window title={d.directory.windowTitle} simTag={ui.simTag} menu={d.viewer.menu}>
            <div className="grid md:grid-cols-[10rem_1fr]">
              <nav
                aria-label={d.directory.tree.root}
                className="border-b border-stroke p-2 text-sm md:border-b-0 md:border-r"
              >
                <p className="font-semibold">{d.directory.tree.root}</p>
                <p className="ml-3 font-semibold">{d.directory.tree.users}</p>
                <p className="ml-3 text-ink-secondary">{d.directory.tree.groups}</p>
              </nav>
              <div className="min-w-0 p-2">
                <div className="overflow-x-auto" role="region" aria-label={d.directory.tree.users} tabIndex={0}>
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stroke text-left text-ink-secondary">
                        <th scope="col" className="py-1 pr-3">
                          {d.directory.columns.name}
                        </th>
                        <th scope="col" className="py-1 pr-3">
                          {d.directory.columns.type}
                        </th>
                        <th scope="col" className="py-1">
                          {d.directory.columns.description}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {TRIAGE_ACCOUNTS.map((a) => (
                        <tr
                          key={a.account}
                          className={`border-b border-stroke ${dirSel === a.account ? 'bg-accent-soft' : ''}`}
                        >
                          <td className="py-1 pr-3">
                            <button
                              type="button"
                              className="min-h-[var(--ds-control-min)] text-left font-mono text-xs underline"
                              aria-pressed={dirSel === a.account}
                              onClick={() => {
                                setDirSel(a.account);
                                setDirTab('general');
                              }}
                            >
                              {a.account}
                            </button>
                          </td>
                          <td className="py-1 pr-3">{d.directory.userType}</td>
                          <td className="py-1">{d.directory.descriptions[a.role]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-2 border-t border-stroke pt-2" aria-live="polite">
                  {target ? (
                    <>
                      <div className="flex gap-2">
                        {(['general', 'memberOf'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={dirTab === t}
                            className={pill}
                            onClick={() => {
                              setDirTab(t);
                              if (t === 'memberOf' && target.account === assessment.account) setRoleChecked(true);
                            }}
                          >
                            {d.directory.tabs[t]}
                          </button>
                        ))}
                      </div>
                      {dirTab === 'general' ? (
                        <p className="mt-2 text-sm">
                          <span className="font-mono text-xs">{target.account}</span> ·{' '}
                          {d.directory.descriptions[target.role]}
                        </p>
                      ) : (
                        <div className="mt-2">
                          <p className="text-sm font-semibold">{d.directory.memberOfTitle}</p>
                          <ul className="list-disc pl-5 text-sm">
                            {target.groups.map((g) => (
                              <li key={g}>
                                {g}
                                {TRIAGE_PRIVILEGED_GROUPS.includes(g) && (
                                  <strong> — {d.directory.elevatedGroup}</strong>
                                )}
                              </li>
                            ))}
                          </ul>
                          {!target.elevated && <p className="text-xs text-ink-muted">{d.directory.notElevated}</p>}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-ink-muted">{d.directory.selectHint}</p>
                  )}
                </div>
              </div>
            </div>
            <p className="border-t border-stroke px-3 py-2 text-xs text-ink-muted">{d.directory.note}</p>
          </Window>
        )}

        {app === 'notebook' && (
          <Window title={ui.notebook.title} simTag={ui.simTag}>
            <div className="p-3">
              <h4 className="text-sm font-semibold">{ui.notebook.factsTitle}</h4>
              {collected.length === 0 ? (
                <p className="text-sm text-ink-muted">{ui.notebook.factsEmpty}</p>
              ) : (
                <ul className="list-disc pl-5 font-mono text-xs">
                  {all
                    .filter((e) => collected.includes(e.eid))
                    .map((e) => (
                      <li key={e.eid}>
                        {e.eid} · {triageDateTime(e.t)} · {e.id} · {e.account} · {e.source}
                      </li>
                    ))}
                </ul>
              )}
              <p className="mt-1 text-xs text-ink-secondary">{roleChecked ? ui.roleChecked : ''}</p>
              <fieldset className="mt-3" disabled={revealed}>
                <legend className="text-sm font-semibold">{ui.notebook.hypothesesTitle}</legend>
                <p className="text-sm text-ink-muted">{ui.notebook.hypothesesNote}</p>
                {triageHypotheses.map((h) => (
                  <label key={h} className="flex min-h-[var(--ds-control-min)] items-center gap-2">
                    <input
                      className="ds-check"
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
                    className="ds-select"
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
                {triageDecisions.map((x) => (
                  <label key={x} className="flex min-h-[var(--ds-control-min)] items-center gap-2">
                    <input
                      className="ds-check"
                      type="radio"
                      name="triage-decision"
                      checked={decision === x}
                      onChange={() => setDecision(x)}
                    />
                    {ui.decisions[x]}
                  </label>
                ))}
              </fieldset>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="ds-btn ds-btn-primary"
                  disabled={decision === null || revealed}
                  onClick={() => setRevealed(true)}
                >
                  {ui.compare}
                </button>
                <button type="button" className="ds-btn" onClick={reset}>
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
                  {all
                    .filter((e) => collected.includes(e.eid) && correlate(e, assessment) !== 'related')
                    .map((e) => (
                      <p key={e.eid} className="text-sm">
                        {e.eid}: {ui.viewer.correlation[correlate(e, assessment)]}
                      </p>
                    ))}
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
                    className="mt-1 inline-block min-h-[var(--ds-control-min)] py-2 underline"
                    href={`data:text/markdown;charset=utf-8,${encodeURIComponent(report)}`}
                    download={ui.report.fileName}
                  >
                    {ui.report.download}
                  </a>
                  <p className="mt-2 text-sm text-ink-muted">{ui.limit}</p>
                </div>
              )}
            </div>
          </Window>
        )}
      </div>
    </section>
  );
}
