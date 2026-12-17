import { describe, expect, it } from 'vitest';
import { analyzeVault, generatedPassword, rotateEntry, setTwoFactor, vaultSeed, type VaultEntry } from './vault';

describe('vault engine', () => {
  it('counts reuse across entries that share an exact password', () => {
    const audit = analyzeVault(vaultSeed);
    // email, shop and forum all use "Estate2023!".
    for (const id of ['email', 'shop', 'forum']) {
      const e = audit.entries.find((x) => x.id === id)!;
      expect(e.reuseCount).toBe(2);
      expect(e.issues).toContain('reused');
    }
    // The strong, unique work entry has no reuse.
    expect(audit.entries.find((x) => x.id === 'work')!.reuseCount).toBe(0);
  });

  it('raises weak, breached, stale and no-2fa on the seed as expected', () => {
    const audit = analyzeVault(vaultSeed);
    const email = audit.entries.find((x) => x.id === 'email')!;
    expect(email.issues).toEqual(expect.arrayContaining(['reused', 'weak', 'breached', 'stale', 'no-2fa']));
    const work = audit.entries.find((x) => x.id === 'work')!;
    expect(work.issues).toEqual([]);
  });

  it('totals every issue across the vault', () => {
    const t = analyzeVault(vaultSeed).totals;
    expect(t.reused).toBe(3); // email, shop, forum
    expect(t.breached).toBe(4); // email, shop, forum, social
    expect(t.weak).toBe(4); // email, shop, forum, social
    expect(t['no-2fa']).toBe(4); // email, shop, forum, social
  });

  it('gives a lower score the more issues there are, floored at 0', () => {
    const audit = analyzeVault(vaultSeed);
    expect(audit.score).toBeGreaterThanOrEqual(0);
    expect(audit.score).toBeLessThan(100);
    const clean: VaultEntry[] = [
      {
        id: 'a',
        service: 'A',
        url: 'a.example',
        username: 'u',
        password: 'rk7$Qv2mL>pX9fZ#',
        strength: 'strong',
        breached: false,
        twoFactor: true,
        ageMonths: 1
      }
    ];
    expect(analyzeVault(clean).score).toBe(100);
  });

  it('rotating an entry clears weak, breached and reuse, and makes it unique', () => {
    const next = rotateEntry(vaultSeed, 'email');
    const audit = analyzeVault(next);
    const email = audit.entries.find((x) => x.id === 'email')!;
    expect(email.issues).not.toContain('weak');
    expect(email.issues).not.toContain('breached');
    expect(email.issues).not.toContain('reused');
    expect(email.reuseCount).toBe(0);
    // shop and forum still reuse each other: now a pair, not a triple.
    expect(audit.entries.find((x) => x.id === 'shop')!.reuseCount).toBe(1);
  });

  it('rotating raises the score; enabling 2FA clears the no-2fa issue', () => {
    const before = analyzeVault(vaultSeed).score;
    const after = analyzeVault(rotateEntry(vaultSeed, 'email')).score;
    expect(after).toBeGreaterThan(before);
    const twofa = analyzeVault(setTwoFactor(vaultSeed, 'social', true));
    expect(twofa.entries.find((x) => x.id === 'social')!.issues).not.toContain('no-2fa');
  });

  it('generates a deterministic strong password per id, not a real-looking reuse', () => {
    expect(generatedPassword('email')).toBe(generatedPassword('email'));
    expect(generatedPassword('email')).not.toBe(generatedPassword('shop'));
    expect(generatedPassword('email').length).toBeGreaterThanOrEqual(12);
  });

  it('is pure: analysis does not mutate the input entries', () => {
    const snapshot = JSON.stringify(vaultSeed);
    analyzeVault(vaultSeed);
    rotateEntry(vaultSeed, 'email');
    setTwoFactor(vaultSeed, 'email', true);
    expect(JSON.stringify(vaultSeed)).toBe(snapshot);
  });
});
