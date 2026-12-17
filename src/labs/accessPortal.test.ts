import { describe, expect, it } from 'vitest';
import {
  analyzePortal,
  factorIds,
  isSecurePosture,
  recoveryIds,
  type FactorId,
  type PortalConfig,
  type RecoveryId
} from './accessPortal';

const cfg = (secondFactor: FactorId, recovery: RecoveryId = 'none'): PortalConfig => ({ secondFactor, recovery });

describe('access-portal engine', () => {
  it('always grants the legitimate user, whatever the factor', () => {
    for (const f of factorIds) {
      const a = analyzePortal(cfg(f), 'legit');
      expect(a.outcome).toBe('granted');
      expect(a.reason).toBe('legit-ok');
    }
  });

  it('lets a phisher with the password straight in when there is no second factor', () => {
    const a = analyzePortal(cfg('password'), 'phisher');
    expect(a.outcome).toBe('granted');
    expect(a.reason).toBe('password-breached');
  });

  it('treats SMS and TOTP one-time codes as relayable by an AiTM proxy', () => {
    expect(analyzePortal(cfg('sms'), 'phisher').reason).toBe('otp-relayed');
    expect(analyzePortal(cfg('totp'), 'phisher').reason).toBe('otp-relayed');
    expect(analyzePortal(cfg('sms'), 'phisher').outcome).toBe('granted');
  });

  it('flags simple push as a fatigue risk rather than a clean block', () => {
    const a = analyzePortal(cfg('push'), 'phisher');
    expect(a.outcome).toBe('fatigue-risk');
    expect(a.reason).toBe('push-fatigue');
  });

  it('blocks a phisher when a passkey is the factor and recovery is strong', () => {
    for (const r of ['none', 'passkey-only'] as const) {
      const a = analyzePortal(cfg('passkey', r), 'phisher');
      expect(a.outcome).toBe('blocked');
      expect(a.reason).toBe('passkey-origin-bound');
      expect(a.phishingResistant).toBe(true);
    }
  });

  it('shows a weak recovery path reopening the door past a passkey', () => {
    for (const r of ['email-link', 'sms-code'] as const) {
      const a = analyzePortal(cfg('passkey', r), 'phisher');
      expect(a.outcome).toBe('granted');
      expect(a.reason).toBe('recovery-weakens');
      expect(a.phishingResistant).toBe(false);
    }
  });

  it('ranks factor strength from password (0) to passkey (4)', () => {
    expect(analyzePortal(cfg('password'), 'legit').factorStrength).toBe(0);
    expect(analyzePortal(cfg('passkey'), 'legit').factorStrength).toBe(4);
  });

  it('is pure: the same inputs always map to the same outcome', () => {
    const a = analyzePortal(cfg('totp', 'email-link'), 'phisher');
    const b = analyzePortal(cfg('totp', 'email-link'), 'phisher');
    expect(a).toEqual(b);
  });

  it('calls only a passkey with strong recovery a secure posture', () => {
    expect(isSecurePosture(cfg('passkey', 'none'))).toBe(true);
    expect(isSecurePosture(cfg('passkey', 'passkey-only'))).toBe(true);
    expect(isSecurePosture(cfg('passkey', 'email-link'))).toBe(false);
    expect(isSecurePosture(cfg('password'))).toBe(false);
    expect(isSecurePosture(cfg('totp'))).toBe(false);
    expect(isSecurePosture(cfg('push'))).toBe(false);
  });

  it('exposes every recovery id to the UI', () => {
    expect(recoveryIds).toContain('none');
    expect(recoveryIds).toContain('passkey-only');
  });
});
