/**
 * Authentication Event Viewer — deterministic engine and synthetic datasets.
 *
 * Everything here is a pure function over a fixed, versioned dataset. The events imitate
 * the shape of Windows Security events 4625 (failed logon) and 4624 (successful logon),
 * but they are SYNTHETIC: accounts use the reserved `.example` domain and addresses come
 * from the documentation range 198.51.100.0/24 and 203.0.113.0/24 (RFC 5737). Nothing is
 * read from a real system, nothing is sent anywhere, and the engine classifies the *shape*
 * of the data only: it never proves intent or a compromise.
 */

/** Path segment of the lab under /laboratori/. */
export const AUTH_LAB_SLUG = 'eventi-autenticazione';
export const DATASET_VERSION = '2026-12-05.1';
/** Origin of every timestamp in the dataset (synthetic). */
export const T0 = '2026-01-15T09:00:00Z';

export type EventId = 4624 | 4625;
/** 2 = interactive, 3 = network, 7 = unlock, 10 = remote interactive (RDP). */
export type LogonType = 2 | 3 | 7 | 10;
/** NTSTATUS values documented for event 4625. */
export type StatusCode = '0xC000006A' | '0xC0000064' | '0xC0000234';

export interface AuthEvent {
  /** Seconds since T0. */
  t: number;
  id: EventId;
  account: string;
  source: string;
  logonType: LogonType;
  /** Only for 4625. */
  status?: StatusCode;
}

export const variantIds = ['legitimate', 'ambiguous', 'problematic', 'insufficient'] as const;
export type VariantId = (typeof variantIds)[number];

export const patterns = ['user-error', 'spray-like', 'brute-force-like', 'insufficient', 'ambiguous'] as const;
export type Pattern = (typeof patterns)[number];
export type Confidence = 'low' | 'medium' | 'high';

const BAD_PASSWORD: StatusCode = '0xC000006A';
const account = (n: number) => 'user' + String(n).padStart(2, '0') + '@corp.example';

function build(): Record<VariantId, AuthEvent[]> {
  // Legitimate: one person mistypes the password three times, then signs in at the desk.
  const legitimate: AuthEvent[] = [
    ...[0, 22, 51].map((t): AuthEvent => ({
      t,
      id: 4625,
      account: account(1),
      source: '198.51.100.23',
      logonType: 2,
      status: BAD_PASSWORD
    })),
    { t: 84, id: 4624, account: account(1), source: '198.51.100.23', logonType: 2 }
  ];

  // Ambiguous: one failure on each of twelve accounts from one address, spread over 30 minutes.
  const ambiguous: AuthEvent[] = Array.from({ length: 12 }, (_, i): AuthEvent => ({
    t: i * 150,
    id: 4625,
    account: account(i + 1),
    source: '203.0.113.40',
    logonType: 3,
    status: BAD_PASSWORD
  }));

  // Problematic: forty failures on one account in two minutes, then a network sign-in from the same address.
  const problematic: AuthEvent[] = [
    ...Array.from({ length: 40 }, (_, i): AuthEvent => ({
      t: i * 3,
      id: 4625,
      account: account(7),
      source: '203.0.113.40',
      logonType: 3,
      status: BAD_PASSWORD
    })),
    { t: 126, id: 4624, account: account(7), source: '203.0.113.40', logonType: 3 }
  ];

  // Insufficient: two failures, nothing else.
  const insufficient: AuthEvent[] = [
    { t: 0, id: 4625, account: account(3), source: '198.51.100.77', logonType: 3, status: BAD_PASSWORD },
    { t: 12, id: 4625, account: account(3), source: '198.51.100.77', logonType: 3, status: BAD_PASSWORD }
  ];

  return { legitimate, ambiguous, problematic, insufficient };
}

export const DATASETS: Readonly<Record<VariantId, readonly AuthEvent[]>> = build();

export interface Analysis {
  total: number;
  failures: number;
  successes: number;
  /** Distinct accounts that failed. */
  accounts: number;
  /** Distinct sources that failed. */
  sources: number;
  /** Seconds between the first and the last failure. */
  windowSeconds: number;
  maxFailuresPerAccount: number;
  failuresPerMinute: number;
  /** A 4624 for the same account from the same source after at least three failures. */
  successAfterFailures: boolean;
  lockedOut: boolean;
  pattern: Pattern;
  confidence: Confidence;
}

/** Classify the shape of a list of events. Deterministic and side-effect free. */
export function analyze(events: readonly AuthEvent[]): Analysis {
  const fails = events.filter((e) => e.id === 4625);
  const oks = events.filter((e) => e.id === 4624);
  const perAccount = new Map<string, number>();
  for (const e of fails) perAccount.set(e.account, (perAccount.get(e.account) ?? 0) + 1);
  const accounts = perAccount.size;
  const sources = new Set(fails.map((e) => e.source)).size;
  const times = fails.map((e) => e.t);
  const windowSeconds = times.length ? Math.max(...times) - Math.min(...times) : 0;
  const maxFailuresPerAccount = Math.max(0, ...perAccount.values());
  const failuresPerMinute =
    fails.length === 0 ? 0 : Math.round((fails.length / Math.max(windowSeconds, 60)) * 600) / 10;
  const successAfterFailures = oks.some((ok) => {
    const before = fails.filter((f) => f.account === ok.account && f.source === ok.source && f.t < ok.t);
    return before.length >= 3;
  });
  const lockedOut = fails.some((e) => e.status === '0xC0000234');

  let pattern: Pattern = 'ambiguous';
  let confidence: Confidence = 'low';
  if (fails.length < 3) {
    pattern = 'insufficient';
  } else if (accounts >= 5 && maxFailuresPerAccount <= 3) {
    pattern = 'spray-like';
    confidence = sources <= 2 ? 'medium' : 'low';
  } else if (accounts <= 2 && maxFailuresPerAccount >= 10) {
    pattern = 'brute-force-like';
    confidence = failuresPerMinute >= 10 ? 'high' : 'medium';
  } else if (accounts === 1 && fails.length <= 5 && windowSeconds <= 600) {
    pattern = 'user-error';
    confidence = 'medium';
  }
  return {
    total: events.length,
    failures: fails.length,
    successes: oks.length,
    accounts,
    sources,
    windowSeconds,
    maxFailuresPerAccount,
    failuresPerMinute,
    successAfterFailures,
    lockedOut,
    pattern,
    confidence
  };
}

/** ISO timestamp of an event (synthetic clock). */
export function timestamp(t: number): string {
  return new Date(Date.parse(T0) + t * 1000).toISOString().replace('.000Z', 'Z');
}
