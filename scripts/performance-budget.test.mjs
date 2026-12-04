import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entryGzipBytes, evaluateBudget, routeChunks, staticChunks } from './performance-budget.mjs';

test('evaluateBudget passes at or under the limit and fails above it', () => {
  assert.equal(evaluateBudget(100, 100).ok, true);
  assert.equal(evaluateBudget(101, 100).ok, false);
  assert.equal(evaluateBudget(50, 100).ok, true);
});

test('entryGzipBytes requires an entry chunk in the manifest', () => {
  assert.throws(() => entryGzipBytes('/tmp', { 'x.js': { file: 'x.js', isEntry: false } }), /entry chunk/);
});

test('routeChunks requires the learning, design, breach, simulate and study routes to stay lazy', () => {
  const routes = Object.fromEntries(
    ['BreachCheck', 'Design', 'Learn', 'Simulate', 'Study'].map((name) => [
      `src/components/${name}.tsx`,
      { isDynamicEntry: true, file: `assets/${name}.js` }
    ])
  );
  const initial = new Set(['assets/index.js']);
  routes['src/components/Design.tsx'].imports = ['index', 'shared'];
  routes.index = { file: 'assets/index.js' };
  routes.shared = { file: 'assets/shared.js', imports: ['index'] };
  assert.deepEqual(routeChunks(routes, initial), [
    { file: 'assets/BreachCheck.js', files: ['assets/BreachCheck.js'] },
    { file: 'assets/Design.js', files: ['assets/Design.js', 'assets/shared.js'] },
    { file: 'assets/Learn.js', files: ['assets/Learn.js'] },
    { file: 'assets/Simulate.js', files: ['assets/Simulate.js'] },
    { file: 'assets/Study.js', files: ['assets/Study.js'] }
  ]);
  delete routes['src/components/Design.tsx'];
  assert.throws(() => routeChunks(routes, initial), /Expected a lazy route chunk for src\/components\/Design.tsx/);
});

test('staticChunks counts shared imports once and excludes lazy imports', () => {
  const manifest = {
    entry: { file: 'entry.js', imports: ['vendor', 'feature'], dynamicImports: ['lazy'] },
    vendor: { file: 'vendor.js' },
    feature: { file: 'feature.js', imports: ['vendor'] },
    lazy: { file: 'lazy.js' }
  };
  assert.deepEqual([...staticChunks(manifest, 'entry')], ['entry.js', 'vendor.js', 'feature.js']);
});
