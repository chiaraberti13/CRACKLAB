/**
 * Deterministic, side-effect-free engine for the access-portal lab. It models a synthetic
 * sign-in portal and derives, from the account's configured factors and who is attempting the
 * sign-in, whether access is granted, blocked or left to a risky human decision — and why.
 * The component never hardcodes a verdict: it reads this.
 *
 * Everything is SYNTHETIC: the service is a `.example` host, the user is a `@…example` address,
 * no password is submitted anywhere, nothing contacts a real portal and no credential is stored.
 * The model mirrors the identity-security consensus on phishing-resistant authentication:
 * a stolen password defeats password-only sign-in; one-time codes (SMS/TOTP) are relayed by an
 * adversary-in-the-middle (AiTM) proxy; simple push is vulnerable to approval fatigue; a passkey
 * (WebAuthn) is origin-bound and resists phishing — unless a weaker account-recovery path
 * reopens the door. See the lab references for the primary sources.
 */

export const PORTAL_LAB_SLUG = 'portale-accessi';
export const PORTAL_DATASET_VERSION = '2026-12-15.1';

/** The synthetic service this portal belongs to. */
export const PORTAL_SERVICE = 'portal.northwind.example';
/** The synthetic account signing in. No real address, no real password. */
export const PORTAL_USER = 'marco.rossi@corp.northwind.example';

/** Second factor configured on the account, ordered from weakest to phishing-resistant. */
export const factorIds = ['password', 'sms', 'totp', 'push', 'passkey'] as const;
export type FactorId = (typeof factorIds)[number];

/** Account-recovery path configured as a fallback when the primary factor cannot be used. */
export const recoveryIds = ['none', 'email-link', 'sms-code', 'passkey-only'] as const;
export type RecoveryId = (typeof recoveryIds)[number];

/** Who is attempting the sign-in. */
export const actorIds = ['legit', 'phisher'] as const;
export type ActorId = (typeof actorIds)[number];

export const portalOutcomes = ['granted', 'blocked', 'fatigue-risk'] as const;
export type PortalOutcome = (typeof portalOutcomes)[number];

export const portalReasons = [
  'legit-ok',
  'password-breached',
  'otp-relayed',
  'push-fatigue',
  'passkey-origin-bound',
  'recovery-weakens'
] as const;
export type PortalReason = (typeof portalReasons)[number];

export interface PortalConfig {
  /** Strongest factor the account requires besides the password (`password` = none). */
  secondFactor: FactorId;
  /** The recovery path the account exposes. */
  recovery: RecoveryId;
}

export interface PortalAnalysis {
  outcome: PortalOutcome;
  reason: PortalReason;
  /** True only when neither the primary factor nor the recovery path can be phished. */
  phishingResistant: boolean;
  /** Relative strength of the configured second factor, 0 (password only) … 4 (passkey). */
  factorStrength: number;
}

/** Recovery paths an AiTM phisher can relay or intercept, just like a one-time code. */
const PHISHABLE_RECOVERY: readonly RecoveryId[] = ['email-link', 'sms-code'];

const FACTOR_STRENGTH: Record<FactorId, number> = {
  password: 0,
  sms: 1,
  totp: 2,
  push: 3,
  passkey: 4
};

/**
 * Derive the outcome of one sign-in attempt. Pure: the same config and actor always map to the
 * same result. The phisher is modelled as an adversary-in-the-middle who already holds the
 * password (from a breach or an earlier phish) and proxies the victim's live session.
 */
export function analyzePortal(config: PortalConfig, actor: ActorId): PortalAnalysis {
  const recoveryPhishable = PHISHABLE_RECOVERY.includes(config.recovery);
  const passkeyPrimary = config.secondFactor === 'passkey';
  const phishingResistant = passkeyPrimary && !recoveryPhishable;
  const factorStrength = FACTOR_STRENGTH[config.secondFactor];

  if (actor === 'legit') {
    return { outcome: 'granted', reason: 'legit-ok', phishingResistant, factorStrength };
  }

  // Adversary-in-the-middle phisher who already has the password.
  if (!passkeyPrimary) {
    if (config.secondFactor === 'password') {
      return { outcome: 'granted', reason: 'password-breached', phishingResistant, factorStrength };
    }
    if (config.secondFactor === 'push') {
      return { outcome: 'fatigue-risk', reason: 'push-fatigue', phishingResistant, factorStrength };
    }
    // SMS or TOTP: the one-time code is relayed through the proxy in real time.
    return { outcome: 'granted', reason: 'otp-relayed', phishingResistant, factorStrength };
  }

  // A passkey is origin-bound, so the proxy's assertion fails — unless recovery reopens the door.
  if (recoveryPhishable) {
    return { outcome: 'granted', reason: 'recovery-weakens', phishingResistant, factorStrength };
  }
  return { outcome: 'blocked', reason: 'passkey-origin-bound', phishingResistant, factorStrength };
}

/** The outcome the account owner should aim for: a phisher blocked, the legitimate user in. */
export function isSecurePosture(config: PortalConfig): boolean {
  return analyzePortal(config, 'phisher').outcome === 'blocked';
}
