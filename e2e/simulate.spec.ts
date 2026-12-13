import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { scenarioIds, scenarios, simulateUi } from '../src/sim/catalog';

const ui = simulateUi.it;

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

async function axeClean(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

test('the index lists every simulation and both filters narrow the set', async ({ page }) => {
  await page.goto('/simula/');
  await expect(page.getByRole('heading', { name: ui.title })).toBeVisible();
  await expect(page).toHaveTitle(ui.title + ' · CrackLab');
  await expect(page.getByText(ui.count(scenarioIds.length), { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(scenarioIds.length);

  // Difficulty filter: two scenarios are "Base".
  await page.getByRole('button', { name: ui.difficulty.base, exact: true }).click();
  await expect(page.getByText(ui.count(2), { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(2);

  // Combine with a type filter: only one Base scenario is "Offline cracking".
  await page.getByRole('button', { name: ui.type.cracking, exact: true }).click();
  await expect(page.getByText(ui.count(1), { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: scenarios.it['stolen-forum-db'].title })).toBeVisible();
});

test('a scenario drives a live probe and scores a verdict with the four fields', async ({ page }) => {
  await page.goto('/simula/sso-failed-logins/');
  await expect(page).toHaveTitle(scenarios.it['sso-failed-logins'].title + ' · CrackLab');
  await expect(page.getByText(ui.simulatedBanner)).toBeVisible();

  // Live probe: spraying under per-account lockout blocks nothing.
  await page.getByRole('combobox', { name: ui.probe.logLog }).selectOption('spraying');
  await page.getByRole('combobox', { name: ui.probe.logControl }).selectOption('lockout');
  await expect(page.getByText(ui.probe.logRows.blocked).locator('..')).toContainText('0');

  // Correlation turns the cross-account signal on.
  await page.getByRole('combobox', { name: ui.probe.logControl }).selectOption('correlate');
  await expect(page.getByText(ui.probe.logRows.detected).locator('..')).toContainText(ui.probe.yes);

  // Judge the first (sound) claim: a wrong pick is flagged, the right one is accepted.
  const cases = page.getByRole('region', { name: ui.casesTitle });
  const firstCase = cases.getByRole('article').first();
  await firstCase.getByRole('button', { name: ui.verdict.risky, exact: true }).click();
  await expect(firstCase.getByText(ui.pickWrong(ui.verdict.sound))).toBeVisible();
  await firstCase.getByRole('button', { name: ui.verdict.sound, exact: true }).click();
  await expect(firstCase.getByText(ui.pickCorrect, { exact: true })).toBeVisible();
  for (const label of [ui.observe, ui.meaning, ui.cannot, ui.action]) {
    await expect(firstCase.getByText(label, { exact: true })).toBeVisible();
  }
});

test('the info note closes on Escape and on an outside click', async ({ page }) => {
  await page.goto('/simula/stolen-forum-db/');
  const note = page.getByText(ui.provenance);
  const trigger = page.getByRole('button', { name: ui.info, exact: true });

  await trigger.click();
  await expect(note).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(note).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(note).toBeVisible();
  await page.getByRole('heading', { name: scenarios.it['stolen-forum-db'].title }).click();
  await expect(note).toHaveCount(0);
});

test('the language toggle switches the simulate path', async ({ page }) => {
  await page.goto('/simula/');
  await expect(page.getByRole('heading', { name: simulateUi.it.title })).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: simulateUi.en.title })).toBeVisible();
  await page.getByRole('link', { name: scenarios.en['pwned-example'].title }).click();
  await expect(page).toHaveURL(/\/simula\/pwned-example\/$/);
  await expect(page).toHaveTitle(scenarios.en['pwned-example'].title + ' · CrackLab');
});

test('the inert artifact scenario exposes no live link or command', async ({ page }) => {
  await page.goto('/simula/incident-artifacts/');
  // The command is plain text inside a <pre>, never an anchor or a runnable control.
  await expect(page.getByText('hashcat -m 0')).toBeVisible();
  // Inside the scenario content, the only anchors are internal navigation ones,
  // all same-origin (the global footer's source/licence links are app chrome).
  const externalHosts = await page.evaluate(() =>
    [...document.querySelectorAll('main a[href]')]
      .map((a) => new URL((a as HTMLAnchorElement).href).host)
      .filter((host) => host !== location.host)
  );
  expect(externalHosts).toEqual([]);
});

test('the command builder assembles flags live and shows a simulated, inert status', async ({ page }) => {
  await page.goto('/simula/incident-artifacts/');
  const command = page.locator('pre code');
  await expect(command).toContainText('hashcat -m 0 -a 0');

  // Selecting bcrypt and the mask attack rewrites the command; -O adds the flag.
  await page.getByRole('combobox', { name: ui.probe.cmdHashMode }).selectOption('3200');
  await page.getByRole('combobox', { name: ui.probe.cmdAttackMode }).selectOption('3');
  await expect(command).toContainText('hashcat -m 3200 -a 3');
  await expect(command).toContainText('?u?l?l?l?l?d?d?d?d');
  await page.getByRole('checkbox', { name: ui.probe.cmdOptimized }).check();
  await expect(command).toContainText(' -O ');

  // The simulated output appears only on request and is labelled illustrative; nothing runs.
  await expect(page.getByText(ui.probe.cmdOutputTitle)).toHaveCount(0);
  await page.getByRole('button', { name: ui.probe.cmdRun }).click();
  await expect(page.getByText(ui.probe.cmdOutputTitle)).toBeVisible();
  await expect(page.getByText(ui.probe.cmdRows.recovered).locator('..')).toContainText('(illustrativo)');

  // Still no runnable control or external link inside the scenario content
  // (the global footer's source/licence links are app chrome, not the artifact).
  const externalHosts = await page.evaluate(() =>
    [...document.querySelectorAll('main a[href]')]
      .map((a) => new URL((a as HTMLAnchorElement).href).host)
      .filter((host) => host !== location.host)
  );
  expect(externalHosts).toEqual([]);
});

test('the log inspector filters synthetic entries and surfaces the spraying signal', async ({ page }) => {
  await page.goto('/simula/sso-failed-logins/');
  const inspector = page.getByRole('region', { name: ui.probe.inspectorTitle });
  await expect(inspector).toBeVisible();

  // Filtering by the spraying source keeps only its rows and reports many distinct users.
  await inspector.getByRole('combobox', { name: ui.probe.inspectorSource }).selectOption('198.51.100.23');
  const bodyRows = inspector.locator('tbody tr');
  await expect(bodyRows).toHaveCount(6);
  await expect(inspector.getByText(/6 tentativi · 6 utenti distinti · 1 sorgenti/)).toBeVisible();

  // Narrowing to successes reduces the set.
  await inspector.getByRole('combobox', { name: ui.probe.inspectorOutcome }).selectOption('success');
  await expect(bodyRows).toHaveCount(1);
});

for (const width of [390, 1280]) {
  test(`index and a scenario pass axe and avoid overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/simula/');
    await expectNoHorizontalScroll(page);
    await axeClean(page);

    await page.goto('/simula/time-and-cost/');
    await expectNoHorizontalScroll(page);
    await axeClean(page);
  });
}

test('the new mockups pass axe and avoid overflow at 390px in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });

    await page.goto('/simula/incident-artifacts/');
    await page.getByRole('button', { name: ui.probe.cmdRun }).click();
    await expectNoHorizontalScroll(page);
    await axeClean(page);

    await page.goto('/simula/sso-failed-logins/');
    await page
      .getByRole('region', { name: ui.probe.inspectorTitle })
      .getByRole('combobox', { name: ui.probe.inspectorSource })
      .selectOption('198.51.100.23');
    await expectNoHorizontalScroll(page);
    await axeClean(page);
  }
});

test('every scenario renders all revealed cases without horizontal overflow at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of scenarioIds) {
    await page.goto('/simula/' + id + '/');
    await expectNoHorizontalScroll(page);
    // Reveal every case by making the "sound" pick, then re-check the layout.
    const cases = page.getByRole('region', { name: ui.casesTitle });
    await expect(cases).toBeVisible();
    const soundButtons = cases.getByRole('button', { name: ui.verdict.sound, exact: true });
    const count = await soundButtons.count();
    for (let i = 0; i < count; i++) await soundButtons.nth(i).click();
    await expect(cases.getByText(ui.observe, { exact: true }).first()).toBeVisible();
    await expectNoHorizontalScroll(page);
  }
});
