import { expect, test } from '@playwright/test';

test('loads with a single main heading and the tagline', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('CrackLab');
  await expect(page.getByText(/non predice quando|does(n.t| not) predict/i)).toBeVisible();
});

test('a preloaded example produces the four-algorithm comparison', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByRole('heading', { name: /stessa password|same password/i })).toBeVisible();
  for (const algorithm of ['MD5', 'SHA-256', 'bcrypt', 'Argon2id']) {
    await expect(page.getByRole('rowheader', { name: algorithm })).toBeVisible();
  }
  // The provenance legend explains the measured/derived/assumption badges.
  await expect(page.getByText(/ogni cifra dichiara la sua origine|every figure declares its origin/i)).toBeVisible();
});

test('the home guides a first-time visitor to a path and an example', async ({ page }) => {
  await page.goto('/');
  // The plain-language "How it works" guide frames the three paths up front.
  const guide = page.getByRole('region', { name: /come funziona|how it works/i });
  await expect(guide).toBeVisible();
  await expect(guide.getByText(/prova un esempio|try an example/i)).toBeVisible();
  // Before any sample, an empty-state hint tells the visitor what to do.
  const hint = page.getByText(/scegli un esempio qui sopra|pick an example above/i);
  await expect(hint).toBeVisible();
  // Choosing an example replaces the hint with the real comparison.
  await page.getByRole('button', { name: /debole|weak/i }).click();
  await expect(page.getByRole('heading', { name: /stessa password|same password/i })).toBeVisible();
  await expect(hint).toHaveCount(0);
});

test('the language toggle switches the interface', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByText(/it does(n.t| not) predict/i)).toBeVisible();
  await expect(page).toHaveTitle('CrackLab — credential attack simulator');
  await page.getByRole('link', { name: 'Design', exact: true }).click();
  await expect(page).toHaveTitle('Developer lab · CrackLab');
  await page.getByRole('button', { name: 'Italiano' }).click();
  // On a sub-page the home tagline is gone; the section heading reflects the language.
  await expect(page.getByRole('heading', { name: /laboratorio sviluppatori/i })).toBeVisible();
  await expect(page).toHaveTitle('Laboratorio sviluppatori · CrackLab');
});

test('sub-pages drop the repeated hero and lead with the section heading', async ({ page }) => {
  await page.goto('/simula/');
  // The home hero tagline is not repeated on a sub-page.
  await expect(page.getByText(/non predice quando|does(n.t| not) predict/i)).toHaveCount(0);
  // The visible main heading is the section's own title, not the repeated app name.
  await expect(page.getByRole('heading', { name: /simulazioni pratiche|practice simulations/i })).toBeVisible();
  // A single page-level <h1> still names the page for assistive tech, and it is
  // the section name rather than the repeated hero.
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(/^Simula · CrackLab$/);
});

test('benchmark details follow the scenario and work on a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /debole|weak/i }).click();
  const row = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Argon2id' }) });
  await row.locator('summary').click();
  await expect(row.locator('details')).toHaveAttribute('open', '');
  await expect(row).toContainText('m=19MiB');
  await expect(row).toContainText('2026-10-30');
  await expect(row).toContainText(/Non è una misurazione locale|not a local measurement/);
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
});

test('the developer lab really runs the KDFs locally on a synthetic input', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Progetta', exact: true }).click();
  await page.getByRole('button', { name: /esegui il confronto reale|run the real comparison/i }).click();
  await expect(page.getByText(/il kdf più lento costa|slowest kdf costs/i)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/Argon2id: /)).toBeVisible();
});
