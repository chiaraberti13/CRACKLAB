#!/usr/bin/env node
/**
 * Studio Design System — kit integrity and sync (identical in every repository).
 *
 * The kit is a verbatim, versioned copy: src/ds/* and public/ds-theme-init.js. The canonical
 * source is COMPTIA-SECURITY-SY0-701; the other repositories must never edit their copy.
 *
 *   node scripts/ds-sync.mjs check              verify the copy against src/ds/MANIFEST.json (exit 1 on drift)
 *   node scripts/ds-sync.mjs manifest           regenerate MANIFEST.json (canonical repository only)
 *   node scripts/ds-sync.mjs pull <canonical>   copy the kit from a checkout of the canonical repository
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const KIT_DIR = 'src/ds';
const EXTRA = ['public/ds-theme-init.js'];
const MANIFEST = join(root, KIT_DIR, 'MANIFEST.json');
const VERSION = '2.0.0';

const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const kitFiles = (base) =>
  [...readdirSync(join(base, KIT_DIR)).filter((f) => f !== 'MANIFEST.json').map((f) => `${KIT_DIR}/${f}`), ...EXTRA].sort();

function build(base) {
  const files = {};
  for (const f of kitFiles(base)) files[f] = sha(join(base, f));
  return { name: 'studio-design-system', version: VERSION, canonical: 'chiaraberti13/COMPTIA-SECURITY-SY0-701', files };
}

const [cmd = 'check', arg] = process.argv.slice(2);

if (cmd === 'manifest') {
  writeFileSync(MANIFEST, `${JSON.stringify(build(root), null, 2)}\n`);
  console.log(`ds-sync: wrote ${KIT_DIR}/MANIFEST.json (${Object.keys(build(root).files).length} files, v${VERSION})`);
} else if (cmd === 'pull') {
  if (!arg) throw new Error('usage: ds-sync.mjs pull <path-to-canonical-checkout>');
  const src = resolve(arg);
  if (resolve(src) === root) throw new Error('refusing to pull from itself');
  for (const f of kitFiles(src).concat(`${KIT_DIR}/MANIFEST.json`)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    copyFileSync(join(src, f), join(root, f));
  }
  console.log(`ds-sync: kit copied from ${src}`);
  process.argv[2] = 'check';
  await import(`${import.meta.url}?verify`);
} else {
  if (!existsSync(MANIFEST)) {
    console.error('ds-sync: MANIFEST.json missing');
    process.exit(1);
  }
  const expected = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const actual = build(root).files;
  const problems = [];
  for (const [f, hash] of Object.entries(expected.files)) {
    if (!(f in actual)) problems.push(`missing  ${f}`);
    else if (actual[f] !== hash) problems.push(`drifted  ${f}`);
  }
  for (const f of Object.keys(actual)) if (!(f in expected.files)) problems.push(`unlisted ${f}`);
  if (problems.length) {
    console.error(`ds-sync: the design-system kit differs from MANIFEST.json (v${expected.version}):\n  ${problems.join('\n  ')}`);
    console.error('Edit the kit only in the canonical repository, then run: npm run ds:sync -- <path-to-canonical>');
    process.exit(1);
  }
  console.log(`ds-sync: kit v${expected.version} intact (${Object.keys(actual).length} files)`);
}
