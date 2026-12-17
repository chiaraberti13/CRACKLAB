/**
 * Deterministic, side-effect-free engine for the case notebook / decision-replay lab. It models a
 * synthetic identity-incident investigation as an ordered evidence timeline and derives, for any
 * prefix of that timeline, the decision the evidence *available at that moment* justifies — so the
 * learner can replay the case and see that a conclusion must be supported by the evidence on hand,
 * not by hindsight. It also classifies the gap between a chosen decision and the justified one, and
 * builds a redactable Markdown/JSON report. The component never hardcodes a verdict: it reads this.
 *
 * Everything is SYNTHETIC: the case mirrors the `identity-triage` narrative (a burst of failed
 * logons then a success on a privileged account, with a plausible benign explanation). Nothing is
 * persisted and nothing contacts the network. The key teaching rule, from docs/AGENTS.md: this
 * evidence never justifies declaring a compromise — a burst is not proof, correlation is not cause.
 */

export const CASE_REPLAY_SLUG = 'taccuino-caso';
export const CASE_REPLAY_DATASET_VERSION = '2026-12-15.1';

export const replayDecisions = ['close', 'verify', 'declare'] as const;
export type ReplayDecision = (typeof replayDecisions)[number];

export type Confidence = 'low' | 'medium' | 'high';

/** Which way a piece of evidence leans before interpretation. */
export type Lean = 'benign' | 'suspicious' | 'neutral';

/** A link target for the "learn more" of an evidence item (resolved to a URL by the catalog). */
export const guideKeys = ['events', 'iam-detection', 'online-attacks', 'triage'] as const;
export type GuideKey = (typeof guideKeys)[number];

/** Structural (language-independent) metadata for one evidence item, in timeline order. */
export interface EvidenceMeta {
  id: string;
  order: number;
  lean: Lean;
  /**
   * A benign item that, while present, offers an innocent explanation for the suspicious items and
   * therefore keeps a compromise unproven (e.g. the user reported mistyping their password).
   */
  benignExplains: boolean;
  /** Contains synthetic identifiers (account, IP): redacted in the report when redaction is on. */
  sensitive: boolean;
  guideKey: GuideKey;
}

/** The synthetic case timeline. Order matters: the replay walks it one step at a time. */
export const caseEvidence: readonly EvidenceMeta[] = [
  { id: 'E1', order: 1, lean: 'neutral', benignExplains: false, sensitive: true, guideKey: 'events' },
  { id: 'E2', order: 2, lean: 'suspicious', benignExplains: false, sensitive: true, guideKey: 'events' },
  { id: 'E3', order: 3, lean: 'suspicious', benignExplains: false, sensitive: false, guideKey: 'online-attacks' },
  { id: 'E4', order: 4, lean: 'neutral', benignExplains: false, sensitive: true, guideKey: 'iam-detection' },
  { id: 'E5', order: 5, lean: 'benign', benignExplains: true, sensitive: false, guideKey: 'triage' },
  { id: 'E6', order: 6, lean: 'neutral', benignExplains: false, sensitive: false, guideKey: 'iam-detection' }
];

export interface Justified {
  decision: ReplayDecision;
  confidence: Confidence;
}

/**
 * The decision justified by a prefix of the timeline. Deterministic and monotone in the sense the
 * mandate requires: suspicious evidence raises the case to "verify/escalate" (at most medium
 * confidence while a benign explanation stands), but this evidence never reaches "declare". A
 * prefix with no suspicious evidence stays at "close".
 */
export function justifiedAt(prefix: readonly EvidenceMeta[]): Justified {
  const suspicious = prefix.filter((e) => e.lean === 'suspicious').length;
  const benignStands = prefix.some((e) => e.benignExplains);
  if (suspicious === 0) {
    return { decision: 'close', confidence: prefix.some((e) => e.lean === 'benign') ? 'medium' : 'low' };
  }
  // Suspicious signal present: escalate to verify. A standing benign explanation caps confidence
  // low (the innocent account is not excluded); without it, two or more signals reach medium.
  const confidence: Confidence = benignStands ? 'low' : suspicious >= 2 ? 'medium' : 'low';
  return { decision: 'verify', confidence };
}

