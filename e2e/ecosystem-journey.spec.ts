import { test, expect } from '@playwright/test';
import { assertCatalogCards, assertDashboardRhythm, assertStats } from '../scripts/eco-rendered';

for (const width of [355, 356, 390, 768, 1440]) {
  for (const language of ['it', 'en'] as const) {
    for (const theme of ['light', 'dark']) {
      test(`ecosystem journey ${width} ${language} ${theme}`, async ({ page }) => {
        const it = language === 'it';
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
          ({ language, theme }) => {
            localStorage.setItem('cracklab-onboarded', '1');
            localStorage.setItem('ds-theme', theme);
            localStorage.setItem(
              'cracklab:prefs',
              JSON.stringify({
                version: 1,
                state: {
                  language,
                  scenario: 'central',
                  assessment: { 'same-hash': { correct: true, at: '2026-12-29' } }
                }
              })
            );
          },
          { language, theme }
        );
        const fit = async () => {
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        };
        await page.goto('/');
        const tiles = page.locator('.studio .eco-dashboard-grid > a');
        await expect(tiles).toHaveCount(4);
        await assertDashboardRhythm(page, width);
        await expect(tiles.nth(1)).toHaveAttribute('href', '/pratica/');
        await expect(tiles.nth(2)).toHaveAttribute('href', '/glossario/');
        await expect(page.locator('.eco-progress-panel .eco-stat strong').first()).toHaveText('1/17');
        await expect(page.locator('.studio .mission-row a').first()).toHaveAttribute(
          'href',
          '/laboratori/same-password/'
        );
        await fit();
        await tiles.first().click();
        await assertCatalogCards(page, '.eco-manual-grid .eco-manual-card', width);
        await assertStats(page, width);
        const manualQuery = page.getByRole('searchbox', { name: it ? 'Cerca nel manuale' : 'Search the manual' });
        await manualQuery.fill('salt');
        await expect(page.locator('.eco-manual-grid a').first()).toBeVisible();
        await page.locator('.eco-manual-grid a').first().click();
        await page
          .getByRole('navigation', { name: it ? 'In questa pagina' : 'On this page' })
          .getByRole('button', { name: it ? 'Teoria' : 'Theory' })
          .click();
        await expect(page.locator('#study-theory')).toBeFocused();
        await fit();
        await page.goto('/pratica/');
        const open = page.getByRole('link', { name: it ? 'Apri attività' : 'Open activity' });
        await expect(open).toHaveAttribute('href', '/laboratori/same-password/');
        const search = page.getByRole('searchbox', { name: it ? 'Cerca attività' : 'Search activities' });
        const level = page.getByRole('combobox', { name: it ? 'Livello' : 'Level' });
        await search.fill('zzzz-unmatched');
        await expect(page.locator('.eco-grid a')).toHaveCount(0);
        await page.getByRole('button', { name: it ? 'Azzera filtri' : 'Reset filters' }).click();
        const all = await page.locator('.eco-grid a').count();
        expect(all).toBeGreaterThan(10);
        await assertCatalogCards(page, '.eco-practice-grid .eco-card', width);
        await assertStats(page, width);
        await level.selectOption('advanced');
        expect(await page.locator('.eco-grid a').count()).toBeLessThan(all);
        await fit();
        await open.click();
        await expect(page).toHaveURL(/laboratori\/same-password\/$/);
        await expect(page.locator('main a[href="/pratica/"]').first()).toBeVisible();
        await page.locator('main a[href="/pratica/"]').first().click();
        await expect(page).toHaveURL(/pratica\/$/);
        expect(errors).toEqual([]);
      });
    }
  }
}
