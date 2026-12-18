import { expect, test } from '@playwright/test';
import { labs } from '../src/labs/catalog';

for (const language of ['it', 'en'] as const) {
  test(`all specialist labs are discoverable from the practice hub (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: language === 'it' ? 390 : 1440, height: 900 });
    await page.goto('/');
    if (language === 'en') await page.getByRole('button', { name: 'English' }).click();
    await page
      .locator('main')
      .getByRole('link', { name: language === 'it' ? /Laboratori/ : /Labs/ })
      .first()
      .click();
    await page.getByRole('link', { name: language === 'it' ? 'Esperimenti' : 'Experiments', exact: true }).click();
    const specialist = page.getByRole('region', {
      name: language === 'it' ? 'Laboratori specialistici' : 'Specialist labs'
    });
    await expect(specialist.getByRole('link')).toHaveCount(labs.length);
    for (const lab of labs) {
      await expect(specialist.locator(`a[href="/laboratori/${lab.slug}/"]`)).toBeVisible();
    }
    await specialist.getByRole('searchbox').fill('MFA');
    await expect(specialist.getByRole('link')).toHaveCount(1);
    await specialist.getByRole('link').click();
    await expect(
      page.getByRole('heading', { name: language === 'it' ? 'Richieste di approvazione MFA' : 'MFA approval requests' })
    ).toBeVisible();
    await page.goBack();
    await expect(specialist).toBeVisible();
  });
}