/** The justified decision after each step, for the replay (index i uses evidence[0..i]). */
export function replay(evidence: readonly EvidenceMeta[] = caseEvidence): Justified[] {
  return evidence.map((_, i) => justifiedAt(evidence.slice(0, i + 1)));
}

/** The justified decision once the whole timeline is known. */
export function finalJustified(evidence: readonly EvidenceMeta[] = caseEvidence): Justified {
  return justifiedAt(evidence);
}

/** How a chosen decision relates to the justified one. */
export const mistakeClasses = ['match', 'overclaim', 'underclaim', 'overcaution'] as const;
export type MistakeClass = (typeof mistakeClasses)[number];

const RANK: Record<ReplayDecision, number> = { close: 0, verify: 1, declare: 2 };

/**
 * Classify the gap between the learner's decision and the justified one. Overclaim (concluding more
 * than the evidence supports — e.g. declaring a compromise) is the error the mandate warns about
 * most; underclaim dismisses a real signal; overcaution escalates a benign case by one step.
 */
export function classifyMistake(chosen: ReplayDecision, justified: ReplayDecision): MistakeClass {
  if (chosen === justified) return 'match';
  const delta = RANK[chosen] - RANK[justified];
  if (delta >= 2) return 'overclaim';
  if (delta === 1) return justified === 'close' ? 'overcaution' : 'overclaim';
  return 'underclaim';
}

// ── Report builder ────────────────────────────────────────────────────────────────────────────

/** Localized text for one evidence item, supplied by the catalog. */
export interface LocalizedEvidence {
  label: string;
  observation: string;
  interpretation: string;
}

export type ReportFormat = 'markdown' | 'json';

export interface ReportStrings {
  title: string;
  caseLine: string;
  evidenceHeading: string;
  interpretationHeading: string;
  decisionHeading: string;
  rationaleHeading: string;
  confidenceLabel: string;
  redacted: string;
  decisionNames: Record<ReplayDecision, string>;
  confidenceNames: Record<Confidence, string>;
}

export interface ReportInput {
  includedIds: readonly string[];
  decision: ReplayDecision | null;
  justified: Justified;
  rationale: string;
  format: ReportFormat;
  redact: boolean;
  evidence: Record<string, LocalizedEvidence>;
  strings: ReportStrings;
}

/** Escape the Markdown metacharacters that would break a table cell or inline run. */
function mdEscape(value: string): string {
  return value.replace(/([\\`*_{}[\]()#+\-!|])/g, '\\$1');
}

/**
 * Build the incident report from the notebook. Markdown or JSON, with optional redaction of items
 * that carry synthetic identifiers. Pure: the same input always yields the same string.
 */
export function buildCaseReport(input: ReportInput): string {
  const { includedIds, decision, justified, rationale, format, redact, evidence, strings } = input;
  const items = caseEvidence
    .filter((e) => includedIds.includes(e.id))
    .map((e) => {
      const loc = evidence[e.id];
      const observation = redact && e.sensitive ? strings.redacted : (loc?.observation ?? e.id);
      return { id: e.id, label: loc?.label ?? e.id, observation, interpretation: loc?.interpretation ?? '' };
    });

  if (format === 'json') {
    return JSON.stringify(
      {
        title: strings.title,
        dataset: CASE_REPLAY_DATASET_VERSION,
        decision: decision ? strings.decisionNames[decision] : null,
        justified: {
          decision: strings.decisionNames[justified.decision],
          confidence: strings.confidenceNames[justified.confidence]
        },
        rationale,
        evidence: items
      },
      null,
      2
    );
  }

  const lines = [
    `# ${strings.title}`,
    '',
    `- ${strings.caseLine}`,
    `- ${strings.confidenceLabel}: ${strings.confidenceNames[justified.confidence]}`,
    '',
    `## ${strings.evidenceHeading}`,
    ...items.flatMap((it) => [
      `- **${mdEscape(it.label)}** (${it.id}): ${mdEscape(it.observation)}`,
      it.interpretation ? `  - ${strings.interpretationHeading}: ${mdEscape(it.interpretation)}` : ''
    ]),
    '',
    `## ${strings.decisionHeading}`,
    decision ? strings.decisionNames[decision] : '—',
    '',
    `## ${strings.rationaleHeading}`,
    rationale ? mdEscape(rationale) : '—'
  ];
  return lines.filter((l) => l !== '').join('\n');
}
