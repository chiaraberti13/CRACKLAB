/**
 * Deterministic, side-effect-free engine for the conditional-access (zero-trust) lab. It models a
 * set of named access policies an organization can enable and a "What If" sign-in evaluator that,
 * given the signals of one sign-in (risk, device state, location), derives the control the combined
 * policies impose: allow, require MFA, or block — and which policy was decisive.
 *
 * Everything is SYNTHETIC: the service is a `.example` host and the user a `@…example` address; no
 * sign-in is performed, nothing contacts a real service and no credential is stored. The model
 * mirrors the documented behaviour of conditional access: multiple policies are combined and ALL
 * selected controls are required, so a block in any applicable policy blocks the sign-in
 * (Microsoft Learn, "Grant controls"). This realizes the zero-trust idea of verifying every
 * sign-in against its context instead of trusting a valid password (NIST SP 800-207).
 */

export const CA_LAB_SLUG = 'accesso-condizionale';
export const CA_DATASET_VERSION = '2026-12-16.1';

/** The synthetic service the policies protect. */
export const CA_SERVICE = 'portal.northwind.example';
/** The synthetic account signing in. No real address, no real password. */
export const CA_USER = 'marco.rossi@corp.northwind.example';

/** Sign-in risk estimated for the attempt. */
export const riskLevels = ['none', 'low', 'high'] as const;
export type RiskLevel = (typeof riskLevels)[number];

/** Whether the device is managed and compliant with the organization's policy. */
export const deviceStates = ['compliant', 'unmanaged'] as const;
export type DeviceState = (typeof deviceStates)[number];

/** Whether the sign-in comes from a trusted (named) network location. */
export const locationTrusts = ['trusted', 'untrusted'] as const;
export type LocationTrust = (typeof locationTrusts)[number];

/** The named policies the organization can turn on, each keyed on one signal. */
export const caPolicyIds = ['mfa-all', 'risk-based', 'compliant-device', 'block-untrusted'] as const;
export type CaPolicyId = (typeof caPolicyIds)[number];

/** The grant control a policy imposes for a given sign-in, from weakest to strongest. */
export const caControls = ['allow', 'require-mfa', 'block'] as const;
export type CaControl = (typeof caControls)[number];

export const caReasons = [
  'no-policy',
  'allow-verified',
  'mfa-required',
  'blocked-risk',
  'blocked-device',
  'blocked-location'
] as const;
export type CaReason = (typeof caReasons)[number];

export interface SignInContext {
  risk: RiskLevel;
  device: DeviceState;
  location: LocationTrust;
}

export interface PolicyVerdict {
  id: CaPolicyId;
  control: CaControl;
  /** True when the policy actively imposed a control (require MFA or block) on this sign-in. */
  applied: boolean;
}

export interface CaAnalysis {
  outcome: CaControl;
  reason: CaReason;
  /** The policy that set the outcome; null when no policy applied a control. */
  decisive: CaPolicyId | null;
  /** Per-policy verdicts for the enabled policies, in catalog order. */
  verdicts: PolicyVerdict[];
}

/** The strength ordering used to combine controls: the strongest wins (block > MFA > allow). */
const CONTROL_RANK: Record<CaControl, number> = { allow: 0, 'require-mfa': 1, block: 2 };

/** The control one named policy imposes for a sign-in context. Pure. */
export function policyControl(id: CaPolicyId, ctx: SignInContext): CaControl {
  switch (id) {
    case 'mfa-all':
      return 'require-mfa';
    case 'risk-based':
      return ctx.risk === 'high' ? 'block' : ctx.risk === 'low' ? 'require-mfa' : 'allow';
    case 'compliant-device':
      return ctx.device === 'unmanaged' ? 'block' : 'allow';
    case 'block-untrusted':
      return ctx.location === 'untrusted' ? 'block' : 'allow';
  }
}

/** Priority used only to name the decisive policy when several impose the same winning control. */
const DECISIVE_ORDER: readonly CaPolicyId[] = ['risk-based', 'compliant-device', 'block-untrusted', 'mfa-all'];

const BLOCK_REASON: Partial<Record<CaPolicyId, CaReason>> = {
  'risk-based': 'blocked-risk',
  'compliant-device': 'blocked-device',
  'block-untrusted': 'blocked-location'
};

/**
 * Evaluate the enabled policies against one sign-in. Combined like conditional access: all selected
 * controls are required, so any applicable block blocks and otherwise the strongest control wins.
 * Pure: the same policies and context always map to the same analysis.
 */
export function analyzeCA(enabled: readonly CaPolicyId[], ctx: SignInContext): CaAnalysis {
  const order = caPolicyIds.filter((id) => enabled.includes(id));
  const verdicts: PolicyVerdict[] = order.map((id) => {
    const control = policyControl(id, ctx);
    return { id, control, applied: control !== 'allow' };
  });

  const outcome = verdicts.reduce<CaControl>(
    (worst, v) => (CONTROL_RANK[v.control] > CONTROL_RANK[worst] ? v.control : worst),
    'allow'
  );

  if (outcome === 'allow') {
    return { outcome, reason: enabled.length === 0 ? 'no-policy' : 'allow-verified', decisive: null, verdicts };
  }

  const decisive =
    DECISIVE_ORDER.find((id) => verdicts.some((v) => v.id === id && v.control === outcome)) ?? null;
  const reason: CaReason = outcome === 'block' ? (decisive ? BLOCK_REASON[decisive]! : 'blocked-risk') : 'mfa-required';
  return { outcome, reason, decisive, verdicts };
}

/** Worst-case attacker sign-in: high risk, from an unmanaged device and an untrusted network. */
export const WORST_CASE: SignInContext = { risk: 'high', device: 'unmanaged', location: 'untrusted' };
/** Best-case legitimate sign-in: no risk, compliant device, trusted location. */
export const BEST_CASE: SignInContext = { risk: 'none', device: 'compliant', location: 'trusted' };

/** The posture blocks the worst-case attacker. */
export function blocksAttacker(enabled: readonly CaPolicyId[]): boolean {
  return analyzeCA(enabled, WORST_CASE).outcome === 'block';
}

/** The posture does not block the best-case legitimate user (usability). */
export function allowsLegit(enabled: readonly CaPolicyId[]): boolean {
  return analyzeCA(enabled, BEST_CASE).outcome !== 'block';
}

/** Zero-trust posture: the risky attacker is blocked while the compliant user still gets in. */
export function isZeroTrust(enabled: readonly CaPolicyId[]): boolean {
  return blocksAttacker(enabled) && allowsLegit(enabled);
}
