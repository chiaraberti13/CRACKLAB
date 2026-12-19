import { expect, test } from '@playwright/test';
import { exerciseIds } from '../src/assessment/ids';

test('focused assessment shows one exercise and keeps prior feedback during navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/verifica/');
  await expect(page.getByRole('article')).toHaveCount(1);
  const first = page.getByRole('article');
  await first.getByRole('radio').first().check();
  await first.getByRole('button', { name: 'Rispondi' }).click();
  await expect(first.locator('.assess-why')).toHaveCount(3);
  await page.getByRole('button', { name: 'Successivo', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article').locator('.assess-why')).toHaveCount(0);
  await page.getByRole('button', { name: 'Precedente', exact: true }).click();
  await expect(page.getByRole('article').locator('.assess-why')).toHaveCount(3);
  await page.getByRole('button', { name: 'Indice completo' }).click();
  await expect(page.getByRole('article')).toHaveCount(exerciseIds.length);
  await page.getByRole('button', { name: 'Un esercizio' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
});
