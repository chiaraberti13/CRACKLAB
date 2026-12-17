import { useMemo, useState } from 'react';
import {
  IAM_CONSOLE_DATASET_VERSION,
  analyzeIam,
  assignRole,
  iamRoleIds,
  iamRoles,
  iamSeed,
  revokeRole,
  type IamRoleId,
  type IamUser
} from '../labs/iamConsole';
import { iamConsoleReferences, iamConsoleUi } from '../labs/iamConsoleCatalog';
import type { Language } from '../store';

export const IAM_CONSOLE_TITLE = { it: iamConsoleUi.it.title, en: iamConsoleUi.en.title };

interface AuditEntry {
  kind: 'assign' | 'revoke';
  role: IamRoleId;
  userId: string;
  userName: string;
}

/**
 * IAM console lab: a synthetic identity-governance console with a user directory, a detail pane for
 * assigning and revoking roles, a separation-of-duties policy, an access-review summary and an
 * audit trail. The learner reads effective permissions and SoD violations from the deterministic
 * engine and resolves toxic combinations, with each change logged. No real directory is contacted.
 */
export function IamConsoleLab({ language }: { language: Language }) {
  const ui = iamConsoleUi[language];
  const [users, setUsers] = useState<readonly IamUser[]>(iamSeed);
  const [selectedId, setSelectedId] = useState<string>(iamSeed[0]!.id);
  const [trail, setTrail] = useState<AuditEntry[]>([]);

  const analysis = useMemo(() => analyzeIam(users), [users]);
  const selected = users.find((u) => u.id === selectedId) ?? users[0]!;
  const selectedAnalysis = analysis.users.find((u) => u.id === selected.id)!;
  const parts = useMemo(() => ui.feedback(analysis), [ui, analysis]);

  function log(kind: 'assign' | 'revoke', role: IamRoleId, user: IamUser) {
    setTrail((prev) => [{ kind, role, userId: user.id, userName: user.name }, ...prev].slice(0, 20));
  }

  function doAssign(role: IamRoleId) {
    if (selected.roles.includes(role)) return;
    setUsers((cur) => assignRole(cur, selected.id, role));
    log('assign', role, selected);
  }

  function doRevoke(role: IamRoleId) {
    setUsers((cur) => revokeRole(cur, selected.id, role));
    log('revoke', role, selected);
  }

  function reset() {
    setUsers(iamSeed);
    setSelectedId(iamSeed[0]!.id);
    setTrail([]);
  }

  const assignable = iamRoleIds.filter((r) => !selected.roles.includes(r));

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      {/* Console window. */}
      <div className="mt-4 overflow-hidden rounded-card border border-stroke-strong bg-code-bg text-code-ink shadow-lg">
        <div className="flex flex-wrap items-center gap-2 border-b border-code-muted/30 px-3 py-2">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
          </span>
          <span className="flex-1 truncate font-mono text-xs text-code-muted">{ui.directoryTitle}</span>
          <span className="rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">{ui.tag}</span>
        </div>

        <div className="grid gap-0 sm:grid-cols-[1fr_1fr]">
          {/* Directory list. */}
          <div className="border-b border-code-muted/30 sm:border-b-0 sm:border-r">
            <ul role="list">
              {users.map((u) => {
                const ua = analysis.users.find((x) => x.id === u.id)!;
                return (
                  <li key={u.id}>
                    <button
                      type="button"
                      aria-pressed={selectedId === u.id}
                      onClick={() => setSelectedId(u.id)}
                      className="flex w-full items-center justify-between gap-2 border-b border-code-muted/20 px-3 py-2 text-left aria-[pressed=true]:bg-code-ink/10"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-code-ink">{u.name}</span>
                        <span className="block truncate font-mono text-xs text-code-muted">{u.department}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-code-muted">
                        {ua.violations.length === 0 ? '✓' : `▲ ${ua.violations.length}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Detail pane. */}
          <div className="p-3">
            <h3 className="text-sm font-semibold text-code-ink">{selected.name}</h3>
            <p className="font-mono text-xs text-code-muted">{selected.department}</p>

            <h4 className="mt-3 text-xs font-semibold text-code-muted">{ui.assignedRolesTitle}</h4>
            {selected.roles.length === 0 ? (
              <p className="text-xs text-code-muted">—</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {selected.roles.map((r) => (
                  <li key={r} className="flex items-center justify-between gap-2">
                    <span className="text-xs text-code-ink">
                      {ui.roleNames[r]}
                      {iamRoles[r].sensitive && (
                        <span className="ml-1 rounded-pill border border-code-muted/40 px-1.5 text-[10px] text-code-muted">
                          {ui.sensitiveTag}
                        </span>
                      )}
                    </span>
                    <button type="button" className="ds-btn ds-btn--sm shrink-0" onClick={() => doRevoke(r)}>
                      {ui.actions.revoke}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h4 className="mt-3 text-xs font-semibold text-code-muted">{ui.effectiveTitle}</h4>
            {selectedAnalysis.effective.length === 0 ? (
              <p className="text-xs text-code-muted">{ui.noPermissions}</p>
            ) : (
              <p className="font-mono text-xs text-code-ink">
                {selectedAnalysis.effective.map((p) => ui.permissionNames[p]).join(' · ')}
              </p>
            )}

            <h4 className="mt-3 text-xs font-semibold text-code-muted">{ui.violationTitle}</h4>
            {selectedAnalysis.violations.length === 0 ? (
              <p className="text-xs text-code-muted">{ui.noViolation}</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {selectedAnalysis.violations.map((v) => (
                  <li key={v} className="text-xs">
                    <span className="font-semibold text-code-ink">{ui.sodNames[v]}.</span>{' '}
                    <span className="text-code-muted">{ui.sodRationale[v]}</span>
                  </li>
                ))}
              </ul>
            )}

            <fieldset className="mt-3">
              <legend className="text-xs font-semibold text-code-muted">{ui.rolesLegend}</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {assignable.map((r) => (
                  <button key={r} type="button" className="ds-btn ds-btn--sm" onClick={() => doAssign(r)}>
                    {ui.actions.assign}: {ui.roleNames[r]}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </div>

      {/* Access review summary. */}
      <section className="mt-4" aria-label={ui.reviewTitle} aria-live="polite">
        <h3>{ui.reviewTitle}</h3>
        <p
          role="status"
          className={`sev ${analysis.totalViolations === 0 ? 'sev-low' : 'sev-high'} font-semibold`}
        >
          {analysis.totalViolations === 0
            ? ui.reviewClean
            : ui.reviewScore(analysis.usersInViolation, analysis.totalViolations)}
        </p>
      </section>

      {/* Audit trail. */}
      <section className="mt-4" aria-label={ui.auditTitle}>
        <h3>{ui.auditTitle}</h3>
        {trail.length === 0 ? (
          <p className="text-sm text-ink-muted">{ui.auditEmpty}</p>
        ) : (
          <ol className="mt-1 space-y-1 font-mono text-xs">
            {trail.map((t, i) => (
              <li key={`${t.kind}-${t.role}-${t.userId}-${i}`} className="border-b border-stroke py-1">
                {t.kind === 'assign'
                  ? ui.auditAssign(ui.roleNames[t.role], t.userName)
                  : ui.auditRevoke(ui.roleNames[t.role], t.userName)}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-4">
        <h3>{ui.feedbackTitle}</h3>
        <ol className="mt-2 space-y-3 pl-5">
          {ui.parts.map((title, index) => (
            <li key={title}>
              <strong>{title}.</strong> {parts[index]}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-ink-muted">
          {ui.provenance.replace('{version}', IAM_CONSOLE_DATASET_VERSION)}
        </p>
      </section>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="ds-btn" onClick={reset}>
          {ui.actions.reset}
        </button>
      </div>

      <nav className="mt-4 flex flex-wrap gap-4" aria-label={ui.relatedGuide}>
        <a href="/guida/iam-detection/">{ui.relatedGuide}</a>
        <a href="/simula/identity-triage/">{ui.relatedSimulation}</a>
        <a href="/verifica/">{ui.assessmentLink}</a>
      </nav>
      <h3>{ui.referencesTitle}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {iamConsoleReferences.map((ref) => (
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
