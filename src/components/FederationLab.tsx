import { useMemo, useState } from 'react';
import {
  FED_DATASET_VERSION,
  FED_EXPECTED_AUDIENCE,
  FED_SEEN_JTI,
  FED_TOKENS,
  FED_TRUSTED_ISSUER,
  analyzeFederation,
  correctFedDecision,
  fedClaims,
  fedEncodedToken,
  fedVariantIds,
  type FedDecision,
  type FedVariantId
} from '../labs/federation';
import { fedFeedback, fedLabUi, fedReferences } from '../labs/federationCatalog';
import type { Language } from '../store';
import { CausalTrace } from './CausalTrace';
import { federationTrace } from '../labs/causalTraceCatalog';

export const FED_LAB_TITLE = { it: fedLabUi.it.title, en: fedLabUi.en.title };

const claimOrder = ['iss', 'aud', 'sub', 'iat', 'exp', 'jti', 'alg'] as const;

/** Compact UTC timestamp for the claims panel. */
const stamp = (iso: string) => iso.replace('T', ' ').replace('.000Z', ' UTC');

/**
 * Federated sign-in (SSO) lab: a browser-style mockup shows the identity token a service
 * received from an IdP and its decoded claims. The learner decides whether the service should
 * accept it, then compares with the deterministic engine and reads a six-part feedback.
 * Everything is local, synthetic and inert.
 */
