import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { exerciseIds } from '../src/assessment/ids';

test.describe('five-section navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('cracklab-onboarded', '1'));
  });

  test('the header exposes the five canonical sections in Italian and English', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: /Percorsi|Learning paths/ }).first();
    await expect(nav.getByRole('link')).toHaveText(['Dashboard', 'Manuale', 'Pratica', 'Glossario', 'Verifica']);
    await page.getByRole('button', { name: /English/ }).click();
    const englishNav = page.getByRole('navigation', { name: 'Learning paths' }).first();
    await expect(englishNav.getByRole('link')).toHaveText([
      'Dashboard',
      'Manual',
      'Practice',
      'Glossary',
      'Assessment'
    ]);
  });

  test('Laboratori is a hub that gathers the three hands-on areas as cards', async ({ page }) => {
    await page.goto('/pratica/');
    for (const name of ['Strumenti', 'Esperimenti', 'Simulazioni']) {
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
    }
    // Opening an area and returning via the breadcrumb lands back on the hub.
    await page.getByRole('link', { name: 'Esperimenti', exact: true }).click();
    await expect(page).toHaveURL(/\/laboratori\/$/);
    await page.getByRole('link', { name: 'Torna ai Laboratori' }).click();
    await expect(page).toHaveURL(/\/pratica\/$/);
  });

  test('legacy paths keep working as aliases of the new sections', async ({ page }) => {
    for (const [legacy, heading] of [
      ['/progetta/', /laboratorio sviluppatori|developer lab/i],
      ['/capisci/', /esperimenti|experiments|laboratori|labs/i],
      ['/studia/', /manuale|manual|guida|guide/i]
    ] as const) {
      await page.goto(legacy);
      await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
      await expect(page.locator('main')).toContainText(heading);
    }
    await page.goto('/studia/online-attacks/');
    await expect(page.getByRole('heading', { name: /Attacchi online|Online attacks/ })).toBeVisible();
    await page.goto('/guida/online-attacks/');
    await expect(page.getByRole('heading', { name: /Attacchi online|Online attacks/ })).toBeVisible();
  });

  test('marks the current section with aria-current', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/glossario/');
    const nav = page.getByRole('navigation', { name: /Percorsi|Learning paths/ }).first();
    await expect(nav.getByRole('link', { name: 'Glossario', exact: true })).toHaveAttribute('aria-current', 'page');
    // A hands-on area (labs here, reached via a legacy alias) keeps the Pratica hub current.
    await page.goto('/capisci/salt/');
    await expect(nav.getByRole('link', { name: 'Pratica', exact: true })).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('authentication event lab', () => {
  test('predict, compare with the engine and read the six-part feedback', async ({ page }) => {
    await page.goto('/laboratori/eventi-autenticazione/');
    await expect(page.getByRole('heading', { name: 'Visualizzatore di eventi di autenticazione' })).toBeVisible();
    await page.getByRole('button', { name: 'Problematico' }).click();
    await expect(page.getByRole('row')).toHaveCount(42);
    const compare = page.getByRole('button', { name: 'Confronta' });
    await expect(compare).toBeDisabled();
    await page.getByRole('button', { name: 'Simile a forza bruta su un account' }).click();
    await compare.click();
    await expect(page.getByRole('status').filter({ hasText: 'coincide' })).toBeVisible();
    await expect(page.getByText('Accessi falliti', { exact: true })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Conclusioni non giustificate.' })).toBeVisible();
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByText('Cosa calcola il motore')).toHaveCount(0);
  });

  test('a wrong prediction is corrected, not hidden', async ({ page }) => {
    await page.goto('/laboratori/eventi-autenticazione/');
    await page.getByRole('button', { name: 'Ambiguo' }).click();
    await page.getByRole('button', { name: 'Errore di un utente' }).click();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByText('differisce dalla classificazione')).toBeVisible();
    await expect(page.getByText(/Simile a password spraying \(confidenza media\)/)).toBeVisible();
  });

  test('makes no network request beyond the app itself', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.hostname !== '127.0.0.1' && !url.protocol.startsWith('data')) {
        external.push(request.url());
      }
    });
    await page.goto('/laboratori/eventi-autenticazione/');
    await page.getByRole('button', { name: 'Ambiguo' }).click();
    await page.getByRole('button', { name: 'Simile a password spraying' }).click();
    await page.getByRole('button', { name: 'Confronta' }).click();
    expect(external).toEqual([]);
  });
});

test.describe('glossary and assessment', () => {
  test('glossary: search and jump to the guide module', async ({ page }) => {
    await page.goto('/glossario/');
    await page.getByLabel('Cerca un termine').fill('Evento 4625');
    await expect(page.getByText('1 termine', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Attacchi online e difese' }).click();
    await expect(page).toHaveURL(/\/guida\/online-attacks\/$/);
  });

  test('assessment: explains every option and keeps only id, outcome and day', async ({ page }) => {
    await page.goto('/verifica/');
    const card = page.getByRole('article').first();
    await card.getByRole('radio').nth(0).check();
    await card.getByRole('button', { name: 'Rispondi' }).click();
    await expect(card.locator('.assess-why')).toHaveCount(3);
    await expect(page.getByRole('status').filter({ hasText: 'non corretta' })).toBeVisible();
    await expect(page.getByText('Esercizi con risposta errata più recente')).toBeVisible();
    const stored = await page.evaluate(() => localStorage.getItem('cracklab:prefs'));
    const { assessment } = JSON.parse(stored ?? '{}').state;
    expect(Object.keys(assessment['same-hash']).sort()).toEqual(['at', 'correct']);
    await page.reload();
    await expect(page.getByText(`1 di ${exerciseIds.length} svolti`)).toBeVisible();
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByText(`0 di ${exerciseIds.length} svolti`)).toBeVisible();
  });
});

test.describe('accessibility of the new sections', () => {
  for (const theme of ['dark', 'light'] as const) {
    for (const width of [1280, 320]) {
      test(`no WCAG A/AA violations: ${theme}, ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript((value) => localStorage.setItem('ds-theme', value), theme);
        for (const path of ['/glossario/', '/verifica/', '/laboratori/', '/laboratori/eventi-autenticazione/']) {
          await page.goto(path);
          if (path.endsWith('eventi-autenticazione/')) {
            await page.getByRole('button', { name: 'Ambiguo' }).click();
            await page.getByRole('button', { name: 'Simile a password spraying' }).click();
            await page.getByRole('button', { name: 'Confronta' }).click();
          }
          if (path === '/verifica/') {
            const card = page.getByRole('article').first();
            await card.getByRole('radio').nth(0).check();
            await card.getByRole('button', { name: 'Rispondi' }).click();
          }
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();
          expect(results.violations, path + ' ' + JSON.stringify(results.violations, null, 2)).toEqual([]);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth
          );
          expect(overflow, path + ' horizontal overflow').toBeLessThanOrEqual(1);
        }
      });
    }
  }
});
