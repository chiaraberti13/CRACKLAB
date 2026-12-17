import { describe, expect, it } from 'vitest';
import {
  LEGIT_MISTYPES,
  analyzeLockout,
  lockoutPosture,
  resetWithinDuration,
  type LockoutConfig
} from './lockout';

const cfg = (over: Partial<LockoutConfig> = {}): LockoutConfig => ({
  threshold: 5,
  durationMin: 30,
  resetMin: 15,
  smart: false,
  ...over
});

describe('account-lockout engine', () => {
  it('locks a single-account brute force once a threshold is set', () => {
    const a = analyzeLockout(cfg({ threshold: 5 }), 'brute-single');
    expect(a.outcome).toBe('locked');
    expect(a.reason).toBe('brute-locked');
    expect(a.attackerStopped).toBe(true);
    expect(a.legitImpact).toBe(false);
  });

  it('never locks a brute force when the threshold is 0', () => {
    const a = analyzeLockout(cfg({ threshold: 0 }), 'brute-single');
    expect(a.outcome).toBe('not-triggered');
    expect(a.reason).toBe('no-threshold');
    expect(a.attackerStopped).toBe(false);
  });

  it('lets password spraying evade a per-account counter', () => {
    const a = analyzeLockout(cfg({ threshold: 5, smart: false }), 'spray');
    expect(a.outcome).toBe('evaded');
    expect(a.reason).toBe('spray-evades');
    expect(a.attackerStopped).toBe(false);
    expect(a.legitImpact).toBe(false);
  });

  it('detects password spraying with smart/global lockout', () => {
    const a = analyzeLockout(cfg({ threshold: 5, smart: true }), 'spray');
    expect(a.outcome).toBe('locked');
    expect(a.reason).toBe('smart-correlated');
    expect(a.attackerStopped).toBe(true);
    expect(a.legitImpact).toBe(false);
  });

  it('a threshold of 1 turns spraying into a mass lockout (self-inflicted DoS)', () => {
    const a = analyzeLockout(cfg({ threshold: 1, smart: false }), 'spray');
    expect(a.outcome).toBe('mass-dos');
    expect(a.reason).toBe('spray-threshold-dos');
    expect(a.attackerStopped).toBe(true);
    expect(a.legitImpact).toBe(true);
  });

  it('locks out a legitimate user when the threshold is at or below their mistypes', () => {
    for (let t = 1; t <= LEGIT_MISTYPES; t++) {
      const a = analyzeLockout(cfg({ threshold: t }), 'legit');
      expect(a.outcome, `threshold ${t}`).toBe('false-lockout');
      expect(a.reason).toBe('legit-locked');
      expect(a.legitImpact).toBe(true);
    }
  });

  it('does not lock out a legitimate user when the threshold leaves room', () => {
    const a = analyzeLockout(cfg({ threshold: LEGIT_MISTYPES + 1 }), 'legit');
    expect(a.outcome).toBe('not-triggered');
    expect(a.reason).toBe('legit-ok');
    expect(a.legitImpact).toBe(false);
  });

  it('summarizes a usable per-account policy: stops brute force, blind to spraying, usable', () => {
    const p = lockoutPosture(cfg({ threshold: 5, smart: false }));
    expect(p).toEqual({ brute: true, spray: false, usable: true });
  });

  it('summarizes a smart policy: stops brute force and spraying, still usable', () => {
    const p = lockoutPosture(cfg({ threshold: 5, smart: true }));
    expect(p).toEqual({ brute: true, spray: true, usable: true });
  });

  it('flags a too-low threshold as not usable in the posture', () => {
    expect(lockoutPosture(cfg({ threshold: 2 })).usable).toBe(false);
  });

  it('validates that the reset window does not exceed the lockout duration', () => {
    expect(resetWithinDuration(cfg({ durationMin: 30, resetMin: 15 }))).toBe(true);
    expect(resetWithinDuration(cfg({ durationMin: 30, resetMin: 30 }))).toBe(true);
    expect(resetWithinDuration(cfg({ durationMin: 10, resetMin: 30 }))).toBe(false);
  });
});
