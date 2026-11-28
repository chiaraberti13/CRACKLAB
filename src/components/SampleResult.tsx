import { useEffect, useState } from 'react';
import { StrengthMeter } from './StrengthMeter';
import { localeFor, useCatalog } from '../i18n';
import type { StrengthResult } from '../strength/strength';
import { estimateStrength } from '../strength/workerClient';
import type { Language } from '../store';
import type { Scenario } from '../model/types';

export function SampleResult({
  sample,
  language,
  scenario
}: {
  sample: string;
  language: Language;
  scenario: Scenario;
}) {
  const t = useCatalog(language);
  const [result, setResult] = useState<StrengthResult | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      void estimateStrength(sample).then(
        (value) => {
          if (current) setResult(value);
        },
        () => {
          if (current) setError(true);
        }
      );
    }, 180);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [sample, attempt]);
  return (
    <div className="mt-6 space-y-6">
      {error && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="status">{t.estimateUnavailable}</p>
          <button
            type="button"
            className="min-h-11 rounded-lg border border-stroke px-3 hover:border-stroke-strong"
            onClick={() => {
              setError(false);
              setAttempt((previous) => previous + 1);
            }}
          >
            {t.retryEstimate}
          </button>
        </div>
      )}
      {result && (
        <>
          <div className="flex flex-wrap gap-6 rounded-xl border border-stroke bg-surface px-4 py-3">
            <div>
              <div className="text-xs uppercase tracking-wide text-ink-muted">{t.guessesLabel}</div>
              <div className="font-mono text-lg text-ink-primary">
                {new Intl.NumberFormat(localeFor(language), {
                  notation: 'scientific',
                  maximumFractionDigits: 1
                }).format(result.guesses)}
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-ink-muted">{t.scoreLabel}</div>
              <div className="font-mono text-lg text-ink-primary">{result.score}/4</div>
            </div>
          </div>

          <StrengthMeter guesses={result.guesses} scenario={scenario} language={language} />
        </>
      )}
    </div>
  );
}
