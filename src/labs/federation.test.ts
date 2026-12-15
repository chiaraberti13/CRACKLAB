import { describe, expect, it } from 'vitest';
import {
  FED_EXPECTED_AUDIENCE,
  FED_TOKENS,
  FED_TRUSTED_ISSUER,
  analyzeFederation,
  fedClaims,
  fedEncodedToken,
  fedHeader,
  fedPayload,
  fedTimestamp,
  fedVariantIds
} from './federation';

describe('federation engine', () => {
  it('accepts only a token that passes every check', () => {
    const a = analyzeFederation(FED_TOKENS.valid);
    expect(a.decision).toBe('accept');
    expect(a.reason).toBe('ok');
    expect(a.checks.every((c) => c.pass)).toBe(true);
  });

  it('rejects with the first failing reason in validation order', () => {
    expect(analyzeFederation(FED_TOKENS.issuer).reason).toBe('untrusted-issuer');
    expect(analyzeFederation(FED_TOKENS.audience).reason).toBe('wrong-audience');
    expect(analyzeFederation(FED_TOKENS.expired).reason).toBe('expired');
    expect(analyzeFederation(FED_TOKENS.unsigned).reason).toBe('unsigned');
    expect(analyzeFederation(FED_TOKENS.replay).reason).toBe('replay');
    for (const id of fedVariantIds) {
      expect(analyzeFederation(FED_TOKENS[id]).decision).toBe(id === 'valid' ? 'accept' : 'reject');
    }
  });

  it('orders checks so a verifying signature does not rescue a wrong audience', () => {
    // The audience token still has a valid signature, yet it is rejected on audience.
    const a = analyzeFederation(FED_TOKENS.audience);
    expect(a.reason).toBe('wrong-audience');
    expect(a.checks.find((c) => c.id === 'signature')?.pass).toBe(true);
    expect(a.checks.find((c) => c.id === 'audience')?.pass).toBe(false);
  });

  it('reports how long an expired token is past expiry', () => {
    const a = analyzeFederation(FED_TOKENS.expired);
    expect(a.expiredBySeconds).toBe(120);
    expect(analyzeFederation(FED_TOKENS.valid).expiredBySeconds).toBe(0);
  });

  it('uses only synthetic .example issuers/audiences and @example.com subjects, with a stable clock', () => {
    for (const id of fedVariantIds) {
      const tok = FED_TOKENS[id];
      expect(tok.issuer, id).toMatch(/^https:\/\/[a-z.-]+\.example$/);
      expect(tok.audience, id).toMatch(/^https:\/\/[a-z.-]+\.example$/);
      expect(tok.subject, id).toMatch(/^[a-z]+@example\.com$/);
    }
    expect(FED_TRUSTED_ISSUER).toBe('https://idp.northwind.example');
    expect(FED_EXPECTED_AUDIENCE).toBe('https://app.northwind.example');
    expect(fedTimestamp(0)).toBe('2026-02-11T09:05:00.000Z');
    expect(fedClaims(FED_TOKENS.valid).iss).toBe(FED_TRUSTED_ISSUER);
  });

  it('encodes the token as three parts, with an empty signature when unsigned', () => {
    const valid = fedEncodedToken(FED_TOKENS.valid);
    expect(valid.header.length).toBeGreaterThan(0);
    expect(valid.payload.length).toBeGreaterThan(0);
    expect(valid.signature.length).toBeGreaterThan(0);
    // alg=none → no signature segment, as a real unsigned JWT.
    expect(fedEncodedToken(FED_TOKENS.unsigned).signature).toBe('');
    // Deterministic.
    expect(fedEncodedToken(FED_TOKENS.valid)).toEqual(valid);
  });

  it('exposes header and payload with the documented JWT fields', () => {
    expect(fedHeader(FED_TOKENS.valid)).toEqual({ alg: 'RS256', typ: 'JWT' });
    const payload = fedPayload(FED_TOKENS.valid);
    expect(payload.iss).toBe(FED_TRUSTED_ISSUER);
    expect(typeof payload.iat).toBe('number');
    expect(typeof payload.exp).toBe('number');
  });
});
