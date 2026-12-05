/**
 * Deterministic, side-effect-free engine for the SIEM correlation lab. It models a
 * small set of synthetic authentication events from several sources and derives,
 * per source, the signal a SOC analyst would triage (spraying, stuffing/brute, or
 * ordinary use). The component never hardcodes a verdict: it reads this.
 *
 * Everything is SYNTHETIC: IPv4 addresses come from the RFC 5737 documentation
 * ranges, users are @example.com, and nothing reads a system or the network.
 */

export const SIEM_LAB_SLUG = 'correlazione-siem';
export const SIEM_DATASET_VERSION = '2026-12-05.1';

/** Start of the simulated clock (stored as UTC). */
export const SIEM_T0 = '2026-02-11T09:00:00Z';

export type SiemOutcome = 'failed' | 'success';

export interface SiemEvent {
  /** Seconds after SIEM_T0. */
  t: number;
  source: string;
  user: string;
  outcome: SiemOutcome;
}

export const siemSignals = ['spraying', 'stuffing', 'normal'] as const;
export type SiemSignal = (typeof siemSignals)[number];

export interface SourceStat {
  source: string;
  attempts: number;
  failed: number;
  users: number;
  /** Highest number of events from this source in any 60-second window. */
  peakPerMinute: number;
  signal: SiemSignal;
}

export interface SiemAnalysis {
  events: number;
  failed: number;
  sources: number;
  users: number;
  /** Seconds between the first and last event. */
  windowSeconds: number;
  perSource: SourceStat[];
  /** The source carrying the cross-account spraying signal, if any. */
  sprayingSource: string | null;
}

function iso(t: number): string {
  return new Date(Date.parse(SIEM_T0) + t * 1000).toISOString();
}

/** Human-readable simulated timestamp for an event (UTC). */
export function siemTimestamp(t: number): string {
  return iso(t);
}

const build = (): readonly SiemEvent[] => {
  const events: SiemEvent[] = [];
  // Source A — password spraying: one source, many distinct accounts, one try each,
  // almost all failed, in a tight burst.
  const sprayUsers = ['ada', 'bruno', 'carla', 'diego', 'elsa', 'fabio'];
  sprayUsers.forEach((u, i) => {
    events.push({ t: 30 + i * 8, source: '198.51.100.23', user: `${u}@example.com`, outcome: 'failed' });
  });
  // Source B — credential stuffing / brute-ish: few accounts, many repeated failures.
  for (let i = 0; i < 7; i++) {
    events.push({ t: 120 + i * 6, source: '198.51.100.77', user: 'ada@example.com', outcome: 'failed' });
  }
  events.push({ t: 170, source: '198.51.100.77', user: 'bruno@example.com', outcome: 'failed' });
  // Source C — an ordinary user: a failed typo then success.
  events.push({ t: 240, source: '192.0.2.10', user: 'carla@example.com', outcome: 'failed' });
  events.push({ t: 251, source: '192.0.2.10', user: 'carla@example.com', outcome: 'success' });
  // Source D — another ordinary user: a single success.
  events.push({ t: 300, source: '203.0.113.9', user: 'diego@example.com', outcome: 'success' });
  return events;
};

export const SIEM_EVENTS: readonly SiemEvent[] = build();

/** The order sources first appear, so tables are stable. */
export function siemSources(events: readonly SiemEvent[]): string[] {
  const seen: string[] = [];
  for (const e of events) if (!seen.includes(e.source)) seen.push(e.source);
  return seen;
}

function peakPerMinute(events: readonly SiemEvent[]): number {
  let max = 0;
  for (const a of events) {
    const n = events.filter((b) => b.t >= a.t && b.t < a.t + 60).length;
    if (n > max) max = n;
  }
  return max;
}

function classify(stat: Omit<SourceStat, 'signal'>): SiemSignal {
  const { attempts, failed, users } = stat;
  const failRate = attempts > 0 ? failed / attempts : 0;
  // Spraying: many distinct accounts, about one try each, mostly failing.
  if (users >= 4 && attempts / users <= 1.5 && failRate >= 0.8) return 'spraying';
  // Stuffing/brute: few accounts, many repeated failures from one source.
  if (users <= 2 && failed >= 4) return 'stuffing';
  return 'normal';
}

/** Aggregate the events into per-source statistics and a cross-source summary. */
export function analyzeSiem(events: readonly SiemEvent[]): SiemAnalysis {
  const perSource: SourceStat[] = siemSources(events).map((source) => {
    const rows = events.filter((e) => e.source === source);
    const base = {
      source,
      attempts: rows.length,
      failed: rows.filter((e) => e.outcome === 'failed').length,
      users: new Set(rows.map((e) => e.user)).size,
      peakPerMinute: peakPerMinute(rows)
    };
    return { ...base, signal: classify(base) };
  });
  const times = events.map((e) => e.t);
  return {
    events: events.length,
    failed: events.filter((e) => e.outcome === 'failed').length,
    sources: perSource.length,
    users: new Set(events.map((e) => e.user)).size,
    windowSeconds: events.length > 0 ? Math.max(...times) - Math.min(...times) : 0,
    perSource,
    sprayingSource: perSource.find((s) => s.signal === 'spraying')?.source ?? null
  };
}
