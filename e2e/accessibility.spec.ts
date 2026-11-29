import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the skip link moves keyboard navigation into the main content at narrow widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');

  const skipLink = page.getByRole('link', { name: /vai al contenuto|skip to content/i });
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press('Tab');
  await expect(page.getByLabel(/password di prova|sample password/i)).toBeFocused();
});

test('home screen has no WCAG A/AA violations', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByRole('heading', { name: /stessa password|same password/i })).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
