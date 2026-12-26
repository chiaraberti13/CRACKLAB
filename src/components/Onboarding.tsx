import { useEffect, useRef, useState } from 'react';

/**
 * First-visit welcome intro, mirroring the sibling apps: a 3-step modal built on
 * the native <dialog>, dismissed to localStorage so it shows once. Content is
 * inlined bilingually so no i18n catalog changes are needed.
 */
type Lang = 'it' | 'en';

const STEPS: Record<Lang, [string, string][]> = {
  it: [
    [
      'Benvenuto in CrackLab',
      'Capisci come funzionano password, hashing, autenticazione e controlli d’accesso, con esperimenti riproducibili su dati sintetici.'
    ],
    [
      'Studia e sperimenta',
      'Leggi il Manuale, usa i laboratori nella Pratica e verifica con gli esercizi. Confronta configurazioni sicure e insicure e osservane gli effetti.'
    ],
    [
      'Privacy e sicurezza',
      'Elaborazione locale nel browser: nessuna password reale, nessun attacco a sistemi esterni e i dati non lasciano il dispositivo.'
    ]
  ],
  en: [
    [
      'Welcome to CrackLab',
      'Understand how passwords, hashing, authentication and access controls work, with reproducible experiments on synthetic data.'
    ],
    [
      'Study and experiment',
      'Read the Manual, use the labs in Practice and check yourself with the exercises. Compare secure and insecure setups and watch the effects.'
    ],
    [
      'Privacy and safety',
      'Everything runs locally in the browser: no real passwords, no attacks on external systems, and no data leaves your device.'
    ]
  ]
};
const LABELS: Record<
  Lang,
  { skip: string; back: string; next: string; done: string; step: (n: number, t: number) => string }
> = {
  it: { skip: 'Salta', back: 'Indietro', next: 'Avanti', done: 'Inizia', step: (n, t) => `${n} / ${t}` },
  en: { skip: 'Skip', back: 'Back', next: 'Next', done: 'Start', step: (n, t) => `${n} / ${t}` }
};

export default function Onboarding({ language, onDone }: { language: Lang; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const steps = STEPS[language];
  const l = LABELS[language];
  const total = steps.length;
  useEffect(() => {
    const d = ref.current;
    if (!d || typeof d.showModal !== 'function') return; // jsdom has no showModal
    if (!d.open) d.showModal();
    return () => {
      try {
        if (d.open) d.close();
      } catch {
        /* already closed */
      }
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="onb"
      aria-labelledby="onb-title"
      onCancel={(e) => {
        e.preventDefault();
        onDone();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onDone();
      }}
    >
      <div className="onb-card">
        <p className="onb-step">{l.step(step + 1, total)}</p>
        <h2 id="onb-title">{steps[step][0]}</h2>
        <p className="onb-body">{steps[step][1]}</p>
        <div className="onb-actions">
          <button type="button" className="ds-btn" onClick={onDone}>
            {l.skip}
          </button>
          <span className="onb-spacer" />
          {step > 0 && (
            <button type="button" className="ds-btn" onClick={() => setStep((s) => s - 1)}>
              {l.back}
            </button>
          )}
          {step < total - 1 ? (
            <button type="button" className="ds-btn ds-btn-primary" onClick={() => setStep((s) => s + 1)}>
              {l.next}
            </button>
          ) : (
            <button type="button" className="ds-btn ds-btn-primary" onClick={onDone}>
              {l.done}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
