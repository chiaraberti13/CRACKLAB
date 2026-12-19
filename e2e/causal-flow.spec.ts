import { expect, test } from '@playwright/test';

test('portal trace is inspectable by keyboard, follows the real challenge and resets at mobile width', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/laboratori/portale-accessi/');
  const trace = page.getByRole('region', { name: 'Flusso causale' });
  await expect(trace.getByText('Fase attuale: 1 / 3 — Identità')).toBeVisible();
  const outcome = trace.getByRole('button', { name: /Decisione e sessione/ });
  await outcome.focus();
  await page.keyboard.press('Enter');
  await expect(outcome).toHaveAttribute('aria-pressed', 'true');
  await expect(trace.getByText(/Conferma la richiesta/)).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continua' }).click();
  await expect(trace.getByText('Fase attuale: 2 / 3 — Verifica del fattore')).toBeVisible();
  await page.getByRole('button', { name: 'Avvia l’accesso' }).click();
  await expect(trace.getByText('Fase attuale: 3 / 3 — Decisione e sessione')).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByRole('button', { name: 'Reimposta', exact: true }).click();
  await expect(trace.getByText('Fase attuale: 1 / 3 — Identità')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('federated flow distinguishes token inspection, learner decision and revealed feedback', async ({ page }) => {
  await page.goto('/laboratori/accesso-federato/');
  const trace = page.getByRole('region', { name: 'Flusso causale' });
  await expect(trace.getByText('Fase attuale: 2 / 4 — Token e claim')).toBeVisible();
  await trace.getByRole('button', { name: /Esito/ }).click();
  await expect(trace.getByText(/disponibile dopo il confronto/)).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByRole('button', { name: 'Accetta l’accesso' }).click();
  await expect(trace.getByText('Fase attuale: 3 / 4 — Controlli del servizio')).toBeVisible();
  await page.getByRole('button', { name: 'Confronta' }).click();
  await expect(trace.getByText('Fase attuale: 4 / 4 — Esito')).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByRole('button', { name: 'Azzera', exact: true }).click();
  await expect(trace.getByText('Fase attuale: 2 / 4 — Token e claim')).toBeVisible();
});

test('vault assessment advances on change only and clears on reset', async ({ page }) => {
  await page.goto('/laboratori/vault-password/');
  const trace = page.getByRole('region', { name: 'Flusso causale' });
  await expect(trace.getByText('Fase attuale: 1 / 3 — Voce selezionata')).toBeVisible();
  await trace.getByRole('button', { name: /Contromisura/ }).click();
  await expect(trace.getByText('Fase attuale: 1 / 3 — Voce selezionata')).toBeVisible();
  await page.getByRole('button', { name: 'Genera una password forte' }).click();
  await expect(trace.getByText('Fase attuale: 3 / 3 — Nuova valutazione')).toBeVisible();
  await page.getByRole('button', { name: 'Reimposta il vault', exact: true }).click();
  await expect(trace.getByText('Fase attuale: 1 / 3 — Voce selezionata')).toBeVisible();
});

test('conditional access identifies policy evaluation without disclosing the result early', async ({ page }) => {
  await page.goto('/laboratori/accesso-condizionale/');
  const trace = page.getByRole('region', { name: 'Flusso causale' });
  await expect(trace.getByText('Fase attuale: 1 / 3 — Segnali di accesso')).toBeVisible();
  await trace.getByRole('button', { name: /Decisione/ }).click();
  await expect(trace.getByText(/Avvia il What If/)).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByRole('button', { name: 'Simula l’accesso (What If)' }).click();
  await expect(trace.getByText('Fase attuale: 3 / 3 — Decisione')).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByRole('button', { name: 'Reimposta', exact: true }).click();
  await expect(trace.getByText('Fase attuale: 1 / 3 — Segnali di accesso')).toBeVisible();
});
