/**
 * Deterministic, side-effect-free engine for the password-vault lab. It models a synthetic
 * password manager and derives a security health report: which entries reuse a password, which
 * are weak or predictable, which appear in a synthetic breach corpus, which are stale and which
 * lack a second factor. The component never hardcodes a verdict: it reads this.
 *
 * Everything is SYNTHETIC. The "passwords" are fixed demonstration strings for `.example`
 * services; none is a real credential, nothing is submitted anywhere and no breach service is
 * contacted. The breach flag is a property of the synthetic dataset, not a lookup. The teaching
 * point is the password-manager health model — reuse, predictability, exposure, age, second
 * factor — not a live entropy measurement.
 */

export const VAULT_LAB_SLUG = 'vault-password';
export const VAULT_DATASET_VERSION = '2026-12-15.1';

/** Relative predictability band of an entry's password, fixed per synthetic entry. */
export const strengthBands = ['weak', 'fair', 'strong'] as const;
export type StrengthBand = (typeof strengthBands)[number];

/** A kind of health finding the audit can raise against an entry. */
export const vaultIssues = ['reused', 'weak', 'breached', 'stale', 'no-2fa'] as const;
export type VaultIssue = (typeof vaultIssues)[number];

export interface VaultEntry {
  id: string;
  service: string;
  url: string;
  username: string;
  /** Fixed synthetic demonstration string. Never a real password. */
  password: string;
  strength: StrengthBand;
  /** True when this exact synthetic string appears in the synthetic breach corpus. */
  breached: boolean;
  /** Whether a second factor is enabled for this account. */
  twoFactor: boolean;
  /** Months since the password was last changed. */
  ageMonths: number;
}

export interface EntryAudit {
  id: string;
  issues: VaultIssue[];
  /** How many other entries share this exact password (0 = unique). */
  reuseCount: number;
}

export interface VaultAudit {
  entries: EntryAudit[];
  /** Totals per issue across the whole vault. */
  totals: Record<VaultIssue, number>;
  /** Count of entries with at least one issue. */
  entriesWithIssues: number;
  /** Health score 0..100 (100 = no issues). Derived, not stored. */
  score: number;
}

/** An entry is stale once its password is at least a year old. */
export const STALE_MONTHS = 12;

/**
 * Seed vault. Three entries deliberately reuse the same predictable password across unrelated
 * services (the single most common real-world failure), one of which is also breached; one entry
 * is already strong, unique and protected by a second factor as the model to aim for.
 */
export const vaultSeed: readonly VaultEntry[] = [
  {
    id: 'email',
    service: 'Northwind Mail',
    url: 'mail.northwind.example',
    username: 'marco.rossi@corp.northwind.example',
    password: 'Estate2023!',
    strength: 'weak',
    breached: true,
    twoFactor: false,
    ageMonths: 20
  },
  {
    id: 'shop',
    service: 'Example Shop',
    url: 'shop.example',
    username: 'marco.rossi',
    password: 'Estate2023!',
    strength: 'weak',
    breached: true,
    twoFactor: false,
    ageMonths: 18
  },
  {
    id: 'forum',
    service: 'Example Forum',
    url: 'forum.example',
    username: 'mrossi',
    password: 'Estate2023!',
    strength: 'weak',
    breached: true,
    twoFactor: false,
    ageMonths: 26
  },
  {
    id: 'bank',
    service: 'Example Bank',
    url: 'bank.example',
    username: 'marco.rossi',
    password: 'autunno2024',
    strength: 'fair',
    breached: false,
    twoFactor: true,
    ageMonths: 8
  },
  {
    id: 'social',
    service: 'Example Social',
    url: 'social.example',
    username: 'marco.rossi',
    password: 'qwerty123',
    strength: 'weak',
    breached: true,
    twoFactor: false,
    ageMonths: 14
  },
  {
    id: 'work',
    service: 'Northwind SSO',
    url: 'portal.northwind.example',
    username: 'marco.rossi@corp.northwind.example',
    password: 'rk7$Qv2mL>pX9fZ#',
    strength: 'strong',
    breached: false,
    twoFactor: true,
    ageMonths: 2
  }
];

/** List the health issues for one entry, given the whole vault (reuse is a vault-wide property). */
function entryIssues(entry: VaultEntry, reuseCount: number): VaultIssue[] {
  const issues: VaultIssue[] = [];
  if (reuseCount > 0) issues.push('reused');
  if (entry.strength === 'weak') issues.push('weak');
  if (entry.breached) issues.push('breached');
  if (entry.ageMonths >= STALE_MONTHS) issues.push('stale');
  if (!entry.twoFactor) issues.push('no-2fa');
  return issues;
}

/**
 * Audit the vault. Pure: the same entries always map to the same report. The health score is a
 * simple transparent model — each issue costs points, capped at 0 — not a security guarantee.
 */
export function analyzeVault(entries: readonly VaultEntry[]): VaultAudit {
  const counts = new Map<string, number>();
  for (const e of entries) counts.set(e.password, (counts.get(e.password) ?? 0) + 1);

  const totals: Record<VaultIssue, number> = { reused: 0, weak: 0, breached: 0, stale: 0, 'no-2fa': 0 };
  let healthSum = 0;
  let entriesWithIssues = 0;

  const perEntry = entries.map((e) => {
    const reuseCount = (counts.get(e.password) ?? 1) - 1;
    const issues = entryIssues(e, reuseCount);
    for (const i of issues) totals[i] += 1;
    if (issues.length > 0) entriesWithIssues += 1;
    // Transparent per-entry weighting: exposure and reuse hurt most, a missing second factor least.
    let penalty = 0;
    for (const i of issues) {
      penalty += i === 'breached' ? 25 : i === 'reused' ? 20 : i === 'weak' ? 15 : i === 'stale' ? 8 : 5;
    }
    healthSum += Math.max(0, 100 - penalty);
    return { id: e.id, issues, reuseCount };
  });

  // Vault score is the average per-entry health, so fixing any entry visibly raises it.
  const score = entries.length === 0 ? 100 : Math.round(healthSum / entries.length);
  return { entries: perEntry, totals, entriesWithIssues, score };
}

/**
 * A fixed strong, unique synthetic password for an entry. Deterministic from the id so the lab is
 * reproducible; still clearly a demonstration string, never a real secret.
 */
export function generatedPassword(id: string): string {
  const seed = Array.from(id).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const sym = '!#$%&*+=?';
  const a = ((seed >>> 3) % 90) + 10;
  const b = ((seed >>> 7) % 90) + 10;
  return `uX${a}${sym[seed % sym.length]}q${b}Lm${sym[(seed >>> 5) % sym.length]}Z8vT`;
}

/** Replace an entry's password with a fresh strong, unique, unbreached one, age reset to 0. */
export function rotateEntry(entries: readonly VaultEntry[], id: string): VaultEntry[] {
  return entries.map((e) =>
    e.id === id
      ? { ...e, password: generatedPassword(id), strength: 'strong', breached: false, ageMonths: 0 }
      : { ...e }
  );
}

/** Turn a second factor on (or off) for an entry. */
export function setTwoFactor(entries: readonly VaultEntry[], id: string, on: boolean): VaultEntry[] {
  return entries.map((e) => (e.id === id ? { ...e, twoFactor: on } : { ...e }));
}
