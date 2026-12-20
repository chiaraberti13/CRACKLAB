import { expect, test } from '@playwright/test';
import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { preview } from 'vite';
import { promisify } from 'node:util';

const run = promisify(execFile);

async function createDeployment(parent: string, version: string) {
  const root = join(parent, version);
  const dist = join(root, 'dist');
  await cp(resolve('dist'), dist, { recursive: true });
  await mkdir(join(root, 'scripts'));
  await mkdir(join(root, 'src', 'labs'), { recursive: true });
  await mkdir(join(root, 'src', 'lessons'), { recursive: true });
  await mkdir(join(root, 'src', 'sim'), { recursive: true });
  await mkdir(join(root, 'src', 'study'), { recursive: true });
  await cp('scripts/static-pages.mjs', join(root, 'scripts', 'static-pages.mjs'));
  await cp('src/labs/catalog.ts', join(root, 'src', 'labs', 'catalog.ts'));
  await cp('src/lessons/catalog.ts', join(root, 'src', 'lessons', 'catalog.ts'));
  // static-pages also pre-renders the simulation and study routes; their type-only
  // imports (store, probes, ScenarioId, GlossaryId) are erased by
  // --experimental-strip-types, so only the catalog modules themselves have to
  // travel with the fixture.
  await cp('src/sim/catalog.ts', join(root, 'src', 'sim', 'catalog.ts'));
  await cp('src/study/catalog.ts', join(root, 'src', 'study', 'catalog.ts'));
  const index = join(dist, 'index.html');
  const shell = await readFile(index, 'utf8');
  await writeFile(index, shell.replace('<html ', '<html data-fixture-version="' + version + '" '));
  await run(process.execPath, ['--experimental-strip-types', join(root, 'scripts', 'static-pages.mjs')]);
  return dist;
}

test('the offline cache follows a local rollout and rollback on the same origin', async ({ context }) => {
  const fixtures = await mkdtemp(join(tmpdir(), 'cracklab-offline-rollout-'));
  try {
    const [first, second] = await Promise.all([createDeployment(fixtures, 'A'), createDeployment(fixtures, 'B')]);
    const active = join(fixtures, 'active');
    await cp(first, active, { recursive: true });
    // Use an isolated origin shared by both fixtures, without running a second build pipeline.
    const previewConfig = {
      configFile: false as const,
      build: { outDir: active },
      preview: { host: '127.0.0.1', port: 0, strictPort: true, headers: { 'Cache-Control': 'no-store' } }
    };
    const server = await preview(previewConfig);
    try {
      const address = server.httpServer.address();
      if (!address || typeof address === 'string') throw new Error('Fixture origin did not start');
      const origin = 'http://127.0.0.1:' + address.port;
      let tab = await context.newPage();
      await tab.goto(origin);
      await tab.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
      for (const [index, version] of ['A', 'B', 'A'].entries()) {
        if (index > 0) {
          // Vite serves the active deployment from a stable directory on a stable origin.
          await cp(version === 'B' ? second : first, active, { recursive: true });
          await tab.evaluate(async () => (await navigator.serviceWorker.ready).update());
          await tab.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.waiting != null);
          await tab.close();
          // Wait for the new worker to activate and delete the previous cache
          // before opening another controlled client.
          await expect
            .poll(async () => {
              const worker = context.serviceWorkers().at(-1);
              return worker
                ?.evaluate(async () => {
                  const keys = (await caches.keys()).filter((key) => key.startsWith('cracklab-static-'));
                  if (keys.length !== 1) return '';
                  const home = await (await caches.open(keys[0])).match('/index.html');
                  return (await home?.text())?.match(/data-fixture-version="([^"]+)"/)?.[1];
                })
                .catch(() => '');
            })
            .toBe(version);
          tab = await context.newPage();
          await tab.goto(origin);
          await tab.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
        }

        await context.setOffline(true);
        await tab.goto(origin);
        await expect(tab.locator('html')).toHaveAttribute('data-fixture-version', version);
        await tab.goto(origin + '/capisci/salt/');
        await expect(tab.locator('html')).toHaveAttribute('data-fixture-version', version);
        await expect(tab.getByRole('button', { name: 'Mostra l’esperimento' })).toBeVisible();
        await context.setOffline(false);
      }
      await tab.close();
    } finally {
      await context.setOffline(false);
      await server.close();
    }
  } finally {
    await rm(fixtures, { recursive: true, force: true });
  }
});
