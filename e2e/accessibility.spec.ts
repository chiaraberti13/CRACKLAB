import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the skip link moves keyboard navigation into the main content at narrow widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');

  const skipLink = page.getByRole('link', { name: /vai al contenuto|skip to content/i });
  await expect(skipLink).toBeAttached();
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press('Tab');
  // The first focusable control inside main is the opening "How it works" guide link.
  const firstMainControl = page
    .getByRole('region', { name: /come funziona|how it works/i })
    .getByRole('link')
    .first();
  await expect(firstMainControl).toBeFocused();
});

test('home screen has no WCAG A/AA violations', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByRole('heading', { name: /stessa password|same password/i })).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('the completed local lab result has no WCAG A/AA violations in dark mode', async ({ page }) => {
  await page.goto('/progetta/');
  await page.getByRole('combobox', { name: 'Algoritmo', exact: true }).selectOption('sha256');
  await page.getByRole('button', { name: 'Esegui il confronto reale' }).click();
  await expect(page.getByRole('link', { name: 'Esporta il report locale' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

for (const theme of ['light', 'dark'] as const) {
  for (const width of [390, 1280]) {
    test(`the Learn card index has no WCAG A/AA violations at ${width}px in ${theme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/capisci/');
      await expect(page.getByRole('heading', { name: /esperimenti guidati|guided experiments/i })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}

for (const theme of ['light', 'dark'] as const) {
  test('the optional check form has no WCAG A/AA violations in ' + theme + ' mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/hibp/');
    await page.getByLabel('Esempio inventato', { exact: true }).fill('invented accessibility example');
    const check = page.getByRole('button', { name: 'Verifica', exact: true });
    await expect(check).toBeDisabled();
    await page.getByRole('checkbox', { name: 'Acconsento alla richiesta esterna' }).check();
    await expect(check).toBeEnabled();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
