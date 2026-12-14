/**
 * Identity triage — deterministic engine and synthetic datasets (case CL-G01).
 *
 * A fixed, versioned set of events in the shape of Windows Security events 4625
 * (failed logon) and 4624 (successful logon) on a synthetic host, plus a role matrix
 * for the accounts involved. Everything is SYNTHETIC: `.example` domains and RFC 5737
 * addresses only. Nothing is read from a real system or sent anywhere. The engine
 * classifies the *shape* of the evidence and recommends a next step; it never declares
 * a compromise, because a success after failures does not prove one.
 */

export const TRIAGE_DATASET_VERSION = '2026-12-06.1';
export const TRIAGE_HOST = 'PC-HR-07';

export const triageVariantIds = ['elevated-burst', 'user-typo'] as const;
export type TriageVariantId = (typeof triageVariantIds)[number];

/** 2 = interactive, 3 = network, 10 = remote interactive (RDP). */
export type TriageLogonType = 2 | 3 | 10;

export interface TriageEvent {
  /** Stable id within a case (`<variant>-<n>`), used by the evidence notebook. */
  eid: string;
  /** Seconds since the start of the window (synthetic). */
  t: number;
  id: 4624 | 4625;
  account: string;
  host: string;
  source: string;
  logonType: TriageLogonType;
}

export type TriageRole = 'hr-operator' | 'hr-admin' | 'service' | 'helpdesk';

export interface TriageAccount {
  account: string;
  role: TriageRole;
  /** Directory group memberships (synthetic). The role is read from here, never from the name. */
  groups: readonly string[];
  /** Whether the role grants elevated rights that must be verified in the directory. */
  elevated: boolean;
}

const acct = (name: string) => name + '@corp.example';
const failure = (t: number, account: string, source: string, logonType: TriageLogonType): TriageEvent => ({
  eid: '',
  t,
  id: 4625,
  account,
  host: TRIAGE_HOST,
  source,
  logonType
});

function build(): Record<TriageVariantId, TriageEvent[]> {
  const target = acct('marco.rossi');
  const burst: TriageEvent[] = [
    ...[0, 41, 80, 118, 160, 205].map((t) => failure(t, target, '192.0.2.45', 3)),
    { eid: '', t: 231, id: 4624, account: target, host: TRIAGE_HOST, source: '192.0.2.45', logonType: 3 },
    // Unrelated events: a different account, address and host. They are NOT correlated by proximity alone.
    failure(150, acct('svc-backup'), '203.0.113.9', 3),
    { eid: '', t: 190, id: 4624, account: acct('anna.verdi'), host: TRIAGE_HOST, source: '192.0.2.60', logonType: 2 },
    { eid: '', t: 120, id: 4625, account: acct('luca.neri'), host: 'FILE-02', source: '198.51.100.7', logonType: 3 }
  ];
  const typo: TriageEvent[] = [
    ...[0, 30, 62].map((t) => failure(t, acct('anna.verdi'), '192.0.2.60', 2)),
    { eid: '', t: 95, id: 4624, account: acct('anna.verdi'), host: TRIAGE_HOST, source: '192.0.2.60', logonType: 2 },
    failure(40, acct('svc-backup'), '203.0.113.9', 3)
  ];
  const byTime = (a: TriageEvent, b: TriageEvent) => a.t - b.t;
  const id = (v: TriageVariantId, list: TriageEvent[]) =>
    list.sort(byTime).map((e, i) => ({ ...e, eid: v + '-' + (i + 1) }));
  return { 'elevated-burst': id('elevated-burst', burst), 'user-typo': id('user-typo', typo) };
}

export const TRIAGE_EVENTS: Readonly<Record<TriageVariantId, readonly TriageEvent[]>> = build();

