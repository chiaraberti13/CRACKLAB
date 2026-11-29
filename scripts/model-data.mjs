#!/usr/bin/env node
// Validates the versioned estimation datasets: every entry must declare a
// provenance kind, a non-empty source and an ISO date; benchmarks older than
// twelve months raise a (non-blocking) warning. Missing or malformed fields fail.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SUPPORTED_SCHEMA_VERSION = 1;
const KINDS = new Set(['measured', 'derived', 'assumption']);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TWELVE_MONTHS_MS = 365 * 24 * 60 * 60 * 1000;

function calendarDateMs(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return NaN;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : NaN;
}

export function validateEntry(entry, label, now = Date.now()) {
  const errors = [];
  if (!KINDS.has(entry.kind)) {
    errors.push(`${label}: kind must be one of measured|derived|assumption (got ${JSON.stringify(entry.kind)}).`);
  }
  if (typeof entry.source !== 'string' || entry.source.trim().length === 0) {
    errors.push(`${label}: a non-empty source is required.`);
  }
  const date = calendarDateMs(entry.date);
  if (!Number.isFinite(date) || date > now) {
    errors.push(
      `${label}: date must be a valid ISO YYYY-MM-DD date no later than today (got ${JSON.stringify(entry.date)}).`
    );
  }
  return errors;
}

export function staleWarnings(entries, labelOf, now = Date.now()) {
  const warnings = [];
  for (const entry of entries) {
    const age = now - calendarDateMs(entry.date);
    if (age > TWELVE_MONTHS_MS) {
      warnings.push(`${labelOf(entry)}: entry is older than 12 months (${entry.date}); refresh it via PR.`);
    }
  }
  return warnings;
}

function requireText(errors, entry, field, label) {
  if (typeof entry[field] !== 'string' || entry[field].trim().length === 0) {
    errors.push(`${label}: ${field} must be non-empty text.`);
  }
}

function datasetEntries(dataset, label, errors) {
  if (dataset?.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    errors.push(`${label}: schemaVersion must be ${SUPPORTED_SCHEMA_VERSION}.`);
  }
  if (!Array.isArray(dataset?.entries)) {
    errors.push(`${label}: entries must be an array.`);
    return [];
  }
  return dataset.entries.filter((entry, index) => {
    if (entry !== null && typeof entry === 'object' && !Array.isArray(entry)) return true;
    errors.push(`${label}[${index}]: entry must be an object.`);
    return false;
  });
}

export function validateDatasets(benchmarks, pricing, now = Date.now()) {
  const errors = [];
  const benchmarkEntries = datasetEntries(benchmarks, 'benchmarks', errors);
  const pricingEntries = datasetEntries(pricing, 'pricing', errors);

  benchmarkEntries.forEach((entry) => {
    const label = `benchmarks ${entry.algorithm}/${entry.scenario}`;
    errors.push(...validateEntry(entry, label, now));
    requireText(errors, entry, 'hardware', label);
    requireText(errors, entry, 'params', label);
    if (!(Number.isFinite(entry.hashesPerSecond) && entry.hashesPerSecond > 0)) {
      errors.push(`${label}: hashesPerSecond must be a finite positive number.`);
    }
  });
  pricingEntries.forEach((entry) => {
    const label = `pricing ${entry.scenario}`;
    errors.push(...validateEntry(entry, label, now));
    requireText(errors, entry, 'label', label);
    if (!(Number.isFinite(entry.usdPerHour) && entry.usdPerHour >= 0)) {
      errors.push(`${label}: usdPerHour must be a finite non-negative number.`);
    }
  });

  const warnings = [
    ...staleWarnings(benchmarkEntries, (e) => `benchmarks ${e.algorithm}/${e.scenario}`, now),
    ...staleWarnings(pricingEntries, (e) => 'pricing ' + e.scenario, now)
  ];
  return { errors, warnings };
}

function readJson(relativePath) {
  return JSON.parse(readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8'));
}

function main() {
  const benchmarks = readJson('../src/model/data/benchmarks.json');
  const pricing = readJson('../src/model/data/pricing.json');
  const { errors, warnings } = validateDatasets(benchmarks, pricing);

  for (const warning of warnings) console.warn(`warning: ${warning}`);
  if (process.argv.includes('--require-fresh') && warnings.length)
    errors.push('Refresh dated inputs using a documented source.');
  if (errors.length > 0) {
    for (const error of errors) console.error(`error: ${error}`);
    console.error(`\nModel data validation failed with ${errors.length} error(s).`);
    process.exit(1);
  }
  console.log(
    `Model data OK: ${benchmarks.entries.length} benchmark + ${pricing.entries.length} pricing entries, ` +
      `${warnings.length} freshness warning(s).`
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
