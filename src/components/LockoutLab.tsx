import { useMemo, useState } from 'react';
import {
  DURATION_MAX,
  LOCKOUT_DATASET_VERSION,
  LOCKOUT_USER,
  RESET_MAX,
  THRESHOLD_MAX,
  analyzeLockout,
  attackIds,
  lockoutPosture,
  resetWithinDuration,
  type AttackId,
  type LockoutConfig
} from '../labs/lockout';
import { lockoutFeedback, lockoutLabUi, lockoutReferences } from '../labs/lockoutCatalog';
import type { Language } from '../store';

export const LOCKOUT_LAB_TITLE = { it: lockoutLabUi.it.title, en: lockoutLabUi.en.title };

/**
 * Account-lockout policy lab: a faithful mock-up of the three documented lockout settings plus a
 * modern smart/global-lockout toggle, and an attack simulator. The deterministic engine derives,
 * for each profile, whether the lockout fires, whether the attacker is stopped and whether a
 * legitimate user is harmed. No authentication happens, nothing contacts a real system, data is
 * synthetic and every surface is labelled a simulation.
 */
export function LockoutLab({ language }: { language: Language }) {
  const ui = lockoutLabUi[language];
  const [threshold, setThreshold] = useState(5);
  const [durationMin, setDurationMin] = useState(30);
  const [resetMin, setResetMin] = useState(15);
  const [smart, setSmart] = useState(false);
  const [attack, setAttack] = useState<AttackId>('brute-single');
  const [ran, setRan] = useState(false);

  const config = useMemo<LockoutConfig>(
    () => ({ threshold, durationMin, resetMin, smart }),
    [threshold, durationMin, resetMin, smart]
  );
  const analysis = useMemo(() => analyzeLockout(config, attack), [config, attack]);
  const posture = useMemo(() => lockoutPosture(config), [config]);
  const parts = useMemo(
    () => lockoutFeedback(language, analysis, config, posture),
    [language, analysis, config, posture]
  );
  const resetOk = resetWithinDuration(config);

  const outcomeTone =
    analysis.outcome === 'locked'
      ? 'sev-low'
      : analysis.outcome === 'not-triggered'
        ? attack === 'legit'
          ? 'sev-low'
          : 'sev-high'
        : analysis.outcome === 'evaded'
          ? 'sev-high'
          : 'sev-medium';

  function invalidate() {
    setRan(false);
  }

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Policy editor: the three documented lockout settings, laid out as a security-policy table. */}
        <section aria-label={ui.policyTitle} className="rounded-card border border-stroke p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="mt-0!">{ui.policyTitle}</h3>
            <span className="rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">{ui.tag}</span>
          </div>

          <div className="mt-3 space-y-4">
            <div>
              <label htmlFor="lockout-threshold" className="block text-sm font-semibold">
                {ui.thresholdLabel}
              </label>
              <input
                id="lockout-threshold"
                type="range"
                min={0}
                max={THRESHOLD_MAX}
                value={threshold}
                aria-describedby="lockout-threshold-value"
                onChange={(e) => {
                  setThreshold(Number(e.target.value));
                  invalidate();
                }}
                className="mt-2 w-full"
              />
              <p id="lockout-threshold-value" className="mt-1 font-mono text-sm">
                {threshold === 0 ? ui.thresholdNever : `${threshold} ${ui.thresholdUnit}`}
              </p>
            </div>

            <div>
              <label htmlFor="lockout-duration" className="block text-sm font-semibold">
                {ui.durationLabel}
              </label>
              <input
                id="lockout-duration"
                type="range"
                min={1}
                max={DURATION_MAX}
                step={1}
                value={durationMin}
                aria-describedby="lockout-duration-value"
                onChange={(e) => {
                  setDurationMin(Number(e.target.value));
                  invalidate();
                }}
                className="mt-2 w-full"
              />
              <p id="lockout-duration-value" className="mt-1 font-mono text-sm">
                {durationMin} {ui.minutesUnit}
              </p>
            </div>

            <div>
              <label htmlFor="lockout-reset" className="block text-sm font-semibold">
                {ui.resetLabel}
              </label>
              <input
                id="lockout-reset"
                type="range"
                min={1}
                max={RESET_MAX}
                step={1}
                value={resetMin}
                aria-describedby="lockout-reset-value"
                onChange={(e) => {
                  setResetMin(Number(e.target.value));
                  invalidate();
                }}
                className="mt-2 w-full"
              />
              <p id="lockout-reset-value" className="mt-1 font-mono text-sm">
                {resetMin} {ui.minutesUnit}
              </p>
            </div>

            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="ds-check mt-1"
                checked={smart}
                onChange={(e) => {
                  setSmart(e.target.checked);
                  invalidate();
                }}
              />
              <span>
                <span className="font-semibold">{ui.smartLabel}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">{ui.smartBrief}</span>
              </span>
            </label>

            {!resetOk && (
              <p role="alert" className="sev sev-medium text-sm">
                {ui.resetWarning}
              </p>
            )}
          </div>
        </section>

        {/* Attack simulator. */}
        <section aria-label={ui.attackLegend} className="rounded-card border border-stroke p-4">
          <h3 className="mt-0!">{ui.attackLegend}</h3>
          <p className="font-mono text-xs text-ink-muted">{LOCKOUT_USER}</p>
          <ul className="mt-3 flex flex-col gap-3">
            {attackIds.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="ds-btn w-full text-left font-semibold aria-[pressed=true]:border-accent"
                  aria-pressed={attack === id}
                  onClick={() => {
                    setAttack(id);
                    invalidate();
                  }}
                >
                  {ui.attacks[id].name}
                </button>
                <p className="mt-1 text-xs text-ink-muted">{ui.attacks[id].brief}</p>
              </li>
            ))}
          </ul>
          <button type="button" className="ds-btn ds-btn-primary mt-4" onClick={() => setRan(true)}>
            {ui.run}
          </button>
        </section>
      </div>

      {ran && (
        <div aria-live="polite">
          <section className="mt-4" aria-label={ui.resultTitle}>
            <p role="status" className={`sev ${outcomeTone} font-semibold cl-reveal`}>
              {ui.outcomes[analysis.outcome]} — {ui.reasonNames[analysis.reason]}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              <span className={`sev ${analysis.attackerStopped ? 'sev-low' : 'sev-high'}`}>
                {analysis.attackerStopped ? ui.attackerStopped : ui.attackerThrough}
              </span>
              <span className={`sev ${analysis.legitImpact ? 'sev-high' : 'sev-low'}`}>
                {analysis.legitImpact ? ui.legitHarmed : ui.legitSafe}
              </span>
            </div>

            <h3 className="mt-3">{ui.postureTitle}</h3>
            <ul className="mt-1 space-y-1 text-sm">
              <li>
                {ui.postureBrute}: <strong>{posture.brute ? ui.postureYes : ui.postureNo}</strong>
              </li>
              <li>
                {ui.postureSpray}: <strong>{posture.spray ? ui.postureYes : ui.postureNo}</strong>
              </li>
              <li>
                {ui.postureUsable}: <strong>{posture.usable ? ui.postureYes : ui.postureNo}</strong>
              </li>
            </ul>

            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', LOCKOUT_DATASET_VERSION)}</p>
          </section>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn"
          onClick={() => {
            setThreshold(5);
            setDurationMin(30);
            setResetMin(15);
            setSmart(false);
            setAttack('brute-single');
            setRan(false);
          }}
        >
          {ui.reset}
        </button>
      </div>

      <nav className="mt-4 flex flex-wrap gap-4" aria-label={ui.relatedGuide}>
        <a href="/guida/online-attacks/">{ui.relatedGuide}</a>
        <a href="/simula/sso-failed-logins/">{ui.relatedSimulation}</a>
        <a href="/verifica/">{ui.assessmentLink}</a>
      </nav>
      <h3>{ui.referencesTitle}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {lockoutReferences.map((ref) => (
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