/** Role matrix: the role is looked up, never inferred from the account name. */
export const TRIAGE_ACCOUNTS: readonly TriageAccount[] = [
  { account: acct('marco.rossi'), role: 'hr-admin', groups: ['Domain Users', 'HR-Admins'], elevated: true },
  { account: acct('anna.verdi'), role: 'hr-operator', groups: ['Domain Users', 'HR-Operators'], elevated: false },
  { account: acct('luca.neri'), role: 'helpdesk', groups: ['Domain Users', 'Helpdesk'], elevated: false },
  { account: acct('svc-backup'), role: 'service', groups: ['Backup-Service'], elevated: false }
];

export interface TriageFilter {
  eventId: 4624 | 4625 | 'all';
  account: string | 'all';
  source: string | 'all';
  host: string | 'all';
  logonType: TriageLogonType | 'all';
}

/** Groups that grant elevated rights under the synthetic policy. */
export const TRIAGE_PRIVILEGED_GROUPS: readonly string[] = ['HR-Admins'];

export const EMPTY_FILTER: TriageFilter = {
  eventId: 'all',
  account: 'all',
  source: 'all',
  host: 'all',
  logonType: 'all'
};

export function filterTriage(events: readonly TriageEvent[], f: TriageFilter): TriageEvent[] {
  return events.filter(
    (e) =>
      (f.eventId === 'all' || e.id === f.eventId) &&
      (f.account === 'all' || e.account === f.account) &&
      (f.source === 'all' || e.source === f.source) &&
      (f.host === 'all' || e.host === f.host) &&
      (f.logonType === 'all' || e.logonType === f.logonType)
  );
}

export function distinct<K extends keyof TriageEvent>(events: readonly TriageEvent[], key: K): TriageEvent[K][] {
  return [...new Set(events.map((e) => e[key]))];
}

export function roleOf(account: string): TriageAccount | undefined {
  return TRIAGE_ACCOUNTS.find((a) => a.account === account);
}

export const triageDecisions = ['close', 'verify-escalate', 'declare-compromise'] as const;
export type TriageDecision = (typeof triageDecisions)[number];

export type TriageSignal = 'burst-then-success' | 'user-error-shape';
export type TriageConfidence = 'low' | 'medium';

export interface TriageAssessment {
  signal: TriageSignal;
  /** The account the signal concerns. */
  account: string;
  failures: number;
  /** Seconds between the first failure and the success, when one follows. */
  windowSeconds: number | null;
  sameSource: boolean;
  elevated: boolean;
  confidence: TriageConfidence;
  recommended: TriageDecision;
  /** Events in the window that the signal does not involve (not correlated by time alone). */
  unrelated: number;
  /** What the dataset cannot show, as language-independent keys. */
  missing: ('mfa-state' | 'source-reputation' | 'user-confirmation' | 'directory-membership')[];
}

const BURST_FAILURES = 5;
const BURST_WINDOW_SECONDS = 300;

/**
 * Find the account with the most failures, then decide on the shape. A burst of at
 * least five failures within five minutes from one source, followed by a success from
 * that same source, is suspicious but unconfirmed: the recommended step is to verify
 * and escalate (never to declare). A short, same-host, interactive sequence from one
 * source is the shape of a user error and can be closed.
 */
export function assessTriage(events: readonly TriageEvent[]): TriageAssessment {
  const counts = new Map<string, number>();
  for (const e of events) if (e.id === 4625) counts.set(e.account, (counts.get(e.account) ?? 0) + 1);
  const [account = ''] = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? [];
  const own = events.filter((e) => e.account === account);
  const fails = own.filter((e) => e.id === 4625);
  const success = own.find((e) => e.id === 4624 && e.t > (fails[fails.length - 1]?.t ?? -1));
  const windowSeconds = success && fails.length ? success.t - fails[0]!.t : null;
  const sameSource = !!success && fails.every((f) => f.source === success.source);
  const elevated = roleOf(account)?.elevated ?? false;
  const burst =
    fails.length >= BURST_FAILURES &&
    sameSource &&
    windowSeconds !== null &&
    windowSeconds <= BURST_WINDOW_SECONDS &&
    fails.every((f) => f.logonType !== 2);
  return {
    signal: burst ? 'burst-then-success' : 'user-error-shape',
    account,
    failures: fails.length,
    windowSeconds,
    sameSource,
    elevated,
    confidence: burst && elevated ? 'medium' : 'low',
    recommended: burst ? 'verify-escalate' : 'close',
    unrelated: events.length - own.length,
    missing: burst
      ? ['mfa-state', 'source-reputation', 'user-confirmation', 'directory-membership']
      : ['user-confirmation']
  };
}

