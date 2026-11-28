import { expect, test } from '@playwright/test';

/**
 * First-visit preference detection. CrackLab seeds the interface language from the
 * browser's languages and the theme from the OS colour scheme when the visitor has
 * no stored choice yet; a persisted choice always overrides the detection.
 */

test.describe('an English browser in light mode on the first visit', () => {
  test.use({ locale: 'en-US', colorScheme: 'light' });

  test('opens in English with the light theme', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByText(/it does(n.t| not) predict/i)).toBeVisible();
    // The toggle offers the other language, confirming English is the active one.
    await expect(page.getByRole('button', { name: 'Italiano' })).toBeVisible();
  });
});

test.describe('an Italian browser in dark mode on the first visit', () => {
  test.use({ locale: 'it-IT', colorScheme: 'dark' });

  test('opens in Italian with the dark theme', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByText(/non predice quando/i)).toBeVisible();
  });
});

test.describe('a stored preference', () => {
  test.use({ locale: 'en-US', colorScheme: 'light' });

  test('overrides the detected language and theme', async ({ page }) => {
    // Seed an explicit Italian + dark choice before the app boots, in a browser
    // whose own preferences would otherwise resolve to English + light.
    await page.addInitScript(() => {
      localStorage.setItem(
        'cracklab:prefs',
        JSON.stringify({ state: { language: 'it', theme: 'dark', scenario: 'central' }, version: 1 })
      );
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByText(/non predice quando/i)).toBeVisible();
  });
});
