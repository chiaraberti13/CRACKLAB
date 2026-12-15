import { describe, expect, it } from 'vitest';
import {
  buildCaseReport,
  caseEvidence,
  classifyMistake,
  finalJustified,
  justifiedAt,
  replay,
  type LocalizedEvidence,
  type ReportStrings
} from './caseReplay';

const prefix = (n: number) => caseEvidence.slice(0, n);

describe('case replay engine', () => {
  it('justifies only "close" before any suspicious evidence', () => {
    expect(justifiedAt(prefix(1)).decision).toBe('close');
  });

  it('escalates to "verify" once a suspicious item appears, never to "declare"', () => {
    expect(justifiedAt(prefix(2)).decision).toBe('verify');
    for (let n = 1; n <= caseEvidence.length; n += 1) {
      expect(justifiedAt(prefix(n)).decision).not.toBe('declare');
    }
  });

  it('reaches medium confidence with two signals, then drops to low once the benign item stands', () => {
    expect(justifiedAt(prefix(3)).confidence).toBe('medium'); // E2 + E3 suspicious, no benign yet
    expect(justifiedAt(prefix(5)).confidence).toBe('low'); // E5 benign explanation now stands
    expect(finalJustified().decision).toBe('verify');
    expect(finalJustified().confidence).toBe('low');
  });

  it('produces one justified step per evidence item', () => {
    expect(replay().length).toBe(caseEvidence.length);
  });

  it('classifies the gap between a chosen and a justified decision', () => {
    expect(classifyMistake('verify', 'verify')).toBe('match');
    expect(classifyMistake('declare', 'verify')).toBe('overclaim');
    expect(classifyMistake('declare', 'close')).toBe('overclaim');
    expect(classifyMistake('close', 'verify')).toBe('underclaim');
    expect(classifyMistake('verify', 'close')).toBe('overcaution');
  });
});

const strings: ReportStrings = {
  title: 'Report',
  caseLine: 'Case: x',
  evidenceHeading: 'Evidence',
  interpretationHeading: 'Interpretation',
  decisionHeading: 'Decision',
  rationaleHeading: 'Rationale',
  confidenceLabel: 'Confidence',
  redacted: '[redacted]',
  decisionNames: { close: 'Close', verify: 'Verify', declare: 'Declare' },
  confidenceNames: { low: 'low', medium: 'medium', high: 'high' }
};

const evidence: Record<string, LocalizedEvidence> = Object.fromEntries(
  caseEvidence.map((e) => [
    e.id,
    { label: `Label ${e.id}`, observation: `Obs ${e.id} with a | pipe`, interpretation: `Interp ${e.id}` }
  ])
);

const baseInput = {
  decision: 'verify' as const,
  justified: finalJustified(),
  rationale: 'because a | pipe and *stars*',
  evidence,
  strings
};

describe('case report builder', () => {
  it('includes only the evidence in the notebook', () => {
    const md = buildCaseReport({ ...baseInput, includedIds: ['E1', 'E3'], format: 'markdown', redact: false });
    expect(md).toContain('Label E1');
    expect(md).toContain('Label E3');
    expect(md).not.toContain('Label E2');
  });

  it('escapes Markdown metacharacters in values', () => {
    const md = buildCaseReport({ ...baseInput, includedIds: ['E1'], format: 'markdown', redact: false });
    expect(md).toContain('\\|'); // the pipe in the observation and rationale is escaped
    expect(md).toContain('\\*'); // the asterisks in the rationale are escaped
  });

  it('redacts items carrying synthetic identifiers only when redaction is on', () => {
    const open = buildCaseReport({ ...baseInput, includedIds: ['E1'], format: 'markdown', redact: false });
    const red = buildCaseReport({ ...baseInput, includedIds: ['E1'], format: 'markdown', redact: true });
    expect(open).toContain('Obs E1');
    expect(red).toContain('redacted'); // brackets are Markdown-escaped, the word is not
    expect(red).not.toContain('Obs E1');
    // A non-sensitive item (E3) is not redacted.
    const red3 = buildCaseReport({ ...baseInput, includedIds: ['E3'], format: 'markdown', redact: true });
    expect(red3).toContain('Obs E3');
  });

  it('produces valid JSON that round-trips', () => {
    const json = buildCaseReport({ ...baseInput, includedIds: ['E1', 'E5'], format: 'json', redact: true });
    const parsed = JSON.parse(json);
    expect(parsed.decision).toBe('Verify');
    expect(parsed.evidence).toHaveLength(2);
    expect(parsed.evidence[0].observation).toBe('[redacted]'); // E1 sensitive
    expect(parsed.evidence[1].observation).toContain('Obs E5'); // E5 not sensitive
  });
});
