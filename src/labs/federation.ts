/**
 * Deterministic, side-effect-free engine for the federated sign-in (SSO) lab. It models a
 * synthetic OIDC-style identity token presented by an Identity Provider (IdP) to a relying
 * party (the service, SP) and derives, per token, whether the SP should accept it and why.
 * The component never hardcodes a verdict: it reads this.
 *
 * Everything is SYNTHETIC: issuer/audience are .example hosts, subjects are @example.com,
 * signatures are illustrative labels, and nothing contacts an IdP or verifies real crypto.
 * The checks mirror the identity-security validations a correct relying party performs
 * (issuer trust, audience binding, expiry, signature, replay) without recomputing signatures.
 */

export const FED_LAB_SLUG = 'accesso-federato';
export const FED_DATASET_VERSION = '2026-12-05.1';

/** Fixed "now" for the simulated relying party (UTC). Tokens are judged against this clock. */
export const FED_NOW = '2026-02-11T09:05:00Z';

/** The relying party this simulated service is: the only audience it should accept. */
export const FED_EXPECTED_AUDIENCE = 'https://app.northwind.example';
/** The one Identity Provider this service federates with. */
export const FED_TRUSTED_ISSUER = 'https://idp.northwind.example';

export const fedVariantIds = ['valid', 'audience', 'expired', 'unsigned', 'replay', 'issuer'] as const;
export type FedVariantId = (typeof fedVariantIds)[number];

/** A synthetic identity token as the SP receives it (OIDC ID-token-style claims). */
export interface FedToken {
  /** iss — who issued the token. */
  issuer: string;
  /** aud — the relying party the token is meant for. */
  audience: string;
  /** sub — the subject (end user). */
  subject: string;
  /** iat — issued-at, seconds relative to FED_NOW (negative = in the past). */
  iat: number;
  /** exp — expiry, seconds relative to FED_NOW (negative = already expired). */
  exp: number;
  /** jti — token identifier, used to detect replay. */
  jti: string;
  /** alg — signing algorithm label; 'none' means the token is unsigned. */
  alg: string;
  /** Whether the IdP's signature verifies against its published key (modelled, not recomputed). */
  signatureValid: boolean;
}

export const fedDecisions = ['accept', 'reject'] as const;
export type FedDecision = (typeof fedDecisions)[number];

export const fedReasons = [
  'ok',
  'untrusted-issuer',
  'wrong-audience',
  'expired',
  'unsigned',
  'bad-signature',
  'replay'
] as const;
export type FedReason = (typeof fedReasons)[number];

export interface FedCheck {
  id: 'issuer' | 'audience' | 'expiry' | 'signature' | 'replay';
  /** true when the check passes for this token. */
  pass: boolean;
}

export interface FedAnalysis {
  decision: FedDecision;
  /** The first failing check in validation order, or 'ok'. */
  reason: FedReason;
  checks: FedCheck[];
  /** Seconds the token is past expiry at FED_NOW (0 when still valid). */
  expiredBySeconds: number;
}

/** Tokens the SP has already accepted in this session — used to model replay detection. */
export const FED_SEEN_JTI: readonly string[] = ['jti-session-7f3a'];

const base = (over: Partial<FedToken>): FedToken => ({
  issuer: FED_TRUSTED_ISSUER,
  audience: FED_EXPECTED_AUDIENCE,
  subject: 'ada@example.com',
  iat: -60,
  exp: 300,
  jti: 'jti-login-01',
  alg: 'RS256',
  signatureValid: true,
  ...over
});

export const FED_TOKENS: Record<FedVariantId, FedToken> = {
  // A correct token: trusted issuer, this audience, in date, signed, fresh id.
  valid: base({ jti: 'jti-login-01' }),
  // Meant for another relying party: a confused-deputy / token-reuse risk.
  audience: base({ audience: 'https://reports.northwind.example', jti: 'jti-login-02' }),
  // Already expired at the SP's clock.
  expired: base({ iat: -900, exp: -120, jti: 'jti-login-03' }),
  // Unsigned (alg=none): acceptance would let anyone forge claims.
  unsigned: base({ alg: 'none', signatureValid: false, jti: 'jti-login-04' }),
  // A valid-looking token whose id was already consumed: replay.
  replay: base({ jti: 'jti-session-7f3a' }),
  // Issued by an IdP this service does not federate with.
  issuer: base({ issuer: 'https://idp.northwind-support.example', jti: 'jti-login-05' })
};

/**
 * Validate a token the way a correct relying party should, in a fixed order. The order matters:
 * an expired or wrong-audience token is rejected even if its signature verifies.
 */
