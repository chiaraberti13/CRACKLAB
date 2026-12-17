/** Exercise ids only: kept apart from the texts so the store does not pull the catalog into the entry chunk. */
export const exerciseIds = [
  'same-hash',
  'slow-kdf',
  'spray-shape',
  'lockout-limit',
  'time-estimate',
  'k-anonymity',
  'composition-rules',
  'forced-expiry',
  'leaked-hashes',
  'status-bad-password',
  'success-after-failures',
  'iam-minimum',
  'iam-denied',
  'iam-scope',
  'triage-role-name',
  'triage-adjacent-events',
  'triage-escalate'
] as const;
export type ExerciseId = (typeof exerciseIds)[number];
