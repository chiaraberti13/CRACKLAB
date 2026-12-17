/**
 * Pure helpers for the comparative bar charts in the "Prova" comparison and the
 * Simulate estimate scenario. The charts are a *presentation* of the numbers the
 * estimate model already produces (time in seconds, illustrative cost in USD):
 * same figures, a new shape. No figure is invented here.
 *
 * Values span many orders of magnitude — seconds range from an instant to
 * centuries, cost from fractions of a cent to billions — so a linear bar would
 * make every slow algorithm invisible. We map the values onto a shared
 * logarithmic (order-of-magnitude) scale, which matches how the rest of the app
 * reports durations.
 */

import type { DataKind } from './types';

/** Badge colours for a figure's provenance (measured / derived / assumption). */
export function kindClasses(kind: DataKind): string {
  if (kind === 'measured') return 'bg-defense-soft text-defense';
  if (kind === 'derived') return 'bg-accent-soft text-accent';
  return 'bg-assumption-soft text-assumption';
}

/**
 * Map a set of non-negative values onto a shared logarithmic scale and return,
 * for each, the fraction in [0, 1] of the longest bar.
 *
 * - The baseline sits one decade below the smallest finite positive value, so the
 *   shortest real bar is still perceivable rather than zero-length.
 * - A flat set (every value equal) returns full-length bars for all entries.
 * - Zero, negative, NaN and infinite values map to 0 (an empty bar) and never
 *   poison the scale for the others.
 * - The result is always the same length as the input and never contains NaN.
 */
export function barFractions(values: readonly number[]): number[] {
  if (values.length === 0) return [];

  const logs = values.map((v) => (Number.isFinite(v) && v > 0 ? Math.log10(v) : Number.NaN));
  const finite = logs.filter((l) => !Number.isNaN(l));

  // No usable value: every bar is empty.
  if (finite.length === 0) return values.map(() => 0);

  const max = Math.max(...finite);
  const min = Math.min(...finite);
  // One decade of head-room below the smallest value keeps its bar visible.
  const baseline = min - 1;
  const span = max - baseline; // always >= 1

  return logs.map((l) => {
    if (Number.isNaN(l)) return 0;
    const fraction = (l - baseline) / span;
    return Math.min(1, Math.max(0, fraction));
  });
}

/** Convert a fraction in [0, 1] to a CSS width percentage string, clamped and rounded. */
export function barWidth(fraction: number): string {
  const safe = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
  // Keep a 2% floor on any non-zero bar so a provenance tone is never a hairline.
  const percent = safe === 0 ? 0 : Math.max(2, Math.round(safe * 100));
  return `${percent}%`;
}
