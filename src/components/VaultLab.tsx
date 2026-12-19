import { useMemo, useState } from 'react';
import {
  VAULT_DATASET_VERSION,
  analyzeVault,
  rotateEntry,
  setTwoFactor,
  vaultIssues,
  vaultSeed,
  type VaultEntry
} from '../labs/vault';
import { vaultLabUi, vaultReferences } from '../labs/vaultCatalog';
import type { Language } from '../store';
import { CausalTrace } from './CausalTrace';
import { vaultTrace } from '../labs/causalTraceCatalog';

export const VAULT_LAB_TITLE = { it: vaultLabUi.it.title, en: vaultLabUi.en.title };

/**
 * Password-vault lab: a synthetic password-manager mock-up with a list of entries, a detail pane
 * and a security health report. The learner reveals entries, reads their issues and applies fixes
 * (rotate to a strong unique password, enable a second factor), watching the deterministic engine
 * recompute the score and totals. Passwords are fixed demonstration strings for `.example`
 * services, nothing is submitted and no breach service is contacted.
 */
export function VaultLab({ language }: { language: Language }) {
  const ui = vaultLabUi[language];
  const [entries, setEntries] = useState<readonly VaultEntry[]>(vaultSeed);
  const [selectedId, setSelectedId] = useState<string>(vaultSeed[0]!.id);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [changed, setChanged] = useState(false);

  const audit = useMemo(() => analyzeVault(entries), [entries]);
  const selected = entries.find((e) => e.id === selectedId) ?? entries[0]!;
  const selectedAudit = audit.entries.find((e) => e.id === selected.id)!;
  const parts = useMemo(() => ui.feedback(audit), [ui, audit]);

  function toggleReveal(id: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function reset() {
    setEntries(vaultSeed);
    setSelectedId(vaultSeed[0]!.id);
    setRevealed(new Set());
    setChanged(false);
  }

  const scoreTone = audit.score >= 80 ? 'sev-low' : audit.score >= 50 ? 'sev-medium' : 'sev-high';

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      <CausalTrace
        key={selectedId + changed}
        language={language}
        active={changed ? 2 : 0}
        steps={vaultTrace(language, changed)}
      />

      {/* Password-manager window. */}
      <div className="mt-4 overflow-hidden rounded-card border border-stroke-strong bg-code-bg text-code-ink shadow-lg">
        <div className="flex flex-wrap items-center gap-2 border-b border-code-muted/30 px-3 py-2">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
          </span>
          <span className="flex-1 truncate font-mono text-xs text-code-muted">{ui.listTitle}</span>
          <span className="rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">{ui.tag}</span>
        </div>

        <div className="grid gap-0 sm:grid-cols-[1fr_1fr]">
          {/* Entry list. */}
          <div className="border-b border-code-muted/30 sm:border-b-0 sm:border-r">
            <ul role="list">
              {entries.map((e) => {
                const ea = audit.entries.find((x) => x.id === e.id)!;
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      aria-pressed={selectedId === e.id}
                      onClick={() => {
                        setSelectedId(e.id);
                        setChanged(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 border-b border-code-muted/20 px-3 py-2 text-left aria-[pressed=true]:bg-code-ink/10"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-code-ink">{e.service}</span>
                        <span className="block truncate font-mono text-xs text-code-muted">{e.url}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-code-muted">
                        {ea.issues.length === 0 ? '✓' : `● ${ea.issues.length}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Detail pane. */}
          <div className="p-3">
            <h3 className="text-sm font-semibold text-code-ink">{selected.service}</h3>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
              <dt className="text-code-muted">{ui.urlLabel}</dt>
              <dd className="break-all text-code-ink">{selected.url}</dd>
              <dt className="text-code-muted">{ui.columns.username}</dt>
              <dd className="break-all text-code-ink">{selected.username}</dd>
              <dt className="text-code-muted">{ui.columns.password}</dt>
              <dd className="flex items-center gap-2 text-code-ink">
                <span className="break-all">{revealed.has(selected.id) ? selected.password : '••••••••••'}</span>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm shrink-0"
                  aria-pressed={revealed.has(selected.id)}
                  onClick={() => toggleReveal(selected.id)}
                >
                  {revealed.has(selected.id) ? ui.hide : ui.reveal}
                </button>
              </dd>
              <dt className="text-code-muted">{ui.columns.status}</dt>
              <dd className="text-code-ink">{ui.strengthLabel[selected.strength]}</dd>
              <dt className="text-code-muted">{ui.ageLabel}</dt>
              <dd className="text-code-ink">{ui.ageValue(selected.ageMonths)}</dd>
            </dl>

            <p className="mt-2 text-xs text-code-ink">{selected.twoFactor ? ui.twoFactorOn : ui.twoFactorOff}</p>

            {selectedAudit.issues.length === 0 ? (
              <p className="mt-2 text-xs text-code-muted">{ui.noIssues}</p>
            ) : (
              <ul className="mt-2 space-y-1">
                {selectedAudit.issues.map((i) => (
                  <li key={i} className="text-xs">
                    <span className="font-semibold text-code-ink">{ui.issueNames[i]}.</span>{' '}
                    <span className="text-code-muted">{ui.issueBrief[i]}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="ds-btn ds-btn--sm ds-btn-primary"
                onClick={() => {
                  setEntries((cur) => rotateEntry(cur, selected.id));
                  setChanged(true);
                }}
              >
                {ui.actions.rotate}
              </button>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                onClick={() => {
                  setEntries((cur) => setTwoFactor(cur, selected.id, !selected.twoFactor));
                  setChanged(true);
                }}
              >
                {selected.twoFactor ? ui.actions.disable2fa : ui.actions.enable2fa}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Security health report. */}
      <section className="mt-4" aria-label={ui.dashboardTitle} aria-live="polite">
        <h3>{ui.dashboardTitle}</h3>
        <p className={`sev ${scoreTone} font-semibold`}>
          {ui.scoreLabel}: {audit.score}/100
        </p>
        <p className="text-sm text-ink-muted">{ui.scoreNote}</p>
        <h4 className="mt-2 text-sm font-semibold">{ui.totalsTitle}</h4>
        <dl className="mt-1 grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
          {vaultIssues.map((i) => (
            <div key={i} className="flex justify-between gap-3 border-b border-stroke py-1">
              <dt className="text-ink-secondary">{ui.issueNames[i]}</dt>
              <dd className="font-mono font-semibold">{audit.totals[i]}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-4">{ui.feedbackTitle}</h3>
        <ol className="mt-2 space-y-3 pl-5">
          {ui.parts.map((title, index) => (
            <li key={title}>
              <strong>{title}.</strong> {parts[index]}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', VAULT_DATASET_VERSION)}</p>
      </section>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="ds-btn" onClick={reset}>
          {ui.actions.reset}
        </button>
      </div>

      <nav className="mt-4 flex flex-wrap gap-4" aria-label={ui.relatedGuide}>
        <a href="/guida/breach-exposure/">{ui.relatedGuide}</a>
        <a href="/simula/pwned-example/">{ui.relatedSimulation}</a>
        <a href="/verifica/">{ui.assessmentLink}</a>
      </nav>
      <h3>{ui.referencesTitle}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {vaultReferences.map((ref) => (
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