export function FederationLab({ language }: { language: Language }) {
  const ui = fedLabUi[language];
  const b = ui.browser;
  const [variant, setVariant] = useState<FedVariantId>('valid');
  const [decision, setDecision] = useState<FedDecision | null>(null);
  const [revealed, setRevealed] = useState(false);
  const token = FED_TOKENS[variant];
  const analysis = useMemo(() => analyzeFederation(token), [token]);
  const claims = useMemo(() => fedClaims(token), [token]);
  const encoded = useMemo(() => fedEncodedToken(token), [token]);
  const parts = useMemo(() => fedFeedback(language, analysis, claims), [language, analysis, claims]);
  const correct = correctFedDecision(analysis);

  function reset(next?: FedVariantId) {
    if (next) setVariant(next);
    setDecision(null);
    setRevealed(false);
  }

  const claimValue = (k: (typeof claimOrder)[number]) => (k === 'iat' || k === 'exp' ? stamp(claims[k]) : claims[k]);

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      <fieldset>
        <legend>{ui.datasetLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {fedVariantIds.map((id) => (
            <button
              key={id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={variant === id}
              title={ui.variants[id].brief}
              onClick={() => reset(id)}
            >
              {ui.variants[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{ui.variants[variant].brief}</p>
      </fieldset>

      <CausalTrace
        key={variant + String(decision) + revealed}
        language={language}
        active={revealed ? 3 : decision ? 2 : 1}
        steps={federationTrace(language, revealed)}
      />

      {/* Browser mockup — always-dark code surface, window chrome in both themes. */}
      <div className="mt-4 overflow-hidden rounded-card border border-stroke-strong bg-code-bg text-code-ink shadow-lg">
        <div className="flex flex-wrap items-center gap-2 border-b border-code-muted/30 px-3 py-2">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-code-muted/50" />
          </span>
          <span
            title={FED_EXPECTED_AUDIENCE + '/callback'}
            className="flex-1 truncate rounded-pill border border-code-muted/30 px-3 py-0.5 font-mono text-xs text-code-muted"
          >
            {FED_EXPECTED_AUDIENCE}/callback
          </span>
          <span className="rounded-pill bg-code-ink px-2 py-0.5 text-xs font-semibold text-code-bg">{b.tag}</span>
        </div>
        <div className="border-b border-code-muted/30 px-3 py-1 text-xs text-code-muted">
          <span className="font-semibold">{b.addressLabel}:</span> {FED_TRUSTED_ISSUER} → {FED_EXPECTED_AUDIENCE}
        </div>

        <div className="p-3">
          <p className="text-xs text-code-muted">{b.flowNote}</p>
          <h3 className="mt-2 text-sm font-semibold text-code-ink">{b.tokenTitle}</h3>

          {/* Encoded token — three dot-separated parts, as a real JWT inspector shows it. */}
          <h4 className="mt-3 text-xs font-semibold text-code-muted">{b.encodedTitle}</h4>
          <p className="mt-1 break-all font-mono text-[0.7rem] leading-relaxed">
            <span title={b.headerTitle} className="text-code-ink">
              {encoded.header}
            </span>
            <span className="text-code-muted">.</span>
            <span title={b.payloadTitle} className="text-code-ink">
              {encoded.payload}
            </span>
            <span className="text-code-muted">.</span>
            <span title={b.signatureTitle} className="text-code-ink">
              {encoded.signature || '—'}
            </span>
          </p>
          <p className="mt-1 text-[0.7rem] text-code-muted">{b.encodedNote}</p>

          {/* Decoded claims inspector. */}
          <h4 className="mt-3 text-xs font-semibold text-code-muted">{b.claimsTitle}</h4>
          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
            {claimOrder.map((k) => (
              <div key={k} className="contents">
                <dt className="text-code-muted">{b.claimNames[k]}</dt>
                <dd className="break-all text-code-ink">{claimValue(k)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs font-semibold text-code-ink">
            {analysis.checks.find((c) => c.id === 'signature')?.pass ? b.sigValid : b.sigInvalid}
          </p>
        </div>
      </div>

      {/* The service's own configuration — the reference the token is judged against. */}
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <div className="flex justify-between gap-3 border-b border-stroke py-1">
          <dt className="text-ink-secondary">{ui.context.trusted}</dt>
          <dd className="min-w-0 break-all font-mono text-xs">{FED_TRUSTED_ISSUER}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-stroke py-1">
          <dt className="text-ink-secondary">{ui.context.expected}</dt>
          <dd className="min-w-0 break-all font-mono text-xs">{FED_EXPECTED_AUDIENCE}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-stroke py-1 sm:col-span-2">
          <dt className="text-ink-secondary">{ui.context.seen}</dt>
          <dd className="min-w-0 break-all font-mono text-xs">{FED_SEEN_JTI.join(', ')}</dd>
        </div>
      </dl>

      <fieldset disabled={revealed} className="mt-4">
        <legend>{ui.decideLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {(['accept', 'reject'] as const).map((d) => (
            <button
              key={d}
              type="button"
              className="ds-btn"
              aria-pressed={decision === d}
              onClick={() => setDecision(d)}
            >
              {ui.decisions[d]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn ds-btn-primary"
          disabled={decision === null || revealed}
          onClick={() => setRevealed(true)}
        >
          {ui.reveal}
        </button>
        <button type="button" className="ds-btn" onClick={() => reset()}>
          {ui.reset}
        </button>
      </div>

      <div aria-live="polite">
        {revealed && decision && (
          <section className="mt-4" aria-label={ui.classification}>
            <div className={`cl-verdict font-semibold ${decision === correct ? 'text-defense' : 'text-attack'}`}>
              <span aria-hidden="true" className="cl-verdict-mark">
                {decision === correct ? '✓' : '✗'}
              </span>
              <p role="status" className="m-0">
                {ui.verdict(decision, correct)}
              </p>
            </div>
            <h3>{ui.checksTitle}</h3>
            <ul className="mt-2 space-y-1">
              {analysis.checks.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 border-b border-stroke py-1 text-sm">
                  <span>{ui.checkNames[c.id]}</span>
                  <span className="font-mono text-xs font-semibold text-code-ink">
                    {c.pass ? ui.checkPass : ui.checkFail}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3">
              <strong>{ui.classification}:</strong> {ui.decisions[analysis.decision]} —{' '}
              {ui.reasonNames[analysis.reason]}
            </p>
            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', FED_DATASET_VERSION)}</p>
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
        {fedReferences.map((ref) => (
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
