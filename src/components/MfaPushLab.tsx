import { useMemo, useState } from 'react';
import {
  MFA_DATASETS,
  MFA_DATASET_VERSION,
  analyzeMfa,
  mfaTimestamp,
  mfaVariantIds,
  type MfaVariantId
} from '../labs/mfaPush';
import {
  correctAction,
  mfaActions,
  mfaFeedback,
  mfaLabUi,
  mfaReferences,
  type MfaAction
} from '../labs/mfaPushCatalog';
import type { Language } from '../store';

export const MFA_LAB_TITLE = { it: mfaLabUi.it.title, en: mfaLabUi.en.title };

/** Short HH:MM for the phone status bar / notification timestamp. */
const clock = (t: number) => mfaTimestamp(t).slice(11, 16);

/**
 * MFA approval requests lab: a phone-style mockup shows synthetic push requests. The learner
 * taps a request to read its context, decides the safest action, then compares with the
 * deterministic engine and reads a six-part feedback. Everything is local and inert.
 */
export function MfaPushLab({ language }: { language: Language }) {
  const ui = mfaLabUi[language];
  const p = ui.phone;
  const [variant, setVariant] = useState<MfaVariantId>('expected');
  const [selected, setSelected] = useState<number | null>(null);
  const [decision, setDecision] = useState<MfaAction | null>(null);
  const [revealed, setRevealed] = useState(false);
  const requests = MFA_DATASETS[variant];
  const analysis = useMemo(() => analyzeMfa(requests), [requests]);
  const parts = useMemo(() => mfaFeedback(language, analysis), [language, analysis]);
  const correct = correctAction(analysis.pattern);

  function reset(next?: MfaVariantId) {
    if (next) setVariant(next);
    setSelected(null);
    setDecision(null);
    setRevealed(false);
  }

  const m = ui.metrics;
  const metrics: [string, string][] = [
    [m.count, String(analysis.count)],
    [m.locations, String(analysis.locations)],
    [m.window, String(analysis.windowSeconds)],
    [m.maxPerMinute, String(analysis.maxPerMinute)],
    [m.initiated, analysis.anyUserInitiated ? m.yes : m.no]
  ];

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
          {mfaVariantIds.map((id) => (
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

      {/* Phone mockup — always-dark screen surface, reads as a smartphone lock screen in both themes. */}
      <div className="mt-4 flex justify-center">
        <div
          role="group"
          aria-label={p.lockTitle}
          className="w-full max-w-xs rounded-[2rem] border-4 border-stroke-strong bg-code-bg p-3 text-code-ink shadow-lg"
        >
          {/* Status bar. */}
          <div className="flex items-center justify-between px-1 pb-2 text-xs text-code-muted">
            <span className="font-mono">{clock(requests[0]?.t ?? 0)}</span>
            <span className="rounded-pill bg-accent-soft px-2 py-0.5 font-semibold text-accent">{p.statusTag}</span>
          </div>
          <h3 className="px-1 text-sm font-semibold text-code-ink">{p.lockTitle}</h3>
          {requests.length > 1 && <p className="px-1 text-xs text-code-muted">{p.stackNote(requests.length)}</p>}
          {selected === null && <p className="mt-2 px-1 text-xs text-code-muted">{p.tapHint}</p>}

          <ul className="mt-2 space-y-2">
            {requests.map((r, index) => {
              const open = selected === index;
              return (
                <li key={index}>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`${clock(r.t)} — ${p.pushBody.replace('{app}', r.app)}`}
                    className={`w-full rounded-card border px-3 py-2 text-left transition-colors ${
                      open ? 'border-accent bg-accent-soft/20' : 'border-code-muted/30 hover:border-code-muted/60'
                    }`}
                    onClick={() => setSelected(open ? null : index)}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-code-ink">{p.pushApp}</span>
                      <span className="font-mono text-xs text-code-muted">{clock(r.t)}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-code-ink">{p.pushBody.replace('{app}', r.app)}</span>
                    {open && (
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-code-muted/30 pt-2 text-xs">
                        <dt className="text-code-muted">{p.fields.app}</dt>
                        <dd>{r.app}</dd>
                        <dt className="text-code-muted">{p.fields.location}</dt>
                        <dd>{r.location || p.unknown}</dd>
                        <dt className="text-code-muted">{p.fields.device}</dt>
                        <dd>{r.device || p.unknown}</dd>
                        <dt className="text-code-muted">{p.fields.ip}</dt>
                        <dd className="font-mono">{r.ip}</dd>
                        <dt className="text-code-muted">{p.fields.time}</dt>
                        <dd className="font-mono">{mfaTimestamp(r.t).replace('T', ' ').replace('Z', ' UTC')}</dd>
                        <dt className="text-code-muted">{p.fields.initiated}</dt>
                        <dd>{r.userInitiated ? p.initiatedYes : p.initiatedNo}</dd>
                      </dl>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Inert on-phone buttons, decorative: the real decision is made below. */}
          <div className="mt-3 flex gap-2" aria-hidden="true">
            <span className="flex-1 rounded-pill border border-code-muted/30 py-1 text-center text-xs text-code-muted">
              {p.deny}
            </span>
            <span className="flex-1 rounded-pill bg-accent-soft py-1 text-center text-xs font-semibold text-accent">
              {p.approve}
            </span>
          </div>
          <p className="mt-2 px-1 text-[0.7rem] text-code-muted">{p.inertNote}</p>
        </div>
      </div>

      <fieldset disabled={revealed} className="mt-4">
        <legend>{ui.decideLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {mfaActions.map((action) => (
            <button
              key={action}
              type="button"
              className="ds-btn"
              aria-pressed={decision === action}
              onClick={() => setDecision(action)}
            >
              {ui.actions[action]}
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
          <section className="mt-4" aria-label={ui.computedTitle}>
            <p role="status" className="font-semibold">
              {ui.verdict(decision, correct)}
            </p>
            <h3>{ui.computedTitle}</h3>
            <p className="text-sm text-ink-muted">{ui.computedNote}</p>
            <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {metrics.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 border-b border-stroke py-1">
                  <dt className="text-ink-secondary">{label}</dt>
                  <dd className="font-mono">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3">
              <strong>{ui.classification}:</strong> {ui.patternNames[analysis.pattern]} (
              {ui.confidence[analysis.confidence]})
            </p>
            <h3>{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-ink-muted">{ui.provenance.replace('{version}', MFA_DATASET_VERSION)}</p>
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
        {mfaReferences.map((ref) => (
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
