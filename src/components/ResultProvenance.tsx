import type { Language } from '../store';

/** Distinguishes the purpose of the result, independently of the provenance of its input data. */
export function ResultProvenance({ language, mode }: { language: Language; mode: 'estimate' | 'local' }) {
  const it = language === 'it';
  const estimate = mode === 'estimate';
  const title = estimate
    ? it
      ? 'Stima di scenario'
      : 'Scenario estimate'
    : it
      ? 'Misura locale'
      : 'Local measurement';
  const body = estimate
    ? it
      ? 'Risultato derivato da tentativi stimati, velocità e prezzi del dataset. Non è un cronometro, una misura locale o una previsione certa.'
      : 'Result derived from estimated guesses, dataset throughput and prices. It is not a stopwatch, local measurement or certain prediction.'
    : it
      ? 'Durata per una verifica di un esempio sintetico sul tuo dispositivo. Non determina il tempo di compromissione di una password e non modifica il dataset.'
      : 'Duration of one verification of a synthetic example on this device. It does not determine the time to compromise a password or modify the dataset.';
  return (
    <div role="note" className="mt-3 rounded-card border border-stroke bg-surface-subtle p-3">
      <span
        className={`inline-block rounded px-2 py-1 text-xs font-semibold ${estimate ? 'bg-accent-soft text-accent' : 'bg-defense-soft text-defense'}`}
      >
        {title}
      </span>
      <p className="mt-2 text-sm text-ink-secondary">{body}</p>
    </div>
  );
}
