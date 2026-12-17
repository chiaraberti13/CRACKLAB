#!/usr/bin/env node
/**
 * Studio Design System — contrast gate (WCAG 2.2 AA).
 *
 * Reads src/ds/tokens.css, resolves the Dark and Light palettes and asserts the contrast of every
 * pair the components use: text >= 4.5:1, non-text UI (borders of controls, focus ring, status
 * fills, chart series) >= 3:1. Soft fills with alpha are composited over the surface they sit on.
 *
 *   node scripts/ds-contrast.mjs            check, exit 1 on any failure
 *   node scripts/ds-contrast.mjs --table    print the markdown table used by docs/DESIGN_SYSTEM.md
 *
 * Identical in every repository of the ecosystem (see docs/DESIGN_SYSTEM.md, "Sync").
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/ds/tokens.css'), 'utf8');

function block(selectorStart) {
  const start = css.indexOf(selectorStart);
  if (start < 0) throw new Error(`tokens.css: block not found: ${selectorStart}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('\n}', open);
  const vars = {};
  for (const m of css.slice(open, close).matchAll(/--ds-([a-z0-9-]+):\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

const palettes = {
  dark: block(':root,\n:root[data-theme=\'dark\']'),
  light: block(':root[data-theme=\'light\']'),
};

function parse(value) {
  const v = value.trim();
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 };
  }
  m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+))?\s*\)$/i);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  throw new Error(`Cannot parse colour: ${value}`);
}

const over = (top, bottom) => ({
  r: top.r * top.a + bottom.r * (1 - top.a),
  g: top.g * top.a + bottom.g * (1 - top.a),
  b: top.b * top.a + bottom.b * (1 - top.a),
  a: 1,
});
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** [foreground token, background token(s), minimum, label]; "x@y" composites token x over token y first. */
const SURFACES = ['canvas', 'surface', 'surface-subtle', 'surface-raised'];
const SOFT = ['info', 'success', 'warning', 'danger', 'violet'];
const pairs = [
  ...['ink', 'ink-2', 'ink-muted'].flatMap((fg) => SURFACES.map((bg) => [fg, bg, 4.5, 'text'])),
  ['on-primary', 'primary', 4.5, 'text on primary'],
  ['on-primary', 'primary-hover', 4.5, 'text on primary (hover)'],
  ...['accent', 'info', 'success', 'warning', 'danger', 'violet'].flatMap((fg) =>
    ['canvas', 'surface'].map((bg) => [fg, bg, 4.5, 'semantic ink']),
  ),
  ...SOFT.map((n) => [n, `${n}-soft@surface`, 4.5, 'semantic ink on soft fill']),
  ['accent', 'accent-soft@surface', 4.5, 'accent on soft fill'],
  ['code-ink', 'code-bg', 4.5, 'code'],
  ['code-muted', 'code-bg', 4.5, 'code muted'],
  ...['keyword', 'string', 'number', 'fn', 'comment'].map((s) => [`syn-${s}`, 'code-bg', 4.5, 'syntax']),
  ['tooltip-ink', 'tooltip-bg', 4.5, 'tooltip'],
  // Non-text (WCAG 1.4.11): control borders, focus ring, status fills, chart series.
  ...['canvas', 'surface'].map((bg) => ['stroke-strong', bg, 3, 'control border']),
  ...['canvas', 'surface'].map((bg) => ['focus', bg, 3, 'focus ring']),
  ['primary', 'surface', 3, 'primary fill'],
  ...['info', 'success', 'warning', 'danger'].map((n) => [`${n}-fill`, 'surface', 3, 'status fill']),
  ...[1, 2, 3, 4, 5, 6].map((n) => [`chart-${n}`, 'surface', 3, 'chart series']),
];

function resolve(vars, expr, surface) {
  const [name, base] = expr.split('@');
  const colour = parse(vars[name] ?? (() => { throw new Error(`Unknown token --ds-${name}`); })());
  return colour.a < 1 ? over(colour, base ? resolve(vars, base, surface) : surface) : colour;
}

const rows = [];
let failures = 0;
for (const [theme, vars] of Object.entries(palettes)) {
  const surface = parse(vars.surface);
  for (const [fg, bg, min, label] of pairs) {
    const r = ratio(resolve(vars, fg, surface), resolve(vars, bg, surface));
    const ok = r >= min;
    if (!ok) failures += 1;
    rows.push({ theme, fg, bg, min, label, r, ok });
  }
}

if (process.argv.includes('--table')) {
  console.log('| Theme | Pair | Use | Min | Ratio |\n|---|---|---|---|---|');
  for (const x of rows) console.log(`| ${x.theme} | \`${x.fg}\` on \`${x.bg}\` | ${x.label} | ${x.min}:1 | ${x.r.toFixed(2)}:1 |`);
} else {
  for (const x of rows.filter((y) => !y.ok)) console.error(`FAIL ${x.theme}: --ds-${x.fg} on --ds-${x.bg} = ${x.r.toFixed(2)}:1 (needs ${x.min}:1, ${x.label})`);
  const lowest = rows.reduce((a, b) => (a.r / a.min < b.r / b.min ? a : b));
  console.log(`ds-contrast: ${rows.length - failures}/${rows.length} pairs pass (tightest: ${lowest.theme} ${lowest.fg} on ${lowest.bg} ${lowest.r.toFixed(2)}:1, needs ${lowest.min}:1)`);
}
process.exit(failures ? 1 : 0);