export type TriageVerdictKey = 'proportionate' | 'under-reaction' | 'over-claim';

/** Judge a learner's decision against the engine's recommendation. Never reveals more than the rule. */
export function judgeDecision(decision: TriageDecision, assessment: TriageAssessment): TriageVerdictKey {
  if (decision === assessment.recommended) return 'proportionate';
  if (decision === 'declare-compromise') return 'over-claim';
  return 'under-reaction';
}

export function triageTimestamp(t: number): string {
  const m = Math.floor(t / 60);
  const s = t % 60;
  return 'T+' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// --- Investigation workspace: monitor, correlation, notebook and reasoning rubric ---

export interface MinuteBucket {
  minute: number;
  failed: number;
  success: number;
}

/** Per-minute counts over the whole window (zero-filled), for the monitor chart and its table equivalent. */
export function minuteBuckets(events: readonly TriageEvent[]): MinuteBucket[] {
  const last = Math.max(0, ...events.map((e) => Math.floor(e.t / 60)));
  return Array.from({ length: last + 1 }, (_, minute) => ({
    minute,
    failed: events.filter((e) => e.id === 4625 && Math.floor(e.t / 60) === minute).length,
    success: events.filter((e) => e.id === 4624 && Math.floor(e.t / 60) === minute).length
  }));
}

export type CorrelationKey = 'related' | 'other-account' | 'other-host';

/**
 * Whether an event belongs to the sequence under investigation. Closeness in time is
 * deliberately NOT a criterion: an event is related only through the same account.
 */
export function correlate(event: TriageEvent, assessment: TriageAssessment): CorrelationKey {
  if (event.account === assessment.account) return 'related';
  return event.host === TRIAGE_HOST ? 'other-account' : 'other-host';
}

export const triageHypotheses = ['credential-guessing', 'user-error', 'service-misconfig', 'shared-address'] as const;
export type TriageHypothesis = (typeof triageHypotheses)[number];
export const triageConfidences = ['low', 'medium', 'high'] as const;
export type UserConfidence = (typeof triageConfidences)[number];

/** The hypothesis the evidence best supports in each case; the others stay possible alternatives. */
export const PRIMARY_HYPOTHESIS: Record<TriageVariantId, TriageHypothesis> = {
  'elevated-burst': 'credential-guessing',
  'user-typo': 'user-error'
};

export interface InvestigationState {
  variant: TriageVariantId;
  /** Event ids the learner put in the notebook as facts. */
  collected: readonly string[];
  /** Whether the learner opened the role of the account under investigation. */
  roleChecked: boolean;
  hypotheses: readonly TriageHypothesis[];
  confidence: UserConfidence | null;
  decision: TriageDecision | null;
}

export const rubricKeys = [
  'evidence-complete',
  'evidence-clean',
  'role-checked',
  'hypotheses-balanced',
  'confidence-calibrated',
  'decision-proportionate'
] as const;
export type RubricKey = (typeof rubricKeys)[number];

export interface RubricResult {
  met: Record<RubricKey, boolean>;
  score: number;
  total: number;
}

/**
 * Deterministic rubric for the quality of reasoning, not only the final choice. Each
 * criterion is met or not; the score is shown with its denominator. It measures progress
 * in this simulation, not real-world skill.
 */
export function scoreInvestigation(state: InvestigationState): RubricResult {
  const events = TRIAGE_EVENTS[state.variant];
  const a = assessTriage(events);
  const related = events.filter((e) => correlate(e, a) === 'related').map((e) => e.eid);
  const collected = new Set(state.collected);
  const met: Record<RubricKey, boolean> = {
    'evidence-complete': related.every((id) => collected.has(id)),
    'evidence-clean': state.collected.length > 0 && state.collected.every((id) => related.includes(id)),
    'role-checked': state.roleChecked,
    'hypotheses-balanced': state.hypotheses.includes(PRIMARY_HYPOTHESIS[state.variant]) && state.hypotheses.length >= 2,
    // Data is always incomplete here (see `missing`), so claiming high confidence is not calibrated.
    'confidence-calibrated': state.confidence !== null && state.confidence !== 'high',
    'decision-proportionate': state.decision !== null && judgeDecision(state.decision, a) === 'proportionate'
  };
  const score = rubricKeys.filter((k) => met[k]).length;
  return { met, score, total: rubricKeys.length };
}

/** Local Markdown report of the investigation. Plain text built from synthetic ids only. */
export function buildReport(state: InvestigationState): string {
  const events = TRIAGE_EVENTS[state.variant];
  const a = assessTriage(events);
  const lines = [
    '# Identity triage report (synthetic)',
    '',
    `- Case: ${state.variant} · dataset ${TRIAGE_DATASET_VERSION} · host ${TRIAGE_HOST}`,
    `- Account under review: ${a.account}`,
    '',
    '## Evidence (facts)',
    ...state.collected.map((id) => {
      const e = events.find((x) => x.eid === id);
      return e
        ? `- ${e.eid}: ${triageTimestamp(e.t)} · ${e.id} · ${e.account} · ${e.source} · type ${e.logonType}`
        : `- ${id}`;
    }),
    '',
    '## Hypotheses (not facts)',
    ...state.hypotheses.map((h) => `- ${h}`),
    `- Confidence: ${state.confidence ?? 'not set'}`,
    '',
    '## Gaps',
    ...a.missing.map((m) => `- ${m}`),
    '',
    `## Decision: ${state.decision ?? 'none'}`
  ];
  return lines.join('\n');
}

// --- Event Viewer rendering model (the shape of a real Security-log event) ---

export const TRIAGE_T0 = '2026-01-15T09:00:00Z';
export const TRIAGE_DOMAIN = 'CORP';
export const TRIAGE_PROVIDER = 'Microsoft-Windows-Security-Auditing';

export function triageDateTime(t: number): string {
  const d = new Date(Date.parse(TRIAGE_T0) + t * 1000);
  return d
    .toISOString()
    .replace('T', ' ')
    .replace(/\.\d+Z$/, ' UTC');
}

export type DetailSectionKey =
  'subject' | 'logonLine' | 'logonInfo' | 'accountFailed' | 'newLogon' | 'failure' | 'process' | 'network' | 'auth';
export type DetailFieldKey =
  | 'securityId'
  | 'accountName'
  | 'accountDomain'
  | 'logonId'
  | 'logonType'
  | 'failureReason'
  | 'status'
  | 'subStatus'
  | 'callerPid'
  | 'callerName'
  | 'workstation'
  | 'sourceAddress'
  | 'sourcePort'
  | 'logonProcess'
  | 'authPackage'
  | 'packageName'
  | 'keyLength';

export interface EventDetails {
  /** `failed` = 4625 text, `success` = 4624 text. */
  kind: 'failed' | 'success';
  sections: { key: DetailSectionKey; fields: [DetailFieldKey, string][] }[];
}

const hex = (n: number) => '0x' + n.toString(16).toUpperCase();
const sidFor = (account: string) => {
  const i = TRIAGE_ACCOUNTS.findIndex((a) => a.account === account);
  return i < 0 ? 'S-1-0-0' : 'S-1-5-21-1000000001-2000000002-3000000003-' + (1104 + i);
};
const local = (account: string) => account.split('@')[0] ?? account;

/**
 * Field-by-field content of events 4625/4624, following the layout Windows writes in the
 * Security log. Every value is synthetic (invented SIDs, documentation-range addresses); the
 * field names, section layout and status codes are verified against Microsoft Learn
 * (event-4625 and event-4624, 2026-12-14). Confirmed there: Subject SID S-1-5-18 / Logon ID
 * 0x3E7, the failed-logon target SID S-1-0-0, Status 0xC000006D with Sub Status 0xC000006A
 * ("bad username or authentication information" / "bad password"), Logon Types 2/3/7/10, and
 * the interactive 4624 auth fields (Logon Process User32, Package Negotiate, Key Length 0).
 * 4624 carries a "Logon Information:" section and a "New Logon:" block; 4625 shows a bare
 * "Logon Type:" line and an "Account For Which Logon Failed:" block.
 */
export function eventDetails(e: TriageEvent): EventDetails {
  const interactive = e.logonType === 2 || e.logonType === 10;
  const subject: [DetailFieldKey, string][] = [
    ['securityId', 'S-1-5-18'],
    ['accountName', e.host + '$'],
    ['accountDomain', TRIAGE_DOMAIN],
    ['logonId', '0x3E7']
  ];
  const process: [DetailFieldKey, string][] = interactive
    ? [
        ['callerPid', hex(0x2f4 + e.t)],
        ['callerName', 'C:\\Windows\\System32\\winlogon.exe']
      ]
    : [
        ['callerPid', '0x0'],
        ['callerName', '-']
      ];
  const network: [DetailFieldKey, string][] = [
    ['workstation', interactive ? e.host : 'WKS-' + e.source.split('.').pop()],
    ['sourceAddress', interactive ? '127.0.0.1' : e.source],
    ['sourcePort', interactive ? '0' : String(49152 + (e.t % 1000))]
  ];
  const auth: [DetailFieldKey, string][] = interactive
    ? [
        ['logonProcess', 'User32'],
        ['authPackage', 'Negotiate'],
        ['packageName', '-'],
        ['keyLength', '0']
      ]
    : [
        ['logonProcess', 'NtLmSsp'],
        ['authPackage', 'NTLM'],
        ['packageName', e.id === 4624 ? 'NTLM V2' : '-'],
        ['keyLength', e.id === 4624 ? '128' : '0']
      ];
  if (e.id === 4625) {
    return {
      kind: 'failed',
      sections: [
        { key: 'subject', fields: subject },
        // In a real 4625 the "Logon Type:" line stands on its own, with no section header
        // (unlike 4624, where it lives under "Logon Information:"). Verified on Microsoft Learn.
        { key: 'logonLine', fields: [['logonType', String(e.logonType)]] },
        {
          key: 'accountFailed',
          fields: [
            ['securityId', 'S-1-0-0'],
            ['accountName', local(e.account)],
            ['accountDomain', TRIAGE_DOMAIN]
          ]
        },
        {
          key: 'failure',
          fields: [
            ['failureReason', '%%2313'],
            ['status', '0xC000006D'],
            ['subStatus', '0xC000006A']
          ]
        },
        { key: 'process', fields: process },
        { key: 'network', fields: network },
        { key: 'auth', fields: auth }
      ]
    };
  }
  return {
    kind: 'success',
    sections: [
      { key: 'subject', fields: subject },
      { key: 'logonInfo', fields: [['logonType', String(e.logonType)]] },
      {
        key: 'newLogon',
        fields: [
          ['securityId', sidFor(e.account)],
          ['accountName', local(e.account)],
          ['accountDomain', TRIAGE_DOMAIN],
          ['logonId', hex(0x1a2b00 + e.t)]
        ]
      },
      { key: 'process', fields: process },
      { key: 'network', fields: network },
      { key: 'auth', fields: auth }
    ]
  };
}
