import { describe, expect, it } from 'vitest';
import {
  eventDetails,
  triageDateTime,
  buildReport,
  correlate,
  minuteBuckets,
  scoreInvestigation,
  EMPTY_FILTER,
  TRIAGE_ACCOUNTS,
  TRIAGE_EVENTS,
  assessTriage,
  distinct,
  filterTriage,
  judgeDecision,
  roleOf,
  triageTimestamp,
  triageVariantIds
} from './identityTriage';

describe('identity triage engine', () => {
  it('flags the elevated burst as suspicious but unconfirmed and recommends verification', () => {
    const a = assessTriage(TRIAGE_EVENTS['elevated-burst']);
    expect(a.signal).toBe('burst-then-success');
    expect(a.account).toBe('marco.rossi@corp.example');
    expect(a.failures).toBe(6);
    expect(a.windowSeconds).toBe(231);
    expect(a.elevated).toBe(true);
    expect(a.confidence).toBe('medium');
    expect(a.recommended).toBe('verify-escalate');
    expect(a.unrelated).toBe(3);
    expect(a.missing).toContain('mfa-state');
  });

  it('reads the typo variant as a user error that can be closed', () => {
    const a = assessTriage(TRIAGE_EVENTS['user-typo']);
    expect(a.signal).toBe('user-error-shape');
    expect(a.recommended).toBe('close');
    expect(a.confidence).toBe('low');
  });

  it('never recommends declaring a compromise', () => {
    for (const id of triageVariantIds)
      expect(assessTriage(TRIAGE_EVENTS[id]).recommended).not.toBe('declare-compromise');
  });

  it('judges proportionate, under-reaction and over-claim distinctly', () => {
    const a = assessTriage(TRIAGE_EVENTS['elevated-burst']);
    expect(judgeDecision('verify-escalate', a)).toBe('proportionate');
    expect(judgeDecision('close', a)).toBe('under-reaction');
    expect(judgeDecision('declare-compromise', a)).toBe('over-claim');
    const b = assessTriage(TRIAGE_EVENTS['user-typo']);
    expect(judgeDecision('close', b)).toBe('proportionate');
    expect(judgeDecision('verify-escalate', b)).toBe('under-reaction');
  });

  it('filters by account, source, host and logon type, and replays deterministically', () => {
    const ev = TRIAGE_EVENTS['elevated-burst'];
    expect(filterTriage(ev, EMPTY_FILTER)).toHaveLength(ev.length);
    expect(filterTriage(ev, { ...EMPTY_FILTER, source: '192.0.2.45' })).toHaveLength(7);
    expect(filterTriage(ev, { ...EMPTY_FILTER, host: 'FILE-02' })).toHaveLength(1);
    expect(filterTriage(ev, { ...EMPTY_FILTER, logonType: 2 })).toHaveLength(1);
    expect(assessTriage(ev)).toEqual(assessTriage(ev));
    expect(distinct(ev, 'host')).toEqual(['PC-HR-07', 'FILE-02']);
  });

  it('looks the role up in the matrix instead of inferring it from the name', () => {
    expect(roleOf('svc-backup@corp.example')?.role).toBe('service');
    expect(roleOf('unknown@corp.example')).toBeUndefined();
    expect(TRIAGE_ACCOUNTS.filter((x) => x.elevated)).toHaveLength(1);
  });

  it('formats relative timestamps and keeps events ordered', () => {
    expect(triageTimestamp(231)).toBe('T+03:51');
    for (const id of triageVariantIds) {
      const ts = TRIAGE_EVENTS[id].map((e) => e.t);
      expect(ts).toEqual([...ts].sort((x, y) => x - y));
    }
  });

  it('uses only RFC 5737 addresses and .example accounts', () => {
    for (const id of triageVariantIds)
      for (const e of TRIAGE_EVENTS[id]) {
        expect(e.source).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)\./);
        expect(e.account).toMatch(/@corp\.example$/);
      }
  });
});