export function analyzeFederation(
  token: FedToken,
  opts: { expectedAudience?: string; trustedIssuer?: string; seenJti?: readonly string[] } = {}
): FedAnalysis {
  const expectedAudience = opts.expectedAudience ?? FED_EXPECTED_AUDIENCE;
  const trustedIssuer = opts.trustedIssuer ?? FED_TRUSTED_ISSUER;
  const seenJti = opts.seenJti ?? FED_SEEN_JTI;

  const issuerOk = token.issuer === trustedIssuer;
  const audienceOk = token.audience === expectedAudience;
  const expiredBySeconds = token.exp < 0 ? -token.exp : 0;
  const expiryOk = token.exp >= 0;
  const signatureOk = token.alg !== 'none' && token.signatureValid;
  const replayOk = !seenJti.includes(token.jti);

  const checks: FedCheck[] = [
    { id: 'issuer', pass: issuerOk },
    { id: 'audience', pass: audienceOk },
    { id: 'expiry', pass: expiryOk },
    { id: 'signature', pass: signatureOk },
    { id: 'replay', pass: replayOk }
  ];

  let reason: FedReason = 'ok';
  if (!issuerOk) reason = 'untrusted-issuer';
  else if (!audienceOk) reason = 'wrong-audience';
  else if (!expiryOk) reason = 'expired';
  else if (token.alg === 'none') reason = 'unsigned';
  else if (!signatureOk) reason = 'bad-signature';
  else if (!replayOk) reason = 'replay';

  return {
    decision: reason === 'ok' ? 'accept' : 'reject',
    reason,
    checks,
    expiredBySeconds
  };
}

/** The safe decision for a token: accept only a token that passes every check. */
export function correctFedDecision(analysis: FedAnalysis): FedDecision {
  return analysis.decision;
}

function isoShift(seconds: number): string {
  return new Date(Date.parse(FED_NOW) + seconds * 1000).toISOString();
}

/** Human-readable simulated timestamp for a relative offset (UTC). */
export function fedTimestamp(seconds: number): string {
  return isoShift(seconds);
}

/** The claims object as it would be decoded from the token, for the inspector panel. */
export function fedClaims(token: FedToken): Record<string, string> {
  return {
    iss: token.issuer,
    aud: token.audience,
    sub: token.subject,
    iat: fedTimestamp(token.iat),
    exp: fedTimestamp(token.exp),
    jti: token.jti,
    alg: token.alg
  };
}

/** The decoded JOSE header, as a real JWT inspector shows it. */
export function fedHeader(token: FedToken): Record<string, string> {
  return { alg: token.alg, typ: 'JWT' };
}

/** The decoded payload with numeric epoch claims, as a real JWT payload carries them. */
export function fedPayload(token: FedToken): Record<string, string | number> {
  const epoch = (seconds: number) => Math.floor((Date.parse(FED_NOW) + seconds * 1000) / 1000);
  return {
    iss: token.issuer,
    aud: token.audience,
    sub: token.subject,
    iat: epoch(token.iat),
    exp: epoch(token.exp),
    jti: token.jti
  };
}

/** Minimal base64url of an ASCII string. Pure, dependency-free, for the illustrative encoding. */
function b64url(input: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  for (let i = 0; i < input.length; i += 3) {
    const a = input.charCodeAt(i);
    const b = i + 1 < input.length ? input.charCodeAt(i + 1) : NaN;
    const c = i + 2 < input.length ? input.charCodeAt(i + 2) : NaN;
    out += alphabet[a >> 2];
    out += alphabet[((a & 3) << 4) | (Number.isNaN(b) ? 0 : b >> 4)];
    out += Number.isNaN(b) ? '' : alphabet[((b & 15) << 2) | (Number.isNaN(c) ? 0 : c >> 6)];
    out += Number.isNaN(c) ? '' : alphabet[c & 63];
  }
  return out;
}

/**
 * The encoded token as the inspector receives it: `header.payload.signature`. The header and
 * payload are a faithful base64url of their JSON; the signature segment is illustrative (never a
 * real signature) and is empty when the token is unsigned (alg=none), as a real JWT would be.
 */
export function fedEncodedToken(token: FedToken): { header: string; payload: string; signature: string } {
  return {
    header: b64url(JSON.stringify(fedHeader(token))),
    payload: b64url(JSON.stringify(fedPayload(token))),
    signature: token.alg === 'none' ? '' : b64url('sig-' + token.jti).slice(0, 24)
  };
}
