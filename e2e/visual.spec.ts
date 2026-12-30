import { expect, test } from '@playwright/test';

/**
 * Visual regression baseline: Light/Dark × IT/EN on the main sections, desktop and mobile.
 * Opt-in and Chromium-only, because pixel output depends on the browser build and the OS:
 *   npm run test:visual          compare with the committed baseline
 *   npm run test:visual:update   regenerate it after an intentional visual change
 * A diff is a prompt to look at the change, never to silence it.
 */
test.skip(
  ({ browserName }) => browserName !== 'chromium' || !process.env.VISUAL,
  'visual baseline runs only with VISUAL=1 on Chromium'
);

const DESKTOP = ['', 'guida', 'pratica', 'glossario', 'verifica'];
const MOBILE = ['', 'pratica', 'glossario'];

for (const theme of ['dark', 'light'] as const) {
  for (const lang of ['it', 'en'] as const) {
    test.describe(`${theme} ${lang}`, () => {
      // First-visit preferences come from the browser locale and colour scheme.
      test.use({ colorScheme: theme, locale: lang === 'it' ? 'it-IT' : 'en-US' });
      for (const [size, routes] of [
        [{ width: 1280, height: 800 }, DESKTOP],
        [{ width: 390, height: 844 }, MOBILE]
      ] as const) {
        for (const route of routes) {
          const name = route || 'home';
          test(`${name} @${size.width}`, async ({ page }) => {
            await page.setViewportSize(size);
            // The kit starts in Light (approved prototype); Dark is an explicit, saved choice.
            await page.addInitScript((t) => {
              localStorage.setItem('ds-theme', t);
              // The baseline is about the page itself, not the first-visit welcome over it.
              localStorage.setItem('cracklab-onboarded', '1');
            }, theme);
            await page.goto(route ? `/${route}/` : '/');
            await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(150);
            await expect(page).toHaveScreenshot(`${theme}-${lang}-${size.width}-${name}.png`, {
              fullPage: true,
              maxDiffPixelRatio: 0.002,
              animations: 'disabled'
            });
          });
        }
      }
    });
  }
}
