import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// A small, common phone width. Everything must fit with no horizontal page scroll.
test.use({ viewport: { width: 375, height: 667 } });

async function expectNoHorizontalScroll(page: import('@playwright/test').Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  // Allow a sub-pixel rounding margin only.
  expect(overflow).toBeLessThanOrEqual(1);
}

test('Try screen fits a phone and the comparison stacks into cards', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByRole('heading', { name: /stessa password|same password/i })).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('Design (KDF lab) screen fits a phone', async ({ page }) => {
  await page.goto('/progetta/');
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('a guided lesson fits a phone', async ({ page }) => {
  await page.goto('/capisci/salt/');
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('the hamburger menu reveals navigation in a drawer on a phone', async ({ page }) => {
  await page.goto('/');
  const menuButton = page.locator('[data-ds="menu-button"]');
  await expect(menuButton).toBeVisible();
  const box = await menuButton.boundingBox();
  // Shared header standard: every header control is 36 px (WCAG 2.2 AA minimum is 24 px).
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(36);
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(36);
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeHidden();
  await menuButton.press('Enter');
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('button', { name: /chiudi|close/i })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(drawer.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(menuButton).toBeFocused();
  await menuButton.press('Enter');
  // "Laboratori" is the hub that gathers the hands-on areas; it opens the hub page.
  await drawer.getByRole('link', { name: /laboratori|labs/i }).click();
  await expect(page).toHaveURL(/\/pratica\//);
});

test('no WCAG A/AA violations at phone width', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByRole('heading', { name: /stessa password|same password/i })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
