import { useEffect, useMemo, useState } from 'react';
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
  const [entry, setEntry] = useState('');
  const [playing, setPlaying] = useState(false);
  const requests = MFA_DATASETS[variant];
  const analysis = useMemo(() => analyzeMfa(requests), [requests]);
  const parts = useMemo(() => mfaFeedback(language, analysis), [language, analysis]);
  const correct = correctAction(analysis.pattern);

  // The player only selects the next request: it never judges or submits a decision.
  useEffect(() => {
    if (!playing || selected === null) return;
    if (selected === requests.length - 1) {
      const stop = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(stop);
    }
    const timer = window.setTimeout(() => {
      setSelected(selected + 1);
      setEntry('');
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [playing, requests.length, selected]);

  const it = language === 'it';
  function moveRequest(index: number) {
    setPlaying(false);
    setSelected(Math.max(0, Math.min(requests.length - 1, index)));
    setEntry('');
  }
  function togglePlayback() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (selected === null || selected === requests.length - 1) {
      setSelected(0);
      setEntry('');
    }
    setPlaying(true);
  }

  function reset(next?: MfaVariantId) {
    setPlaying(false);
    if (next) setVariant(next);
    setSelected(null);
    setDecision(null);
    setRevealed(false);
    setEntry('');
  }

  function selectRequest(index: number) {
    setPlaying(false);
    setSelected((cur) => (cur === index ? null : index));
    setEntry('');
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

      <section
        className="mt-4 rounded-card border border-stroke p-4"
        aria-label={it ? 'Sequenza delle richieste' : 'Request sequence'}
      >
        <h3 className="mt-0!">{it ? 'Sequenza delle richieste' : 'Request sequence'}</h3>
        <p className="mt-1 text-sm text-ink-secondary">
          {it
            ? 'Riproduci o esamina una notifica alla volta. La decisione resta tua.'
            : 'Play or inspect one notification at a time. The decision remains yours.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="ds-btn"
            disabled={selected === null || selected === 0}
            onClick={() => moveRequest((selected ?? 0) - 1)}
          >
            {it ? 'Precedente' : 'Previous'}
          </button>
          <button type="button" className="ds-btn" onClick={togglePlayback} disabled={requests.length < 2}>
            {playing ? (it ? 'Pausa' : 'Pause') : it ? 'Riproduci' : 'Play'}
          </button>
          <button
            type="button"
            className="ds-btn"
            disabled={selected === requests.length - 1}
            onClick={() => moveRequest((selected ?? -1) + 1)}
          >
            {it ? 'Successiva' : 'Next'}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {requests.map((request, index) => (
            <button
              type="button"
              key={index}
              className="ds-btn ds-btn--sm font-mono"
              aria-pressed={selected === index}
              aria-label={`${it ? 'Richiesta' : 'Request'} ${index + 1} · ${clock(request.t)}`}
              onClick={() => moveRequest(index)}
            >
              {clock(request.t)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-secondary" aria-live="polite">
          {selected === null
            ? it
              ? 'Nessuna richiesta selezionata'
              : 'No request selected'
            : `${it ? 'Richiesta' : 'Request'} ${selected + 1} / ${requests.length}`}
        </p>
      </section>
      <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Phone mockup — always-dark screen surface, reads as a smartphone lock screen in both themes. */}
        <div className="flex min-w-0 justify-center">
          <div
            role="group"
            aria-label={p.lockTitle}
            className="w-full max-w-xs rounded-[2rem] border-4 border-stroke-strong bg-code-bg p-3 text-code-ink shadow-lg"
          >
            {/* Status bar. */}
            <div className="flex items-center justify-between px-1 pb-2 text-xs text-code-muted">
              <span className="font-mono">{clock(requests[0]?.t ?? 0)}</span>
              <span className="rounded-pill bg-code-ink px-2 py-0.5 font-semibold text-code-bg">{p.statusTag}</span>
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
                      className={`w-full rounded-card border px-3 py-2 text-left transition-colors ${
                        open
                          ? 'cl-request-active border-accent bg-accent-soft/20'
                          : 'border-code-muted/30 hover:border-code-muted/60'
                      }`}
                      onClick={() => selectRequest(index)}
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

            {/* Number-matching challenge for the selected request (outside the toggle button so its
              keypad is interactive). Modern authenticator push asks the user to enter the number
              shown on the sign-in screen — present only for a sign-in the user actually started. */}
            {selected !== null &&
              (() => {
                const r = requests[selected]!;
                const matched = entry.length === 2 && Number(entry) === r.matchNumber;
                return (
                  <div className="mt-3 rounded-card border border-code-muted/30 p-3">
                    <h4 className="text-xs font-semibold text-code-ink">{p.matchTitle}</h4>
                    {r.userInitiated ? (
                      <div className="mt-2 rounded border border-code-muted/40 px-2 py-1 text-xs">
                        <span className="block text-code-muted">{p.signInScreenTitle}</span>
                        <span className="block text-code-ink">
                          {p.signInScreenPrompt}{' '}
                          <span className="font-mono text-base font-semibold">{r.matchNumber}</span>
                        </span>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-code-muted">{p.noScreenNote}</p>
                    )}
                    <p className="mt-2 text-xs text-code-muted">{p.matchInstruction}</p>
                    <div className="mt-2" role="group" aria-label={p.keypadLabel}>
                      <div className="grid grid-cols-5 gap-1">
                        {Array.from({ length: 10 }, (_, d) => (
                          <button
                            key={d}
                            type="button"
                            className="ds-btn ds-btn--sm font-mono"
                            onClick={() => {
                              setPlaying(false);
                              setEntry((e) => (e.length >= 2 ? String(d) : e + String(d)));
                            }}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-xs">
                      <span className="text-code-muted">{p.entryLabel}: </span>
                      <span className="font-mono text-code-ink">{entry || '—'}</span>
                      <button type="button" className="ds-btn ds-btn--sm ml-2" onClick={() => setEntry('')}>
                        {p.clearEntry}
                      </button>
                    </p>
                    {entry.length === 2 && (
                      <p role="status" className="mt-1 text-xs font-semibold text-code-ink">
                        {matched ? p.matchYes : p.matchNo}
                      </p>
                    )}
                    <p className="mt-2 text-[0.7rem] text-code-muted">{p.matchNote}</p>
                  </div>
                );
              })()}

            {/* Inert on-phone buttons, decorative: the real decision is made below. */}
            <div className="mt-3 flex gap-2" aria-hidden="true">
              <span className="flex-1 rounded-pill border border-code-muted/30 py-1 text-center text-xs text-code-muted">
                {p.deny}
              </span>
              <span className="flex-1 rounded-pill bg-code-ink py-1 text-center text-xs font-semibold text-code-bg">
                {p.approve}
              </span>
            </div>
            <p className="mt-2 px-1 text-[0.7rem] text-code-muted">{p.inertNote}</p>
          </div>
        </div>

        <div className="min-w-0 rounded-card border border-stroke p-4">
          <fieldset disabled={revealed} className="mt-0!">
            <legend>{ui.decideLegend}</legend>
            <div className="flex flex-wrap gap-2">
              {mfaActions.map((action) => (
                <button
                  key={action}
                  type="button"
                  className="ds-btn"
                  aria-pressed={decision === action}
                  onClick={() => {
                    setPlaying(false);
                    setDecision(action);
                  }}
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
              onClick={() => {
                setPlaying(false);
                setRevealed(true);
              }}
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
                <div className={`cl-verdict font-semibold ${decision === correct ? 'text-defense' : 'text-attack'}`}>
                  <span aria-hidden="true" className="cl-verdict-mark">
                    {decision === correct ? '✓' : '✗'}
                  </span>
                  <p role="status" className="m-0">
                    {ui.verdict(decision, correct)}
                  </p>
                </div>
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
        </div>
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
