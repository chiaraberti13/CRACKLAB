import { useMemo, useState } from 'react';
import {
  CASE_REPLAY_DATASET_VERSION,
  buildCaseReport,
  caseEvidence,
  classifyMistake,
  finalJustified,
  replay,
  replayDecisions,
  type ReplayDecision,
  type ReportFormat
} from '../labs/caseReplay';
import { caseReplayUi } from '../labs/caseReplayCatalog';
import type { Language } from '../store';

export const CASE_REPLAY_TITLE = { it: caseReplayUi.it.title, en: caseReplayUi.en.title };

/**
 * Case notebook / decision-replay lab (EV-08/09). The learner collects a synthetic incident's
 * evidence in a notebook, replays the case step by step to see the decision justified by the
 * evidence available at each moment, decides and compares with the engine, reads an extended
 * explanation of any gap, and builds a redactable Markdown/JSON report. Nothing is persisted and
 * no request leaves the page.
 */
export function CaseReplayLab({ language }: { language: Language }) {
  const ui = caseReplayUi[language];
  const [included, setIncluded] = useState<Set<string>>(new Set());
  const [step, setStep] = useState(1);
  const [decision, setDecision] = useState<ReplayDecision | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [rationale, setRationale] = useState('');
  const [format, setFormat] = useState<ReportFormat>('markdown');
  const [redact, setRedact] = useState(false);

  const steps = useMemo(() => replay(caseEvidence), []);
  const justified = useMemo(() => finalJustified(caseEvidence), []);
  const current = steps[step - 1]!;
  const currentEvidence = caseEvidence[step - 1]!;
  const mistake = decision ? classifyMistake(decision, justified.decision) : 'match';
  const parts = useMemo(() => ui.feedback(justified, mistake), [ui, justified, mistake]);

  const report = useMemo(
    () =>
      buildCaseReport({
        includedIds: [...included],
        decision,
        justified,
        rationale,
        format,
        redact,
        evidence: ui.evidence,
        strings: ui.reportStrings
      }),
    [included, decision, justified, rationale, format, redact, ui]
  );

  function toggleEvidence(id: string) {
    setIncluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function reset() {
    setIncluded(new Set());
    setStep(1);
    setDecision(null);
    setRevealed(false);
    setRationale('');
    setRedact(false);
    setFormat('markdown');
  }

  const leanTone = (lean: 'benign' | 'suspicious' | 'neutral') =>
    lean === 'benign' ? 'sev-low' : lean === 'suspicious' ? 'sev-high' : 'sev-info';
  const explain = ui.explain.text(mistake, justified);

  return (
    <article className="panel">
      <div role="note" className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense">
        {ui.banner}
      </div>
      <h2 className="mt-4">{ui.title}</h2>
      <p>{ui.briefing}</p>

      {/* Evidence notebook. */}
      <section className="mt-4" aria-label={ui.notebook.title}>
        <h3>{ui.notebook.title}</h3>
        <p className="text-sm text-ink-muted">{ui.notebook.hint}</p>
        <ul className="mt-2 space-y-2">
          {caseEvidence.map((e) => {
            const loc = ui.evidence[e.id]!;
            const inNotebook = included.has(e.id);
            const link = ui.guideLinks[e.guideKey];
            return (
              <li key={e.id} className="rounded-card border border-stroke p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">
                    {loc.label} <span className="font-mono text-xs text-ink-muted">({e.id})</span>
                  </span>
                  <span className={`sev ${leanTone(e.lean)} text-xs`}>{ui.leanNames[e.lean]}</span>
                </div>
                <p className="mt-1 text-sm">
                  <span className="text-ink-secondary">{ui.notebook.observationLabel}:</span> {loc.observation}
                </p>
                <p className="mt-1 text-sm">
                  <span className="text-ink-secondary">{ui.notebook.interpretationLabel}:</span> {loc.interpretation}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    aria-pressed={inNotebook}
                    onClick={() => toggleEvidence(e.id)}
                  >
                    {inNotebook ? ui.notebook.remove : ui.notebook.include}
                  </button>
                  <a href={link.href} className="text-sm">
                    {ui.notebook.learnMore}: {link.label}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-ink-muted">
          {ui.notebook.included}: {included.size === 0 ? ui.notebook.empty : [...included].join(', ')}
        </p>
      </section>

      {/* Decision replay. */}
      <section className="mt-4" aria-label={ui.replay.title}>
        <h3>{ui.replay.title}</h3>
        <p className="text-sm text-ink-muted">{ui.replay.intro}</p>
        <div className="mt-2 rounded-card border border-stroke p-3">
          <p className="font-mono text-xs text-ink-muted">{ui.replay.step(step, steps.length)}</p>
          <p className="mt-1 font-semibold">
            {ui.evidence[currentEvidence.id]!.label}{' '}
            <span className="font-mono text-xs text-ink-muted">({currentEvidence.id})</span>
          </p>
          <p className="mt-1 text-sm">{ui.evidence[currentEvidence.id]!.observation}</p>
          <p className="mt-2 text-sm" aria-live="polite">
            <strong>{ui.replay.bestAlternative}:</strong> {ui.decisionNames[current.decision]} (
            {ui.confidenceNames[current.confidence]})
          </p>
          <p className="mt-1 text-sm">
            <a href={ui.guideLinks[currentEvidence.guideKey].href}>
              {ui.notebook.learnMore}: {ui.guideLinks[currentEvidence.guideKey].label}
            </a>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={step <= 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              {ui.replay.prev}
            </button>
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={step >= steps.length}
              onClick={() => setStep((s) => Math.min(steps.length, s + 1))}
            >
              {ui.replay.next}
            </button>
          </div>
          <p className="mt-2 text-sm text-ink-muted">{ui.replay.note}</p>
        </div>
      </section>

      {/* Decide and compare. */}
      <fieldset disabled={revealed} className="mt-4">
        <legend>{ui.decide.legend}</legend>
        <div className="flex flex-wrap gap-2">
          {replayDecisions.map((d) => (
            <button
              key={d}
              type="button"
              className="ds-btn"
              aria-pressed={decision === d}
              title={ui.decisionBrief[d]}
              onClick={() => setDecision(d)}
            >
              {ui.decisionNames[d]}
            </button>
          ))}
        </div>
        {decision && <p className="mt-2 text-sm text-ink-muted">{ui.decisionBrief[decision]}</p>}
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn ds-btn-primary"
          disabled={decision === null || revealed}
          onClick={() => setRevealed(true)}
        >
          {ui.decide.compare}
        </button>
        <button type="button" className="ds-btn" onClick={reset}>
          {ui.decide.reset}
        </button>
      </div>

      <div aria-live="polite">
        {revealed && decision && (
          <section className="mt-4" aria-label={ui.explain.title}>
            <div
              className={`cl-verdict font-semibold ${decision === justified.decision ? 'text-defense' : 'text-attack'}`}
            >
              <span aria-hidden="true" className="cl-verdict-mark">
                {decision === justified.decision ? '✓' : '✗'}
              </span>
              <p role="status" className="m-0">
                {ui.decide.verdict(decision, justified.decision)}
              </p>
            </div>
            <h3>{ui.explain.title}</h3>
            <p className={`sev ${mistake === 'match' ? 'sev-low' : 'sev-high'} font-semibold`}>
              {ui.explain.mistakeNames[mistake]}
            </p>
            <p className="mt-1">{explain.body}</p>
            <p className="mt-1 text-sm">
              <a href={ui.guideLinks[explain.link].href}>
                {ui.notebook.learnMore}: {ui.guideLinks[explain.link].label}
              </a>
            </p>

            <h3 className="mt-4">{ui.feedbackTitle}</h3>
            <ol className="mt-2 space-y-3 pl-5">
              {ui.parts.map((title, index) => (
                <li key={title}>
                  <strong>{title}.</strong> {parts[index]}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {/* Report builder. */}
      <section className="mt-4" aria-label={ui.report.title}>
        <h3>{ui.report.title}</h3>
        <label className="mt-1 block text-sm" htmlFor="case-rationale">
          {ui.report.rationalePlaceholder}
        </label>
        <input
          id="case-rationale"
          type="text"
          value={rationale}
          onChange={(e) => setRationale(e.target.value)}
          className="ds-input mt-1 w-full"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <fieldset>
            <legend className="sr-only">{ui.report.formatLabel}</legend>
            {(['markdown', 'json'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className="ds-btn ds-btn--sm"
                aria-pressed={format === f}
                onClick={() => setFormat(f)}
              >
                {f === 'markdown' ? ui.report.markdown : ui.report.json}
              </button>
            ))}
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input
              className="ds-check"
              type="checkbox"
              checked={redact}
              onChange={(e) => setRedact(e.target.checked)}
            />
            {ui.report.redactLabel}
          </label>
        </div>
        <h4 className="mt-3 text-sm font-semibold">{ui.report.previewLabel}</h4>
        <pre
          className="mt-1 overflow-x-auto rounded-card border border-stroke bg-code-bg p-3 font-mono text-xs text-code-ink"
          tabIndex={0}
        >
          {report}
        </pre>
        <a
          className="ds-btn ds-btn--sm mt-2 inline-flex"
          href={`data:${format === 'json' ? 'application/json' : 'text/markdown'};charset=utf-8,${encodeURIComponent(report)}`}
          download={ui.report.fileName(format)}
        >
          {ui.report.download}
        </a>
        <p className="mt-2 text-sm text-ink-muted">{ui.provenance.replace('{version}', CASE_REPLAY_DATASET_VERSION)}</p>
      </section>

      <nav className="mt-4 flex flex-wrap gap-4" aria-label={ui.relatedGuide}>
        <a href="/guida/iam-detection/">{ui.relatedGuide}</a>
        <a href="/simula/identity-triage/">{ui.relatedSimulation}</a>
        <a href="/verifica/">{ui.assessmentLink}</a>
      </nav>
    </article>
  );
}
