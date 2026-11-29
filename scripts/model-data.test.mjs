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
      schemaVersion: 1,
      entries: [
        {
          algorithm: 'md5',
          scenario: 'central',
          kind: 'assumption',
          source: 's',
          date: '2026-10-30',
          hardware: 'fixture hardware',
          params: 'fixture settings',
          hashesPerSecond: 0
        }
      ]
    },
    {
      schemaVersion: 1,
      entries: [
        {
          scenario: 'central',
          kind: 'assumption',
          source: 's',
          date: '2026-10-30',
          label: 'fixture price',
          usdPerHour: -1
        }
      ]
    }
  );
  assert.ok(errors.some((e) => e.includes('hashesPerSecond')));
  assert.ok(errors.some((e) => e.includes('usdPerHour')));
});

test('stale pricing is visible even if all benchmarks are recent', () => {
  const p = {
    scenario: 'central',
    kind: 'assumption',
    source: 'example',
    date: '2024-01-01',
    label: 'fixture price',
    usdPerHour: 1
  };
  const result = validateDatasets(
    { schemaVersion: 1, entries: [] },
    { schemaVersion: 1, entries: [p] },
    Date.parse('2026-11-27')
  );
  assert.match(result.warnings[0], /pricing central/);
});

test('validateDatasets rejects values outside the finite numeric range', () => {
  const entry = { scenario: 'central', kind: 'assumption', source: 'example', date: '2026-10-30' };
  const { errors } = validateDatasets(
    {
      schemaVersion: 1,
      entries: [
        {
          ...entry,
          algorithm: 'md5',
          hardware: 'fixture hardware',
          params: 'fixture settings',
          hashesPerSecond: JSON.parse('1e309')
        }
      ]
    },
    { schemaVersion: 1, entries: [{ ...entry, label: 'fixture price', usdPerHour: JSON.parse('1e309') }] },
    Date.parse('2026-10-30')
  );
  assert.match(errors[0], /hashesPerSecond.*finite/);
  assert.match(errors[1], /usdPerHour.*finite/);
});

test('validateDatasets rejects unsupported versions and blank descriptive fields', () => {
  const entry = { scenario: 'central', kind: 'assumption', source: 'example', date: '2026-10-30' };
  const { errors } = validateDatasets(
    { schemaVersion: 12, entries: [{ ...entry, algorithm: 'md5', hardware: '', params: ' ', hashesPerSecond: 1 }] },
    { schemaVersion: 1, entries: [{ ...entry, usdPerHour: 1 }] },
    Date.parse('2026-10-30')
  );
  assert.equal(errors.length, 4);
  for (const field of ['schemaVersion', 'hardware', 'params', 'label']) {
    assert.ok(
      errors.some((error) => error.includes(field)),
      `missing error for ${field}`
    );
  }
});

test('validateDatasets reports malformed containers and entries without throwing', () => {
  const { errors } = validateDatasets({ schemaVersion: 1, entries: null }, { schemaVersion: 1, entries: [null, []] });
  assert.deepEqual(errors, [
    'benchmarks: entries must be an array.',
    'pricing[0]: entry must be an object.',
    'pricing[1]: entry must be an object.'
  ]);
});
