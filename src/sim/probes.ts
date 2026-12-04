/**
 * Pure, fully local compute helpers for the practice simulations.
 *
 * Every value here is **synthetic** and declared as such in the UI: there is no
 * network call, no real breach corpus and no real measurement. The functions are
 * deterministic so the unit tests can assert exact counts, and they return
 * language-independent keys so the bilingual catalog owns all human-readable text.
 */

/** A small, fixed, invented set of examples for the exposure simulation. */
export const exposureSamples = ['summer-2021', 'company2024', 'fiore-lago-remo-dado'] as const;
export type ExposureSample = (typeof exposureSamples)[number];

export interface ExposureResult {
  /** Whether the synthetic example appears in the simulated corpus. */
  status: 'found' | 'absent';
  /** An illustrative, simulated occurrence count (never a real breach figure). */
  count: number;
}

/**
 * A fixed synthetic corpus. Two examples are "known", one is not. The counts are
 * illustrative simulation values, not measurements from any real service.
 */
const exposureCorpus: Record<ExposureSample, ExposureResult> = {
  'summer-2021': { status: 'found', count: 48213 },
  company2024: { status: 'found', count: 6 },
  'fiore-lago-remo-dado': { status: 'absent', count: 0 }
};

export function exposureLookup(sample: ExposureSample): ExposureResult {
  return exposureCorpus[sample];
}

/** The choices a learner makes when reviewing a single-factor password policy. */
export interface PolicyInput {
  minLength: number;
  blocklist: boolean;
  symbol: boolean;
}

export type PolicyFindingKey =
  'length-ok' | 'length-low' | 'blocklist-on' | 'blocklist-off' | 'symbol-warn' | 'symbol-off';

export interface PolicyFinding {
  key: PolicyFindingKey;
  /** `true` is a sound choice, `false` is a weakness or a counter-productive rule. */
  ok: boolean;
}

/**
 * Evaluate a single-factor policy against the stance CrackLab teaches: length and a
 * blocklist help; a mandatory symbol tends to push users toward predictable
 * substitutions, so it is flagged rather than rewarded. The 15-character single
 * factor minimum follows NIST SP 800-63B (already linked from the Design path).
 */
export function policyReview({ minLength, blocklist, symbol }: PolicyInput): PolicyFinding[] {
  return [
    minLength >= 15 ? { key: 'length-ok', ok: true } : { key: 'length-low', ok: false },
    blocklist ? { key: 'blocklist-on', ok: true } : { key: 'blocklist-off', ok: false },
    symbol ? { key: 'symbol-warn', ok: false } : { key: 'symbol-off', ok: true }
  ];
}
