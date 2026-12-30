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

const ECOSYSTEM_LAYOUT_SHA256 = 'fde72861edbf4e320992529bec17e74b9e6f8e639235f5a3b3abeb6c07057d95';
const STUDIO_SHA256 = '9df7b611ee5edce4721c5ccf7669290b3ec0df1ec5023eeeb9009b79cbe9a9d0';
function sha256(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

describe('ecosystem design-system conformance', () => {
  it('approved HTML design reference matches the cross-repository canonical file', () => {
    expect(sha256(join(repoRoot, 'docs', 'CYBERSECURITY-ECOSYSTEM-PROTOTIPO-COMPLETO.html'))).toBe(
      '3b8e1fe0a0014fdf64da3c1ff4068d4537737781d9dfb2bb220b833e59e2fc33'
    );
  });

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
