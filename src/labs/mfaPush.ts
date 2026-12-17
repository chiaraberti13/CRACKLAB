/**
 * Deterministic, side-effect-free engine for the MFA push lab. It models a small
 * set of synthetic push-approval requests arriving on a phone and classifies the
 * situation, so the component never has to hardcode a verdict.
 *
 * Everything is SYNTHETIC: locations are illustrative city labels, IPv4 addresses
 * come from the RFC 5737 documentation ranges, and no real account, device or
 * push service is involved. Nothing here reads a system or touches the network.
 */

export const MFA_LAB_SLUG = 'richieste-mfa';
export const MFA_DATASET_VERSION = '2026-12-15.1';

/** Start of the simulated clock (evening, local-looking but stored as UTC). */
export const MFA_T0 = '2026-02-10T21:30:00Z';

export const mfaVariantIds = ['expected', 'fatigue', 'travel', 'insufficient'] as const;
export type MfaVariantId = (typeof mfaVariantIds)[number];

export interface PushRequest {
  /** Seconds after MFA_T0. */
  t: number;
  /** Synthetic application label, e.g. "Corp VPN". */
  app: string;
  /** Illustrative location label, e.g. "Milan, IT"; empty when unknown. */
  location: string;
  /** RFC 5737 documentation address. */
  ip: string;
  /** Synthetic device/client label, e.g. "Windows · Chrome". */
  device: string;
  /** Whether the user just started this exact sign-in. The single most important field. */
  userInitiated: boolean;
  /**
   * Two-digit number-matching challenge (10–99), as modern authenticator push shows. The user is
   * asked to enter this number. It is shown on the real sign-in screen ONLY for a sign-in the user
   * actually started (`userInitiated`), so for an unsolicited request the user has no legitimate
   * screen telling them the number — which is exactly why number matching defeats blind approval.
   */
  matchNumber: number;
}

/** Deterministic two-digit (10–99) number-matching value for a request. */
function twoDigit(seed: number): number {
  return 10 + ((((seed * 37 + 11) % 90) + 90) % 90);
}

export const mfaPatterns = ['expected', 'fatigue-like', 'unusual-location', 'insufficient'] as const;
export type MfaPattern = (typeof mfaPatterns)[number];
export type MfaConfidence = 'low' | 'medium' | 'high';

export interface MfaAnalysis {
  count: number;
  /** Distinct non-empty location labels. */
  locations: number;
  /** Seconds between the first and last request. */
  windowSeconds: number;
  /** Highest number of requests seen in any 60-second window. */
  maxPerMinute: number;
  /** Any request the user actually started. */
  anyUserInitiated: boolean;
  pattern: MfaPattern;
  confidence: MfaConfidence;
}

function iso(t: number): string {
  return new Date(Date.parse(MFA_T0) + t * 1000).toISOString();
}

/** Human-readable simulated timestamp for a request (UTC). */
export function mfaTimestamp(t: number): string {
  return iso(t);
}

const build = (): Record<MfaVariantId, readonly PushRequest[]> => {
  // Expected: the user is signing in to the VPN right now; one request they started.
  const expected: PushRequest[] = [
    {
      t: 0,
      app: 'Corp VPN',
      location: 'Milan, IT',
      ip: '203.0.113.10',
      device: 'Windows · Chrome',
      userInitiated: true,
      matchNumber: twoDigit(1)
    }
  ];

  // Fatigue: six requests in ninety seconds that the user did not start (MFA bombing).
  const fatigue: PushRequest[] = Array.from({ length: 6 }, (_, i) => ({
    t: i * 15,
    app: 'Corp VPN',
    location: 'Sofia, BG',
    ip: '198.51.100.200',
    device: 'Windows · Chrome',
    userInitiated: false,
    matchNumber: twoDigit(100 + i)
  }));

  // Travel: one request from an unusual location that the user did not knowingly start.
  const travel: PushRequest[] = [
    {
      t: 0,
      app: 'Email',
      location: 'Dublin, IE',
      ip: '203.0.113.55',
      device: 'iOS · Safari',
      userInitiated: false,
      matchNumber: twoDigit(200)
    }
  ];

  // Insufficient: one request with almost no context.
  const insufficient: PushRequest[] = [
    {
      t: 0,
      app: 'Portal',
      location: '',
      ip: '198.51.100.9',
      device: '',
      userInitiated: false,
      matchNumber: twoDigit(300)
    }
  ];

  return { expected, fatigue, travel, insufficient };
};

export const MFA_DATASETS: Record<MfaVariantId, readonly PushRequest[]> = build();

/** Count the largest number of requests inside any sliding 60-second window. */
function burst(requests: readonly PushRequest[]): number {
  let max = 0;
  for (const a of requests) {
    const n = requests.filter((b) => b.t >= a.t && b.t < a.t + 60).length;
    if (n > max) max = n;
  }
  return max;
}

/**
 * Classify the situation from the requests alone. The pattern is a shape, never a
 * proof of intent: the component's feedback spells out what it does not establish.
 */
export function analyzeMfa(requests: readonly PushRequest[]): MfaAnalysis {
  const count = requests.length;
  const locations = new Set(requests.map((r) => r.location).filter((l) => l.length > 0)).size;
  const times = requests.map((r) => r.t);
  const windowSeconds = count > 0 ? Math.max(...times) - Math.min(...times) : 0;
  const maxPerMinute = burst(requests);
  const anyUserInitiated = requests.some((r) => r.userInitiated);
  const hasContext = requests.some((r) => r.location.length > 0 || r.device.length > 0);

  let pattern: MfaPattern;
  let confidence: MfaConfidence;
  if (count === 1 && anyUserInitiated) {
    pattern = 'expected';
    confidence = 'high';
  } else if (count >= 3 && maxPerMinute >= 3 && !anyUserInitiated) {
    pattern = 'fatigue-like';
    confidence = 'high';
  } else if (!hasContext) {
    pattern = 'insufficient';
    confidence = 'low';
  } else if (count === 1 && !anyUserInitiated) {
    pattern = 'unusual-location';
    confidence = 'medium';
  } else {
    pattern = 'insufficient';
    confidence = 'low';
  }

  return { count, locations, windowSeconds, maxPerMinute, anyUserInitiated, pattern, confidence };
}
