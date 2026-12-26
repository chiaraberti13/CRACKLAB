import { useId } from 'react';
type Props = {
  lang: 'it' | 'en';
  count: number;
  index: number;
  onChange: (index: number) => void;
  all: boolean;
  onAllChange: (all: boolean) => void;
  answered?: number;
  labels?: string[];
};
export function EcosystemQuestionNav({ lang, count, index, onChange, all, onAllChange, answered, labels }: Props) {
  const id = useId();
  const it = lang === 'it';
  if (!count) return null;
  return (
    <section className="eco-question-nav" aria-label={it ? 'Percorso di verifica' : 'Assessment journey'}>
      <div className="eco-actions" role="group" aria-label={it ? 'Modalità di visualizzazione' : 'View mode'}>
        <button type="button" className="ds-btn" aria-pressed={!all} onClick={() => onAllChange(false)}>
          {it ? 'Un esercizio' : 'One exercise'}
        </button>
        <button type="button" className="ds-btn" aria-pressed={all} onClick={() => onAllChange(true)}>
          {it ? 'Indice completo' : 'Full index'}
        </button>
      </div>
      {!all && (
        <>
          <label htmlFor={id}>
            {it ? 'Scegli esercizio' : 'Choose exercise'}
            <select id={id} value={index} onChange={(e) => onChange(Number(e.target.value))}>
              {Array.from({ length: count }, (_, n) => (
                <option key={n} value={n}>
                  {n + 1}
                  {labels?.[n] ? ' · ' + labels[n] : ''}
                </option>
              ))}
            </select>
          </label>
          <p role="status">
            {it ? 'Esercizio' : 'Exercise'} {index + 1} / {count}
            {answered !== undefined ? ' · ' + answered + ' ' + (it ? 'completati' : 'completed') : ''}
          </p>
          <div className="eco-actions">
            <button type="button" className="ds-btn" disabled={index === 0} onClick={() => onChange(index - 1)}>
              {it ? 'Precedente' : 'Previous'}
            </button>
            <button type="button" className="ds-btn" disabled={index === count - 1} onClick={() => onChange(index + 1)}>
              {it ? 'Successivo' : 'Next'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
