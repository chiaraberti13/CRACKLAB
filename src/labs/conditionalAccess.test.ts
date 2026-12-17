import { describe, expect, it } from 'vitest';
import {
  BEST_CASE,
  WORST_CASE,
  allowsLegit,
  analyzeCA,
  blocksAttacker,
  caPolicyIds,
  isZeroTrust,
  policyControl,
  type CaPolicyId,
  type SignInContext
} from './conditionalAccess';

const ctx = (
  risk: SignInContext['risk'],
  device: SignInContext['device'],
  location: SignInContext['location']
): SignInContext => ({
  risk,
  device,
  location
});

describe('conditional-access engine', () => {
  it('allows with no policy: only the password would count', () => {
    const a = analyzeCA([], WORST_CASE);
    expect(a.outcome).toBe('allow');
    expect(a.reason).toBe('no-policy');
    expect(a.decisive).toBeNull();
    expect(a.verdicts).toHaveLength(0);
  });

  it('mfa-all always requires MFA, whatever the context', () => {
    expect(policyControl('mfa-all', BEST_CASE)).toBe('require-mfa');
    expect(analyzeCA(['mfa-all'], BEST_CASE).outcome).toBe('require-mfa');
    // mfa-all alone never blocks: even the worst case only draws a require-MFA control.
    expect(analyzeCA(['mfa-all'], WORST_CASE).outcome).toBe('require-mfa');
  });

  it('mfa-all alone does not block the worst case (only requires MFA)', () => {
    const a = analyzeCA(['mfa-all'], WORST_CASE);
    expect(a.outcome).toBe('require-mfa');
    expect(blocksAttacker(['mfa-all'])).toBe(false);
  });

  it('risk-based adapts: none allows, low requires MFA, high blocks', () => {
    expect(policyControl('risk-based', ctx('none', 'compliant', 'trusted'))).toBe('allow');
    expect(policyControl('risk-based', ctx('low', 'compliant', 'trusted'))).toBe('require-mfa');
    expect(policyControl('risk-based', ctx('high', 'compliant', 'trusted'))).toBe('block');
  });

  it('compliant-device blocks unmanaged devices only', () => {
    expect(policyControl('compliant-device', ctx('none', 'unmanaged', 'trusted'))).toBe('block');
    expect(policyControl('compliant-device', ctx('none', 'compliant', 'trusted'))).toBe('allow');
  });

  it('block-untrusted blocks untrusted networks only', () => {
    expect(policyControl('block-untrusted', ctx('none', 'compliant', 'untrusted'))).toBe('block');
    expect(policyControl('block-untrusted', ctx('none', 'compliant', 'trusted'))).toBe('allow');
  });

  it('combines policies so any applicable block wins (strongest control)', () => {
    const a = analyzeCA(['mfa-all', 'risk-based'], ctx('high', 'compliant', 'trusted'));
    expect(a.outcome).toBe('block');
    expect(a.reason).toBe('blocked-risk');
    expect(a.decisive).toBe('risk-based');
    // The weaker policy still reports its own control in the verdicts.
    expect(a.verdicts.find((v) => v.id === 'mfa-all')?.control).toBe('require-mfa');
  });

  it('names the decisive block by priority (risk before device before location)', () => {
    const a = analyzeCA(['compliant-device', 'block-untrusted', 'risk-based'], WORST_CASE);
    expect(a.outcome).toBe('block');
    expect(a.decisive).toBe('risk-based');
    expect(a.reason).toBe('blocked-risk');
  });

  it('reports allow-verified when policies are enabled but the context satisfies them', () => {
    const a = analyzeCA(['risk-based', 'compliant-device', 'block-untrusted'], BEST_CASE);
    expect(a.outcome).toBe('allow');
    expect(a.reason).toBe('allow-verified');
  });

  it('requires MFA when only a non-blocking control applies', () => {
    const a = analyzeCA(['risk-based'], ctx('low', 'compliant', 'trusted'));
    expect(a.outcome).toBe('require-mfa');
    expect(a.reason).toBe('mfa-required');
    expect(a.decisive).toBe('risk-based');
  });

  it('reaches a zero-trust posture only when the worst case is blocked and the best case is not', () => {
    // Risk + device + location together block the worst case and let the compliant user in.
    const strong: CaPolicyId[] = ['risk-based', 'compliant-device', 'block-untrusted'];
    expect(blocksAttacker(strong)).toBe(true);
    expect(allowsLegit(strong)).toBe(true);
    expect(isZeroTrust(strong)).toBe(true);
    // MFA-only is not zero trust: the worst case is not blocked.
    expect(isZeroTrust(['mfa-all'])).toBe(false);
  });

  it('keeps verdicts in catalog order regardless of the order policies were enabled', () => {
    const a = analyzeCA(['block-untrusted', 'mfa-all'], ctx('none', 'compliant', 'trusted'));
    expect(a.verdicts.map((v) => v.id)).toEqual(
      caPolicyIds.filter((id) => ['block-untrusted', 'mfa-all'].includes(id))
    );
  });
});
