import { useState } from 'react';
import { ArrowDownRight, ChevronRight } from 'lucide-react';
import type { Language } from '../store';

import { causalTraceUi, type TraceStep } from '../labs/causalTraceCatalog';

/** A state-linked explorable process. Inspecting a node never executes a lab action or reveals a verdict. */
export function CausalTrace({
  language,
  steps,
  active
}: {
  language: Language;
  steps: readonly TraceStep[];
  active: number;
}) {
  const ui = causalTraceUi[language];
  const [inspected, setInspected] = useState<number | null>(null);
  const selected = inspected ?? active;
  const title = ui.title;
  return (
    <section className="mt-4 rounded-card border border-stroke bg-surface-subtle p-3 sm:p-4" aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="mt-0!">{title}</h3>
        <p className="text-sm text-ink-secondary" aria-live="polite">
          {ui.current}: {active + 1} / {steps.length} — {steps[active]?.title}
        </p>
      </div>
      <ol
        className={`mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 ${steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}
      >
        {steps.map((step, index) => (
          <li key={step.title} aria-current={index === active ? 'step' : undefined}>
            <button
              type="button"
              className="ds-btn w-full justify-start text-left"
              aria-pressed={selected === index}
              onClick={() => setInspected(index)}
            >
              <span className="font-mono text-xs">{String(index + 1).padStart(2, '0')}</span>
              <span className="min-w-0 flex-1 break-words">{step.title}</span>
              {index === active ? (
                <ArrowDownRight className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ol>
      <div
        aria-live="polite"
        className="mt-3 rounded-card border border-stroke bg-surface p-3 text-sm text-ink-secondary"
      >
        <p key={selected} className="cl-evidence-active">
          {steps[selected]?.detail}
        </p>
      </div>
    </section>
  );
}
