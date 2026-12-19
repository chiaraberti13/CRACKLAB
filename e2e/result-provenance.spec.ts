import { expect, test } from '@playwright/test';

test('scenario estimates and local measurements have distinct provenance and visible units', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByText('Stima di scenario', { exact: true })).toBeVisible();
  const time = page.getByRole('group', { name: 'Tempo relativo' });
  await expect(time.getByText('derivato', { exact: true })).toHaveCount(4);
  await expect(time.getByText('misurato', { exact: true })).toHaveCount(0);
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
  await page.goto('/strumenti/');
  await expect(page.getByText('Misura locale', { exact: true })).toBeVisible();
  const lab = page.getByRole('region', { name: /costo reale su questo dispositivo/ });
  await lab.getByRole('combobox').first().selectOption('md5');
  await lab.getByRole('button', { name: 'Misura', exact: true }).click();
  const chart = page.getByRole('figure', { name: 'Tempi di verifica misurati (ms)' });
  await expect(chart).toBeVisible({ timeout: 30_000 });
  await expect(chart).toContainText('ms');
  await expect(chart).toContainText('misurato');
  await expect(chart.locator('.bar-fill')).toHaveCount(1);
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
});
