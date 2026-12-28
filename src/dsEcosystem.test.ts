import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Cross-repository design-system conformance.
//
// The shared design system is byte-identical across all six ecosystem repositories:
// the versioned kit under src/ds/ (pinned by src/ds/MANIFEST.json), the shared
// ecosystem-layout.css, and (in the studio apps) studio.css. These assertions are the
// single source of truth for this repository; an unauthorized local edit to any shared
// asset makes this test fail. When a shared asset legitimately changes, update the kit
// MANIFEST (via `npm run ds:sync`) and/or the SHA constants below in every repository,
// and docs/ECOSYSTEM_LAYOUT.md in SOC-VIRTUAL-ACADEMY.
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');

const ECOSYSTEM_LAYOUT_SHA256 = 'f730abcc40b9dc27898d00fb33115f5d9c252c4bcdff07a3bfdddaa4d5b9ec32';
const STUDIO_SHA256 = 'e0ab6c7bced8c4aa533c22ed9709e48ce45c1cbfe3d2dc7aa8aba2fbe6ed0ada';
function sha256(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

describe('ecosystem design-system conformance', () => {
  it('kit files match src/ds/MANIFEST.json', () => {
    const manifest = JSON.parse(readFileSync(join(repoRoot, 'src', 'ds', 'MANIFEST.json'), 'utf8')) as {
      files: Record<string, string>;
    };
    const entries = Object.entries(manifest.files);
    expect(entries.length).toBeGreaterThan(0);
    for (const [rel, expected] of entries) {
      expect(sha256(join(repoRoot, rel)), rel).toBe(expected);
    }
  });

  it('ecosystem-layout.css matches the canonical shared sheet', () => {
    expect(sha256(join(repoRoot, 'src', 'ecosystem-layout.css'))).toBe(ECOSYSTEM_LAYOUT_SHA256);
  });

  it('studio.css matches the canonical shared sheet', () => {
    expect(sha256(join(repoRoot, 'src', 'studio.css'))).toBe(STUDIO_SHA256);
  });
});
