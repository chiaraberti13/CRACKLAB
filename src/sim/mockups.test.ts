import { describe, expect, it } from 'vitest';
import {
  accessLog,
  accessSources,
  attackModes,
  buildHashcatCommand,
  commandInputs,
  distinctUsers,
  filterAccessLog,
  hashModes,
  isSlowKdf,
  simulateHashcat,
  summariseLog,
  workloads,
  SYNTHETIC_HASH_COUNT,
  type CommandOptions
} from './mockups';

const baseOptions: CommandOptions = {
  hashMode: '0',
  attackMode: '0',
  workload: '3',
  optimized: false,
  showOnly: false
};

describe('hashcat command builder', () => {
  it('assembles the default dictionary command from the selected flags', () => {
    expect(buildHashcatCommand(baseOptions)).toBe(
      'hashcat -m 0 -a 0 -w 3 arcadia-forum.example.dump rockyou-sample.example.txt'
    );
  });

  it('uses the mask input for attack mode 3 and the dictionary otherwise', () => {
    expect(buildHashcatCommand({ ...baseOptions, attackMode: '3' })).toContain(commandInputs.mask);
    expect(buildHashcatCommand({ ...baseOptions, attackMode: '3' })).not.toContain(commandInputs.dictionary);
    expect(buildHashcatCommand(baseOptions)).toContain(commandInputs.dictionary);
  });

  it('adds -O and --show only when enabled, before the input files', () => {
    const plain = buildHashcatCommand(baseOptions);
    expect(plain).not.toContain('-O');
    expect(plain).not.toContain('--show');
    const full = buildHashcatCommand({ ...baseOptions, optimized: true, showOnly: true });
    expect(full).toContain(' -O ');
    expect(full).toContain(' --show ');
    // Flags precede the synthetic hash file.
    expect(full.indexOf('--show')).toBeLessThan(full.indexOf(commandInputs.hashFile));
  });

  it('always targets the synthetic hash file and starts with the chosen mode', () => {
    for (const hashMode of hashModes) {
      const command = buildHashcatCommand({ ...baseOptions, hashMode });
      expect(command.startsWith('hashcat -m ' + hashMode + ' ')).toBe(true);
      expect(command).toContain(commandInputs.hashFile);
    }
  });
});

describe('simulated hashcat status', () => {
  it('reports the potfile-only status and never executes', () => {
    expect(simulateHashcat({ ...baseOptions, showOnly: true }).status).toBe('show');
    expect(simulateHashcat(baseOptions).status).toBe('exhausted');
  });

  it('recovers fewer synthetic hashes with a slow KDF than with a fast hash', () => {
    const fast = simulateHashcat({ ...baseOptions, hashMode: '0' });
    const slow = simulateHashcat({ ...baseOptions, hashMode: '3200' });
    expect(fast.speed).toBe('fast');
    expect(slow.speed).toBe('slow');
    expect(slow.recovered).toBeLessThan(fast.recovered);
  });

  it('keeps the recovery count within the synthetic hash set for every option', () => {
    for (const hashMode of hashModes) {
      for (const attackMode of attackModes) {
        for (const showOnly of [false, true]) {
          const status = simulateHashcat({ ...baseOptions, hashMode, attackMode, showOnly });
          expect(status.total).toBe(SYNTHETIC_HASH_COUNT);
          expect(status.recovered).toBeGreaterThanOrEqual(0);
          expect(status.recovered).toBeLessThanOrEqual(status.total);
        }
      }
    }
  });

  it('is deterministic for the same options', () => {
    expect(simulateHashcat(baseOptions)).toEqual(simulateHashcat(baseOptions));
  });

  it('marks only bcrypt as a slow KDF', () => {
    expect(isSlowKdf('3200')).toBe(true);
    expect(hashModes.filter(isSlowKdf)).toEqual(['3200']);
  });

  it('offers workload profiles 1 to 4', () => {
    expect(workloads).toEqual(['1', '2', '3', '4']);
  });
});

describe('access-log inspector data', () => {
  it('uses only synthetic RFC 5737 sources and reserved example.com users', () => {
    const rfc5737 = /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/;
    for (const entry of accessLog) {
      expect(entry.source, entry.source).toMatch(rfc5737);
      expect(entry.user, entry.user).toMatch(/^[a-z]+@example\.com$/);
      expect(['failed', 'success']).toContain(entry.outcome);
    }
  });

  it('filters by outcome and by source independently', () => {
    expect(filterAccessLog(accessLog, { outcome: 'all', source: 'all' })).toHaveLength(accessLog.length);
    const failed = filterAccessLog(accessLog, { outcome: 'failed', source: 'all' });
    expect(failed.every((entry) => entry.outcome === 'failed')).toBe(true);
    const fromSpray = filterAccessLog(accessLog, { outcome: 'all', source: '198.51.100.23' });
    expect(fromSpray.every((entry) => entry.source === '198.51.100.23')).toBe(true);
  });

  it('surfaces the spraying signal: one source hitting many distinct accounts', () => {
    const fromSpray = filterAccessLog(accessLog, { outcome: 'all', source: '198.51.100.23' });
    expect(distinctUsers(fromSpray)).toBeGreaterThan(1);
    // An ordinary source touches a single account.
    const ordinary = filterAccessLog(accessLog, { outcome: 'all', source: '192.0.2.10' });
    expect(distinctUsers(ordinary)).toBe(1);
  });

  it('lists distinct sources in first-seen order', () => {
    expect(accessSources(accessLog)).toEqual(['192.0.2.10', '198.51.100.23', '192.0.2.57']);
  });

  it('summarises attempts, distinct users and sources for a filtered set', () => {
    expect(summariseLog(accessLog)).toEqual({
      attempts: accessLog.length,
      users: distinctUsers(accessLog),
      sources: accessSources(accessLog).length
    });
    expect(summariseLog([])).toEqual({ attempts: 0, users: 0, sources: 0 });
  });
});
