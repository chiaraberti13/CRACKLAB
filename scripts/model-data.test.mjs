import { test } from 'node:test';
import assert from 'node:assert/strict';
import { staleWarnings, validateDatasets, validateEntry } from './model-data.mjs';

test('validateEntry flags a missing kind, source and date', () => {
  const errors = validateEntry({ kind: 'guess', source: '  ', date: '2026/01/01' }, 'x');
  assert.equal(errors.length, 3);
});

test('validateEntry accepts a well-formed entry', () => {
  const errors = validateEntry(
    { kind: 'assumption', source: 'hashcat wiki', date: '2026-10-30' },
    'x',
    Date.parse('2026-10-30')
  );
  assert.deepEqual(errors, []);
});

test('validateEntry rejects impossible and future dates', () => {
  const now = Date.parse('2026-10-30');
  const entry = { kind: 'assumption', source: 'example' };
  for (const date of ['2026-02-30', '2026-13-01', '2026-10-31']) {
    assert.match(validateEntry({ ...entry, date }, 'x', now)[0], /valid ISO/);
  }
  assert.deepEqual(validateEntry({ ...entry, date: '2024-02-29' }, 'x', now), []);
  assert.deepEqual(validateEntry({ ...entry, date: '2026-10-30' }, 'x', now), []);
});

test('staleWarnings warns past twelve months only', () => {
  const now = Date.parse('2026-10-30');
  const fresh = staleWarnings([{ date: '2026-06-01' }], () => 'fresh', now);
  const old = staleWarnings([{ date: '2024-01-01' }], () => 'old', now);
  assert.equal(fresh.length, 0);
  assert.equal(old.length, 1);
});

test('validateDatasets rejects a non-positive hash rate and a negative price', () => {
  const { errors } = validateDatasets(
    {
      entries: [
        {
          algorithm: 'md5',
          scenario: 'central',
          kind: 'assumption',
          source: 's',
          date: '2026-10-30',
          hashesPerSecond: 0
        }
      ]
    },
    { entries: [{ scenario: 'central', kind: 'assumption', source: 's', date: '2026-10-30', usdPerHour: -1 }] }
  );
  assert.ok(errors.some((e) => e.includes('hashesPerSecond')));
  assert.ok(errors.some((e) => e.includes('usdPerHour')));
});

test('stale pricing is visible even if all benchmarks are recent', () => {
  const p = { scenario: 'central', kind: 'assumption', source: 'example', date: '2024-01-01', usdPerHour: 1 };
  const result = validateDatasets({ entries: [] }, { entries: [p] }, Date.parse('2026-11-27'));
  assert.match(result.warnings[0], /pricing central/);
});

test('validateDatasets rejects values outside the finite numeric range', () => {
  const entry = { scenario: 'central', kind: 'assumption', source: 'example', date: '2026-10-30' };
  const { errors } = validateDatasets(
    { entries: [{ ...entry, algorithm: 'md5', hashesPerSecond: JSON.parse('1e309') }] },
    { entries: [{ ...entry, usdPerHour: JSON.parse('1e309') }] },
    Date.parse('2026-10-30')
  );
  assert.match(errors[0], /hashesPerSecond.*finite/);
  assert.match(errors[1], /usdPerHour.*finite/);
});