describe('investigation workspace', () => {
  const burst = TRIAGE_EVENTS['elevated-burst'];
  const a = assessTriage(burst);
  const relatedIds = burst.filter((e) => correlate(e, a) === 'related').map((e) => e.eid);

  it('gives events stable unique ids', () => {
    const ids = burst.map((e) => e.eid);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe('elevated-burst-1');
  });

  it('correlates through the account, never through closeness in time', () => {
    const other = burst.find((e) => e.account === 'svc-backup@corp.example')!;
    expect(Math.abs(other.t - 150)).toBe(0); // inside the burst window
    expect(correlate(other, a)).toBe('other-account');
    expect(
      correlate(
        burst.find((e) => e.host === 'FILE-02')!,
        a
      )
    ).toBe('other-host');
    expect(relatedIds).toHaveLength(7);
  });

  it('builds per-minute buckets that add up to the events', () => {
    const b = minuteBuckets(burst);
    expect(b.reduce((n, x) => n + x.failed + x.success, 0)).toBe(burst.length);
    expect(b).toHaveLength(4);
  });

  it('scores a complete, calibrated investigation 6/6', () => {
    const r = scoreInvestigation({
      variant: 'elevated-burst',
      collected: relatedIds,
      roleChecked: true,
      hypotheses: ['credential-guessing', 'user-error'],
      confidence: 'medium',
      decision: 'verify-escalate'
    });
    expect(r.score).toBe(6);
    expect(r.total).toBe(6);
  });

  it('penalises time-adjacent evidence, unchecked role, overconfidence and over-claiming', () => {
    const r = scoreInvestigation({
      variant: 'elevated-burst',
      collected: [...relatedIds.slice(0, 3), burst.find((e) => e.account === 'svc-backup@corp.example')!.eid],
      roleChecked: false,
      hypotheses: ['credential-guessing'],
      confidence: 'high',
      decision: 'declare-compromise'
    });
    expect(r.met).toEqual({
      'evidence-complete': false,
      'evidence-clean': false,
      'role-checked': false,
      'hypotheses-balanced': false,
      'confidence-calibrated': false,
      'decision-proportionate': false
    });
    expect(r.score).toBe(0);
  });

  it('is deterministic and the report lists facts apart from hypotheses', () => {
    const state = {
      variant: 'user-typo' as const,
      collected: ['user-typo-2'],
      roleChecked: true,
      hypotheses: ['user-error' as const],
      confidence: 'low' as const,
      decision: 'close' as const
    };
    expect(scoreInvestigation(state)).toEqual(scoreInvestigation(state));
    const report = buildReport(state);
    expect(report.indexOf('## Evidence (facts)')).toBeLessThan(report.indexOf('## Hypotheses (not facts)'));
    expect(report).toContain('user-typo-2');
  });

  it('renders a 4625 with the documented fields and status codes, and a 4624 with the new-logon block', () => {
    const f = eventDetails(burst[0]!);
    expect(f.kind).toBe('failed');
    // A real 4625 shows a bare "Logon Type:" line (key `logonLine`, no section header) and an
    // "Account For Which Logon Failed:" block — verified on Microsoft Learn (event-4625).
    expect(f.sections.map((x) => x.key)).toEqual([
      'subject',
      'logonLine',
      'accountFailed',
      'failure',
      'process',
      'network',
      'auth'
    ]);
    // Documented failure pattern: Status 0xC000006D with Sub Status 0xC000006A.
    const failure = f.sections.find((x) => x.key === 'failure')!.fields;
    expect(failure).toContainEqual(['status', '0xC000006D']);
    expect(failure).toContainEqual(['subStatus', '0xC000006A']);
    // Subject is LocalSystem (S-1-5-18, Logon ID 0x3E7); the failed target SID is the Null SID.
    expect(f.sections.find((x) => x.key === 'subject')!.fields).toContainEqual(['securityId', 'S-1-5-18']);
    expect(f.sections.find((x) => x.key === 'accountFailed')!.fields).toContainEqual(['securityId', 'S-1-0-0']);
    const ok = eventDetails(burst.find((e) => e.id === 4624 && e.account.startsWith('marco'))!);
    expect(ok.kind).toBe('success');
    // A 4624 keeps "Logon Information:" (logonInfo) and uses the "New Logon:" block.
    expect(ok.sections.map((x) => x.key)).toContain('logonInfo');
    expect(ok.sections.map((x) => x.key)).toContain('newLogon');
    expect(ok.sections.find((x) => x.key === 'network')!.fields).toContainEqual(['sourceAddress', '192.0.2.45']);
  });

  it('formats UTC date-times and keeps SIDs synthetic', () => {
    expect(triageDateTime(231)).toBe('2026-01-15 09:03:51 UTC');
    const sid = eventDetails(burst.find((e) => e.id === 4624 && e.account.startsWith('marco'))!).sections.find(
      (x) => x.key === 'newLogon'
    )!.fields[0]![1];
    expect(sid).toMatch(/^S-1-5-21-1000000001-2000000002-3000000003-\d+$/);
  });
});
