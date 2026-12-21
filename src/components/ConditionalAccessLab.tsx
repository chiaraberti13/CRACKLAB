import { useMemo, useState } from 'react';
import {
  CA_DATASET_VERSION,
  CA_SERVICE,
  CA_USER,
  analyzeCA,
  caPolicyIds,
  isZeroTrust,
  type CaPolicyId,
  type DeviceState,
  type LocationTrust,
  type RiskLevel,
  type SignInContext
} from '../labs/conditionalAccess';
import { caFeedback, caLabUi, caReferences } from '../labs/conditionalAccessCatalog';
import type { Language } from '../store';
import { CausalTrace } from './CausalTrace';
import { conditionalTrace } from '../labs/causalTraceCatalog';

export const CA_LAB_TITLE = { it: caLabUi.it.title, en: caLabUi.en.title };

/** A button group that picks one value of a sign-in signal. Hoisted so it is not recreated per render. */
function SignalGroup<T extends string>({
  legend,
  values,
  current,
  onPick
}: {
  legend: string;
  values: Record<T, string>;
  current: T;
  onPick: (value: T) => void;
}) {
  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(values) as T[]).map((value) => (
          <button
            key={value}
            type="button"
            className="ds-btn ds-btn--sm"
            aria-pressed={current === value}
            onClick={() => onPick(value)}
          >
            {values[value]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Conditional-access (zero-trust) lab: a faithful mock-up of a policy console plus a "What If"
 * sign-in evaluator. The learner enables named policies and sets the signals of one sign-in; the
 * deterministic engine combines the policies (all selected controls required, a block wins) and
 * reports the outcome, the decisive policy and the zero-trust posture. No sign-in is performed,
 * nothing contacts a real service, data is synthetic and every surface is labelled a simulation.
 */
export function ConditionalAccessLab({ language }: { language: Language }) {
  const ui = caLabUi[language];
  const [enabled, setEnabled] = useState<CaPolicyId[]>([]);
  const [risk, setRisk] = useState<RiskLevel>('none');
  const [device, setDevice] = useState<DeviceState>('compliant');
  const [location, setLocation] = useState<LocationTrust>('trusted');
  const [evaluated, setEvaluated] = useState(false);

  const ctx = useMemo<SignInContext>(() => ({ risk, device, location }), [risk, device, location]);
  const analysis = useMemo(() => analyzeCA(enabled, ctx), [enabled, ctx]);
  const parts = useMemo(() => caFeedback(language, analysis, ctx), [language, analysis, ctx]);
  const zeroTrust = isZeroTrust(enabled);

  function togglePolicy(id: CaPolicyId) {
    setEnabled((current) => (current.includes(id) ? current.filter((p) => p !== id) : [...current, id]));
    setEvaluated(false);
  }

  const outcomeTone =
    analysis.outcome === 'block' ? 'sev-low' : analysis.outcome === 'require-mfa' ? 'sev-medium' : 'sev-high';

  /** Pick a signal value and invalidate any shown result. */
  const pick =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setEvaluated(false);
    };

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      <CausalTrace
        key={String(evaluated)}
        language={language}
        active={evaluated ? 2 : 0}
        steps={conditionalTrace(language, evaluated)}
      />

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Policy editor: a faithful conditional-access policy list. */}
        <section aria-label={ui.policiesTitle} className="rounded-card border border-stroke p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="mt-0!">{ui.policiesTitle}</h3>
            <span className="rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">{ui.tag}</span>
          </div>
          <p className="text-xs text-ink-muted">{CA_SERVICE}</p>
          <fieldset className="mt-3">
            <legend className="text-sm font-semibold">{ui.policiesLegend}</legend>
            <ul className="mt-2 space-y-2">
              {caPolicyIds.map((id) => {
                const on = enabled.includes(id);
                return (
                  <li key={id}>
                    <button
                      type="button"
                      className="ds-btn w-full text-left font-semibold aria-[pressed=true]:border-accent"
                      aria-pressed={on}
                      onClick={() => togglePolicy(id)}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span>{ui.policies[id].name}</span>
                        <span aria-hidden="true" className="text-xs">
                          {on ? 'ON' : 'OFF'}
                        </span>
                      </span>
                    </button>
                    <p className="mt-1 text-xs text-ink-muted">
                      {ui.policies[id].grant} — {ui.policies[id].brief}
                    </p>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          {enabled.length === 0 && <p className="mt-2 text-sm text-ink-secondary">{ui.enabledNone}</p>}
        </section>

        {/* What If evaluator: the signals of one sign-in. */}
        <section aria-label={ui.whatIfTitle} className="rounded-card border border-stroke p-4">
          <h3 className="mt-0!">{ui.whatIfTitle}</h3>
          <p className="text-sm text-ink-secondary">{ui.whatIfBrief}</p>
          <p className="mt-2 font-mono text-xs text-ink-muted">{CA_USER}</p>
          <SignalGroup
            legend={ui.signals.risk.legend}
            values={ui.signals.risk.values}
            current={risk}
            onPick={pick(setRisk)}
          />
          <SignalGroup
            legend={ui.signals.device.legend}
            values={ui.signals.device.values}
            current={device}
            onPick={pick(setDevice)}
          />
          <SignalGroup
            legend={ui.signals.location.legend}
            values={ui.signals.location.values}
            current={location}
            onPick={pick(setLocation)}
          />
          <button type="button" className="ds-btn ds-btn-primary mt-4" onClick={() => setEvaluated(true)}>
            {ui.run}
          </button>
        </section>
      </div>

      {evaluated && (
        <div aria-live="polite">
          <section className="cl-evidence-active mt-4" aria-label={ui.resultTitle}>
            <p role="status" className={`sev ${outcomeTone} font-semibold cl-reveal`}>
              {ui.outcomes[analysis.outcome]} — {ui.reasonNames[analysis.reason]}
            </p>

            {/* Per-policy verdicts, like the What If report. */}
            {analysis.verdicts.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {analysis.verdicts.map((v) => (
                  <li key={v.id} className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{ui.policies[v.id].name}:</span>
                    <span>{ui.verdictControl[v.control]}</span>
                    <span className={`sev ${v.applied ? 'sev-high' : 'sev-low'}`}>
                      {v.applied ? ui.verdictApplied : ui.verdictNotApplied}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-3 text-sm">
              <strong>{ui.postureLabel}:</strong> {zeroTrust ? ui.postureZeroTrust : ui.postureWeak}
            </p>

            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', CA_DATASET_VERSION)}</p>
          </section>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn"
          onClick={() => {
            setEnabled([]);
            setRisk('none');
            setDevice('compliant');
            setLocation('trusted');
            setEvaluated(false);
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
        {caReferences.map((ref) => (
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
