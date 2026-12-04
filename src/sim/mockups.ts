/**
 * Pure, side-effect-free generators for the tool-faithful mockups in the
 * Simulate path: an inert hashcat command builder and a structured access-log
 * inspector. Nothing here runs a command, reads a file or touches the network —
 * the command is only assembled into a string and the "output" is a synthetic,
 * deterministic illustration derived from the chosen flags. All data is
 * synthetic: IPv4 addresses come from the RFC 5737 documentation ranges and
 * usernames from the RFC 2606 reserved `example.com` domain.
 */

// --- Inert hashcat command builder ---

/** hashcat `-m` hash-type ids kept to a small, recognisable set. */
export const hashModes = ['0', '100', '1400', '3200'] as const;
export type HashMode = (typeof hashModes)[number];

/** hashcat `-a` attack modes: 0 = straight (dictionary), 3 = brute-force (mask). */
export const attackModes = ['0', '3'] as const;
export type AttackMode = (typeof attackModes)[number];

/** hashcat `-w` workload profiles, 1 (low) to 4 (nightmare). */
export const workloads = ['1', '2', '3', '4'] as const;
export type Workload = (typeof workloads)[number];

export interface CommandOptions {
  hashMode: HashMode;
  attackMode: AttackMode;
  workload: Workload;
  optimized: boolean;
  showOnly: boolean;
}

/** Fixed synthetic inputs: a reserved `.example` domain, never a real file. */
export const commandInputs = {
  hashFile: 'arcadia-forum.example.dump',
  dictionary: 'rockyou-sample.example.txt',
  mask: '?u?l?l?l?l?d?d?d?d'
} as const;

/** Assemble the hashcat invocation from the selected flags. Never executed. */
export function buildHashcatCommand(options: CommandOptions): string {
  const parts = ['hashcat', '-m', options.hashMode, '-a', options.attackMode, '-w', options.workload];
  if (options.optimized) parts.push('-O');
  if (options.showOnly) parts.push('--show');
  parts.push(commandInputs.hashFile);
  parts.push(options.attackMode === '3' ? commandInputs.mask : commandInputs.dictionary);
  return parts.join(' ');
}

/** Whether a hash mode is a fast raw hash or a deliberately slow KDF. */
export function isSlowKdf(mode: HashMode): boolean {
  return mode === '3200'; // bcrypt
}

/** The synthetic hash set the illustrative recovery count is measured against. */
export const SYNTHETIC_HASH_COUNT = 8;

export interface CommandStatus {
  status: 'exhausted' | 'show';
  speed: 'fast' | 'slow';
  recovered: number;
  total: number;
}

/**
 * A deterministic, illustrative status block for the assembled command. The
 * numbers are not a benchmark: a slow KDF recovers fewer of the synthetic
 * hashes per unit of effort, a dictionary run recovers more than an untargeted
 * mask, and `--show` only reports what a potfile already holds.
 */
export function simulateHashcat(options: CommandOptions): CommandStatus {
  const total = SYNTHETIC_HASH_COUNT;
  const slow = isSlowKdf(options.hashMode);
  if (options.showOnly) {
    return { status: 'show', speed: slow ? 'slow' : 'fast', recovered: slow ? 1 : 3, total };
  }
  const base = options.attackMode === '0' ? 6 : 4; // dictionary beats an untargeted mask
  const recovered = slow ? Math.max(1, base - 4) : base;
  return { status: 'exhausted', speed: slow ? 'slow' : 'fast', recovered, total };
}

// --- Structured access-log inspector ---

export type Outcome = 'failed' | 'success';

export interface AccessEntry {
  /** Relative, synthetic timestamp (no real date). */
  time: string;
  /** Source IPv4 from an RFC 5737 documentation range. */
  source: string;
  /** Username on the RFC 2606 reserved `example.com` domain. */
  user: string;
  outcome: Outcome;
}

/**
 * A fixed synthetic window of authentication attempts. One source
 * (198.51.100.23) tries many distinct accounts with one failure each — the
 * password-spraying signal — while 192.0.2.10 shows ordinary single-account
 * activity. Filtering by a single source makes the cross-account pattern
 * visible.
 */
export const accessLog: AccessEntry[] = [
  { time: 'T+00:00', source: '192.0.2.10', user: 'ada@example.com', outcome: 'failed' },
  { time: 'T+00:01', source: '192.0.2.10', user: 'ada@example.com', outcome: 'success' },
  { time: 'T+00:02', source: '198.51.100.23', user: 'ada@example.com', outcome: 'failed' },
  { time: 'T+00:03', source: '198.51.100.23', user: 'bruno@example.com', outcome: 'failed' },
  { time: 'T+00:04', source: '198.51.100.23', user: 'carla@example.com', outcome: 'failed' },
  { time: 'T+00:05', source: '198.51.100.23', user: 'diego@example.com', outcome: 'failed' },
  { time: 'T+00:06', source: '198.51.100.23', user: 'elsa@example.com', outcome: 'failed' },
  { time: 'T+00:07', source: '198.51.100.23', user: 'fabio@example.com', outcome: 'success' },
  { time: 'T+00:08', source: '192.0.2.57', user: 'gaia@example.com', outcome: 'failed' },
  { time: 'T+00:09', source: '192.0.2.57', user: 'gaia@example.com', outcome: 'success' }
];

export interface LogFilter {
  outcome: Outcome | 'all';
  source: string | 'all';
}

/** Filter the access log by outcome and source. Pure. */
export function filterAccessLog(entries: AccessEntry[], filter: LogFilter): AccessEntry[] {
  return entries.filter(
    (entry) =>
      (filter.outcome === 'all' || entry.outcome === filter.outcome) &&
      (filter.source === 'all' || entry.source === filter.source)
  );
}

/** Distinct source addresses, in first-seen order. */
export function accessSources(entries: AccessEntry[]): string[] {
  return [...new Set(entries.map((entry) => entry.source))];
}

/** Number of distinct accounts in a set — a high count from one source is the spraying signal. */
export function distinctUsers(entries: AccessEntry[]): number {
  return new Set(entries.map((entry) => entry.user)).size;
}

export interface LogSummary {
  attempts: number;
  users: number;
  sources: number;
}

/** Aggregate counts for a (filtered) set of entries. */
export function summariseLog(entries: AccessEntry[]): LogSummary {
  return { attempts: entries.length, users: distinctUsers(entries), sources: accessSources(entries).length };
}
