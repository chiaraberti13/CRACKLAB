import { barFractions, barWidth } from '../model/chart';

export interface BarDatum {
  /** Stable key (e.g. the algorithm id). */
  id: string;
  /** Visible row label (e.g. the algorithm name). */
  label: string;
  /** Raw non-negative value used only to size the bar on the shared scale. */
  value: number;
  /** Text equivalent of the value, always shown (e.g. a magnitude label or a price). */
  valueText: string;
  /** Visual tone — reinforcement only; meaning never rests on colour alone. */
  tone: 'attack' | 'defense';
  /** Provenance of the figure (measured / derived / assumption) as a small badge. */
  badge: { text: string; className: string };
}

/**
 * A reusable comparative bar chart for the "Prova" comparison and the Simulate
 * estimate scenario. It is a *presentation* of numbers the model already produced:
 * the bars are sized on a shared order-of-magnitude scale (see {@link barFractions}),
 * while the exact value is always printed as text beside each bar, so the chart is
 * fully usable with colour removed, by screen readers, and in both themes.
 */
export function MagnitudeBars({ title, scaleNote, data }: { title: string; scaleNote: string; data: BarDatum[] }) {
  const fractions = barFractions(data.map((d) => d.value));
  return (
    <figure className="mt-4" role="group" aria-label={title}>
      <figcaption className="text-xs font-medium uppercase tracking-wide text-ink-muted">{title}</figcaption>
      <ul className="mt-3 space-y-3">
        {data.map((d, i) => (
          <li
            key={d.id}
            className="grid grid-cols-[minmax(4.5rem,auto)_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[7rem_1fr]"
          >
            <span className="font-mono text-sm font-medium text-ink-primary">{d.label}</span>
            <div className="flex items-center gap-3">
              <div className="bar-track min-w-0 flex-1" aria-hidden="true">
                <div
                  className={`bar-fill${d.tone === 'attack' ? ' bar-fill--attack' : ''}`}
                  style={{ width: barWidth(fractions[i]) }}
                />
              </div>
              <span className="shrink-0 font-mono text-sm text-ink-secondary">{d.valueText}</span>
              <span className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${d.badge.className}`}>
                {d.badge.text}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted">{scaleNote}</p>
    </figure>
  );
}
