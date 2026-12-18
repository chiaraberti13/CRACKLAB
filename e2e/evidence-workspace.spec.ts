import { expect, test } from '@playwright/test';

for (const language of ['it', 'en'] as const) {
  test(`manual links to the evidence lab and timeline controls inspect only data (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: language === 'it' ? 390 : 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/guida/incident-artifacts/');
    if (language === 'en') await page.getByRole('button', { name: 'English' }).click();
    const practice = page.getByRole('region', {
      name: language === 'it' ? 'Metti in pratica il concetto' : 'Put the concept into practice'
    });
    await practice.locator('a[href="/laboratori/correlazione-siem/"]').click();
    const timeline = page.getByRole('region', { name: language === 'it' ? 'Esplora la timeline' : 'Explore timeline' });
    await timeline.getByRole('combobox').first().selectOption('192.0.2.10');
    await expect(timeline.getByText(/2 \/ 17/)).toBeVisible();
    await timeline.getByRole('button', { name: language === 'it' ? 'Evento successivo' : 'Next event' }).click();
    const detail = timeline.getByRole('region', { name: language === 'it' ? 'Dettaglio evento' : 'Event detail' });
    await expect(detail).toContainText('192.0.2.10');
    await expect(
      page.getByRole('button', { name: language === 'it' ? 'Confronta' : 'Compare', exact: true })
    ).toBeDisabled();
    await timeline.getByRole('button', { name: language === 'it' ? 'Azzera filtri' : 'Reset filters' }).click();
    await expect(detail).toHaveCount(0);
    await expect(timeline.getByText(/17 \/ 17/)).toBeVisible();
  });
}
