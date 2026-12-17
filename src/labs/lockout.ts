/**
 * Deterministic, side-effect-free engine for the account-lockout-policy lab. It models the three
 * documented account-lockout settings (threshold, duration, reset counter) plus a modern
 * smart/global-lockout toggle, and derives, for a chosen attack profile, whether the lockout
 * fires, whether the attacker is stopped and whether a legitimate user is harmed.
 *
 * Everything is SYNTHETIC: one `@…example` account, no real authentication, no network, nothing
 * stored. The model mirrors the documented behaviour of the controls it imitates: a per-account
 * lockout counter never fires on password spraying (one attempt per account stays under the
 * threshold), while a smart/global lockout correlates across accounts and locations. NIST SP
 * 800-63B §5.2.2 prefers rate limiting (no more than 100 consecutive failed attempts per account)
 * with anti-DoS techniques over a blunt hard lockout. See the lab references.
 */

export const LOCKOUT_LAB_SLUG = 'blocco-account';
export const LOCKOUT_DATASET_VERSION = '2026-12-16.1';

/** The synthetic account. No real address, no real password. */
export const LOCKOUT_USER = 'marco.rossi@corp.northwind.example';

/** A legitimate user mistypes their password this many times before they would succeed. */
export const LEGIT_MISTYPES = 3;
/** A single-account brute-force run makes this many guesses against one account. */
export const BRUTE_ATTEMPTS = 50;
/** A spraying run makes one attempt against each of this many accounts. */
export const SPRAY_ACCOUNTS = 120;

/** Hard limits of the three documented settings (minutes), used to validate the policy. */
export const THRESHOLD_MAX = 10;
export const DURATION_MAX = 240;
export const RESET_MAX = 240;

export const attackIds = ['brute-single', 'spray', 'legit'] as const;
export type AttackId = (typeof attackIds)[number];

export const lockoutOutcomes = ['locked', 'evaded', 'not-triggered', 'false-lockout', 'mass-dos'] as const;
export type LockoutOutcome = (typeof lockoutOutcomes)[number];

export const lockoutReasons = [
  'no-threshold',
  'brute-locked',
  'spray-evades',
  'smart-correlated',
  'spray-threshold-dos',
  'legit-locked',
  'legit-ok'
] as const;
export type LockoutReason = (typeof lockoutReasons)[number];

export interface LockoutConfig {
  /** Failed attempts before the account locks. 0 means the account never locks. */
  threshold: number;
  /** Minutes the account stays locked. */
  durationMin: number;
  /** Minutes after which the failed-attempt counter resets (observation window). */
  resetMin: number;
  /** Smart/global lockout: correlate failures across accounts and locations, not one counter each. */
  smart: boolean;
}

export interface LockoutAnalysis {
  outcome: LockoutOutcome;
  reason: LockoutReason;
  /** True when the control stops the modelled attacker from continuing. */
  attackerStopped: boolean;
  /** True when a legitimate user is harmed (false lockout or mass denial of service). */
  legitImpact: boolean;
}

/**
 * Derive the outcome of one attack profile under a lockout policy. Pure: the same config and attack
 * always map to the same analysis.
 */
export function analyzeLockout(config: LockoutConfig, attack: AttackId): LockoutAnalysis {
  const t = config.threshold;

  if (attack === 'brute-single') {
    // Many guesses against one account: a per-account counter is exactly what this attack hits.
    if (t === 0)
      return { outcome: 'not-triggered', reason: 'no-threshold', attackerStopped: false, legitImpact: false };
    return { outcome: 'locked', reason: 'brute-locked', attackerStopped: true, legitImpact: false };
  }

  if (attack === 'spray') {
    // One attempt per account: a smart/global lockout correlates it; a per-account counter does not.
    if (config.smart)
      return { outcome: 'locked', reason: 'smart-correlated', attackerStopped: true, legitImpact: false };
    if (t === 1)
      // A threshold of one failure locks every targeted account on its single failure: the attacker
      // is stopped but the whole directory is locked out — a self-inflicted denial of service.
      return { outcome: 'mass-dos', reason: 'spray-threshold-dos', attackerStopped: true, legitImpact: true };
    return { outcome: 'evaded', reason: 'spray-evades', attackerStopped: false, legitImpact: false };
  }

  // Legitimate user who mistypes LEGIT_MISTYPES times before succeeding.
  if (t > 0 && t <= LEGIT_MISTYPES)
    return { outcome: 'false-lockout', reason: 'legit-locked', attackerStopped: false, legitImpact: true };
  return { outcome: 'not-triggered', reason: 'legit-ok', attackerStopped: false, legitImpact: false };
}

export interface LockoutPosture {
  /** Stops a single-account brute-force run. */
  brute: boolean;
  /** Stops (or detects) password spraying across many accounts. */
  spray: boolean;
  /** Does not lock out a legitimate user who mistypes a few times. */
  usable: boolean;
}

/** Summarize the policy against all three profiles. */
export function lockoutPosture(config: LockoutConfig): LockoutPosture {
  return {
    brute: analyzeLockout(config, 'brute-single').attackerStopped,
    spray: analyzeLockout(config, 'spray').attackerStopped,
    usable: !analyzeLockout(config, 'legit').legitImpact
  };
}

/** AD requires the reset-counter window to be no greater than the lockout duration. */
export function resetWithinDuration(config: LockoutConfig): boolean {
  return config.durationMin === 0 || config.resetMin <= config.durationMin;
}
