import { useMemo, useState } from 'react';
import {
  PORTAL_DATASET_VERSION,
  PORTAL_SERVICE,
  PORTAL_USER,
  actorIds,
  analyzePortal,
  factorIds,
  isSecurePosture,
  recoveryIds,
  type ActorId,
  type FactorId,
  type RecoveryId
} from '../labs/accessPortal';
import { portalFeedback, portalLabUi, portalReferences } from '../labs/accessPortalCatalog';
import type { Language } from '../store';
import { CausalTrace } from './CausalTrace';
import { portalTrace } from '../labs/causalTraceCatalog';

export const PORTAL_LAB_TITLE = { it: portalLabUi.it.title, en: portalLabUi.en.title };

type Step = 'signin' | 'challenge' | 'result';

/**
 * Access-portal lab: a browser-style mockup plays a faithful sign-in → factor-challenge → outcome
 * flow for a synthetic service. The learner configures the account's second factor and recovery
 * path, chooses who is attempting the sign-in, and reads from the deterministic engine why a factor
 * resists phishing or not. No password is submitted, nothing contacts a real service, data is
 * synthetic and every surface is labelled a simulation.
 */
export function AccessPortalLab({ language }: { language: Language }) {
  const ui = portalLabUi[language];
  const p = ui.portal;
  const [secondFactor, setSecondFactor] = useState<FactorId>('password');
  const [recovery, setRecovery] = useState<RecoveryId>('none');
  const [actor, setActor] = useState<ActorId>('legit');
  const [step, setStep] = useState<Step>('signin');
  const [loggedOut, setLoggedOut] = useState(false);

  const config = useMemo(() => ({ secondFactor, recovery }), [secondFactor, recovery]);
  const analysis = useMemo(() => analyzePortal(config, actor), [config, actor]);
  const parts = useMemo(() => portalFeedback(language, analysis, config), [language, analysis, config]);
  const secure = isSecurePosture(config);

  /** Any configuration change invalidates the in-progress flow. */
  function resetFlow() {
    setStep('signin');
    setLoggedOut(false);
  }

  const outcomeTone =
    analysis.outcome === 'granted' ? 'sev-high' : analysis.outcome === 'blocked' ? 'sev-low' : 'sev-medium';

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      {/* Account + attacker configuration. Every control resets the flow and changes the outcome. */}
      <fieldset className="mt-4">
        <legend>{ui.config.factorLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {factorIds.map((id) => (
            <button
              key={id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={secondFactor === id}
              title={ui.config.factors[id].brief}
              onClick={() => {
                setSecondFactor(id);
                resetFlow();
              }}
            >
              {ui.config.factors[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{ui.config.factors[secondFactor].brief}</p>
      </fieldset>

      <fieldset className="mt-3">
        <legend>{ui.config.recoveryLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {recoveryIds.map((id) => (
            <button
              key={id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={recovery === id}
              title={ui.config.recoveries[id].brief}
              onClick={() => {
                setRecovery(id);
                resetFlow();
              }}
            >
              {ui.config.recoveries[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{ui.config.recoveries[recovery].brief}</p>
      </fieldset>

      <fieldset className="mt-3">
        <legend>{ui.config.actorLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {actorIds.map((id) => (
            <button
              key={id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={actor === id}
              title={ui.config.actors[id].brief}
              onClick={() => {
                setActor(id);
                resetFlow();
              }}
            >
              {ui.config.actors[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{ui.config.actors[actor].brief}</p>
      </fieldset>

      <CausalTrace
        key={step + loggedOut}
        language={language}
        active={step === 'signin' ? 0 : step === 'challenge' ? 1 : 2}
        steps={portalTrace(language, step, loggedOut)}
      />

      {/* Browser mockup of the portal. */}
      <div className="mt-4 overflow-hidden rounded-card border border-stroke-strong bg-code-bg text-code-ink shadow-lg">
        <div className="flex flex-wrap items-center gap-2 border-b border-code-muted/30 px-3 py-2">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
          </span>
          <span
            title={'https://' + PORTAL_SERVICE}
            className="flex-1 truncate rounded-pill border border-code-muted/30 px-3 py-0.5 font-mono text-xs text-code-muted"
          >
            {'https://' + PORTAL_SERVICE}
          </span>
          <span className="rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">{p.tag}</span>
        </div>

        <div className="p-4">
          {step === 'signin' && (
            <div className="cl-evidence-active mx-auto max-w-sm">
              <h3 className="text-sm font-semibold text-code-ink">{p.signInTitle}</h3>
              <label className="mt-3 block text-xs text-code-muted" htmlFor="portal-email">
                {p.emailLabel}
              </label>
              <input
                id="portal-email"
                type="email"
                readOnly
                value={PORTAL_USER}
                className="mt-1 w-full rounded-md border border-code-muted/40 bg-code-bg px-3 py-2 font-mono text-xs text-code-ink"
              />
              <label className="mt-3 block text-xs text-code-muted" htmlFor="portal-password">
                {p.passwordLabel}
              </label>
              <input
                id="portal-password"
                type="password"
                readOnly
                value="••••••••••••"
                aria-describedby="portal-password-note"
                className="mt-1 w-full rounded-md border border-code-muted/40 bg-code-bg px-3 py-2 font-mono text-xs text-code-ink"
              />
              <p id="portal-password-note" className="mt-1 text-[11px] text-code-muted">
                {p.passwordInert}
              </p>
              <button type="button" className="ds-btn ds-btn-primary mt-4 w-full" onClick={() => setStep('challenge')}>
                {p.continueBtn}
              </button>
            </div>
          )}

          {step === 'challenge' && (
            <div className="cl-evidence-active mx-auto max-w-sm">
              <p className="text-xs text-code-muted">{PORTAL_USER}</p>
              <h3 className="mt-1 text-sm font-semibold text-code-ink">{p.challengeTitle[secondFactor]}</h3>
              <p className="mt-2 text-xs text-code-muted">{p.challengeBody[secondFactor]}</p>
              <button
                type="button"
                className="ds-btn ds-btn-primary mt-4 w-full"
                onClick={() => {
                  setStep('result');
                  setLoggedOut(false);
                }}
              >
                {ui.run}
              </button>
            </div>
          )}

          {step === 'result' && (
            <div className="cl-evidence-active mx-auto max-w-sm text-center">
              {analysis.outcome === 'granted' && !loggedOut && (
                <div className="text-left" aria-label={ui.session.title}>
                  <p className={`sev ${outcomeTone} font-semibold`}>{ui.outcomes[analysis.outcome]}</p>
                  <h3 className="mt-2 text-sm font-semibold text-code-ink">{ui.session.title}</h3>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
                    <dt className="text-code-muted">{ui.session.device}</dt>
                    <dd className="text-code-ink">{ui.session.deviceValue}</dd>
                    <dt className="text-code-muted">{ui.session.location}</dt>
                    <dd className="text-code-ink">{ui.session.locationValue}</dd>
                    <dt className="text-code-muted">{ui.session.signedInAt}</dt>
                    <dd className="text-code-ink">{ui.session.signedInAtValue}</dd>
                    <dt className="text-code-muted">{ui.session.expires}</dt>
                    <dd className="text-code-ink">{ui.session.expiresValue}</dd>
                  </dl>
                  <button type="button" className="ds-btn ds-btn--sm mt-3" onClick={() => setLoggedOut(true)}>
                    {ui.session.logout}
                  </button>
                </div>
              )}
              {analysis.outcome === 'granted' && loggedOut && (
                <p className="sev sev-low text-left text-sm">{ui.session.endedNote}</p>
              )}
              {analysis.outcome !== 'granted' && (
                <p className={`sev ${outcomeTone} font-semibold`}>{ui.outcomes[analysis.outcome]}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {step === 'result' && (
        <div aria-live="polite">
          <section className="mt-4" aria-label={ui.resultTitle}>
            <p role="status" className="font-semibold">
              {ui.outcomes[analysis.outcome]} — {ui.reasonNames[analysis.reason]}
            </p>
            <p className="mt-2 text-sm">
              <strong>{ui.postureLabel}:</strong> {secure ? ui.postureSecure : ui.postureWeak}
            </p>
            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', PORTAL_DATASET_VERSION)}</p>
          </section>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="ds-btn" onClick={resetFlow}>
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
        {portalReferences.map((ref) => (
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
