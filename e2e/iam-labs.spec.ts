import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end coverage for the SIEM correlation and federated sign-in labs. Both are
 * synthetic simulations: no external request may leave the page, and the interactive
 * mock-ups must have no WCAG A/AA violations in either theme at narrow and wide widths.
 */

const SPRAYING_SOURCE = '198.51.100.23';
const labs = [
  { slug: 'correlazione-siem', heading: 'Correlazione eventi SIEM' },
  { slug: 'accesso-federato', heading: 'Ispezione accesso federato (SSO)' }
];

async function trackExternalRequests(page: Page): Promise<string[]> {
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.hostname !== '127.0.0.1' && !url.protocol.startsWith('data')) external.push(request.url());
  });
  return external;
}

test.describe('SIEM correlation lab', () => {
  test('pick a source, compare with the engine and reset; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/correlazione-siem/');
    await expect(page.getByRole('heading', { name: labs[0]!.heading })).toBeVisible();
    const compare = page.getByRole('button', { name: 'Confronta' });
    await expect(compare).toBeDisabled();
    await page.getByRole('button', { name: SPRAYING_SOURCE }).click();
    await compare.click();
    await expect(page.getByRole('status')).toContainText('coincide con la sorgente');
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByRole('status')).toHaveCount(0);
    expect(external).toEqual([]);
  });

  test('a wrong pick is flagged as a mismatch, not hidden', async ({ page }) => {
    await page.goto('/laboratori/correlazione-siem/');
    await page.getByRole('button', { name: '192.0.2.10' }).click();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByRole('status')).toContainText('differisce da quella del motore');
  });
});

test.describe('federated sign-in lab', () => {
  test('accepts the valid token, then rejects the wrong-audience token; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/accesso-federato/');
    await expect(page.getByRole('heading', { name: labs[1]!.heading })).toBeVisible();
    const compare = page.getByRole('button', { name: 'Confronta' });
    await expect(compare).toBeDisabled();
    await page.getByRole('button', { name: 'Accetta l’accesso' }).click();
    await compare.click();
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByRole('status')).toHaveCount(0);

    await page
      .getByRole('button', { name: /Audience errata/ })
      .first()
      .click();
    await page.getByRole('button', { name: 'Rifiuta' }).click();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByText(/Audience errata \(token destinato/).first()).toBeVisible();
    expect(external).toEqual([]);
  });
});

for (const lab of labs) {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [320, 1280]) {
      test(`${lab.slug} has no WCAG A/AA violations (${theme}, ${width}px)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/laboratori/${lab.slug}/`);
        await expect(page.getByRole('heading', { name: lab.heading })).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      });
    }
  }
}

test.describe('identity triage simulation', () => {
  test('filter, decide, compare; declaring a compromise is flagged; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/simula/identity-triage/');
    await expect(page.getByRole('heading', { name: /Triage di identità/ }).first()).toBeVisible();
    await page.getByLabel(/^Host/).selectOption('FILE-02');
    await expect(page.getByText('1 eventi · 1 falliti · 0 riusciti')).toBeVisible();
    await page.getByRole('radio', { name: 'Dichiara l’account compromesso' }).check();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'più di quanto le evidenze' })).toBeVisible();
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'evidenze' })).toHaveCount(0);
    expect(external).toEqual([]);
  });

  for (const theme of ['light', 'dark'] as const) {
    for (const width of [320, 1280]) {
      test(`identity triage has no WCAG A/AA violations after comparing (${theme}, ${width}px)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/simula/identity-triage/');
        await page.getByRole('button', { name: 'Ispeziona elevated-burst-1', exact: true }).click();
        await page.getByRole('button', { name: 'Aggiungi al taccuino' }).click();
        await page.getByRole('button', { name: 'Controlla il ruolo di marco.rossi@corp.example' }).click();
        await page.getByRole('checkbox', { name: 'Errore dell’utente' }).check();
        await page.getByRole('radio', { name: 'Verifica con l’utente e il ruolo, poi escala' }).check();
        await page.getByRole('button', { name: 'Confronta' }).click();
        await expect(page.getByText('Cosa calcola la regola')).toBeVisible();
        await expect(page.getByText(/criteri su 6 soddisfatti/)).toBeVisible();
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      });
    }
  }

  test('the event viewer marks an event close in time as not correlated', async ({ page }) => {
    await page.goto('/simula/identity-triage/');
    await page.getByRole('button', { name: 'Ispeziona elevated-burst-6' }).click();
    await expect(page.getByText('Non correlato: altro account, solo vicino nel tempo')).toBeVisible();
  });
});
