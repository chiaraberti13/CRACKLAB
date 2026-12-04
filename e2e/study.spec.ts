import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { moduleScenario, studyModuleIds, studyModules, studyUi } from '../src/study/catalog';
import { glossary } from '../src/study/glossary';
import { scenarios, simulateUi } from '../src/sim/catalog';

const ui = studyUi.it;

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

test('the index lists every study module and links to the matching module page', async ({ page }) => {
  await page.goto('/studia/');
  await expect(page.getByRole('heading', { name: ui.title, level: 2 })).toBeVisible();
  await expect(page).toHaveTitle(ui.title + ' · CrackLab');
  await expect(page.getByText(ui.moduleCount(studyModuleIds.length), { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(studyModuleIds.length);

  const first = studyModules.it[studyModuleIds[0]];
  await page.getByRole('link', { name: first.title }).click();
  await expect(page).toHaveURL('/studia/' + studyModuleIds[0] + '/');
  await expect(page).toHaveTitle(first.title + ' · CrackLab');
});

test('the Base/Advanced toggle swaps the module content', async ({ page }) => {
  await page.goto('/studia/storage-and-salt/');
  await expect(page.getByText(ui.syntheticNote)).toBeVisible();

  // Base is the default track.
  const toggle = page.getByRole('group', { name: ui.trackLabel });
  await expect(toggle.getByRole('button', { name: ui.track.base, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(page.getByRole('heading', { name: ui.objectivesTitle })).toBeVisible();
  await expect(page.getByRole('heading', { name: ui.internalsTitle })).toHaveCount(0);

  // Advanced reveals the internals and hides the Base objectives.
  await toggle.getByRole('button', { name: ui.track.advanced, exact: true }).click();
  await expect(toggle.getByRole('button', { name: ui.track.advanced, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(page.getByRole('heading', { name: ui.internalsTitle })).toBeVisible();
  await expect(page.getByRole('heading', { name: ui.objectivesTitle })).toHaveCount(0);
});

test('a glossary term opens a note that closes on Escape and on an outside click', async ({ page }) => {
  await page.goto('/studia/storage-and-salt/');
  const term = glossary.it.salt;
  const trigger = page.getByRole('button', { name: term.term, exact: true });
  const note = page.getByText(term.definition);

  await trigger.click();
  await expect(note).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(note).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(note).toBeVisible();
  await page.getByRole('heading', { name: studyModules.it['storage-and-salt'].title }).click();
  await expect(note).toHaveCount(0);
});

test('theory and practice link to each other in both directions', async ({ page }) => {
  // Study module → linked simulation.
  await page.goto('/studia/storage-and-salt/');
  const scenario = moduleScenario['storage-and-salt'];
  await page.getByRole('link', { name: ui.openSimulation }).click();
  await expect(page).toHaveURL('/simula/' + scenario + '/');
  await expect(page.getByRole('heading', { name: scenarios.it[scenario].title })).toBeVisible();

  // Simulation → back to the study module.
  await page.getByRole('link', { name: simulateUi.it.openStudy }).click();
  await expect(page).toHaveURL('/studia/storage-and-salt/');
  await expect(page.getByRole('heading', { name: studyModules.it['storage-and-salt'].title })).toBeVisible();

  // Module → index.
  await page.getByRole('link', { name: ui.backToIndex }).first().click();
  await expect(page).toHaveURL('/studia/');
});

test('the language toggle switches the study path', async ({ page }) => {
  await page.goto('/studia/');
  await expect(page.getByRole('heading', { name: studyUi.it.title, level: 2 })).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: studyUi.en.title, level: 2 })).toBeVisible();
  await page.getByRole('link', { name: studyModules.en['online-attacks'].title }).click();
  await expect(page).toHaveURL('/studia/online-attacks/');
  await expect(page).toHaveTitle(studyModules.en['online-attacks'].title + ' · CrackLab');
});

test('the theme toggle switches the study page between day and night', async ({ page }) => {
  await page.goto('/studia/storage-and-salt/');
  await page.getByRole('button', { name: 'Modalità chiara' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Modalità scura' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('an unknown module slug shows a safe not-found panel, not a crash', async ({ page }) => {
  await page.goto('/studia/does-not-exist/');
  await expect(page.getByText(ui.missing)).toBeVisible();
  await expect(page.getByRole('link', { name: ui.backToIndex })).toBeVisible();
});

for (const theme of ['light', 'dark'] as const) {
  for (const width of [390, 1280]) {
    test(`the index and a module pass axe and avoid overflow at ${width}px in ${theme} mode`, async ({ page }) => {
      // Reduced motion settles the Base/Advanced reveal animation so axe samples the
      // final opacity, not a mid-fade frame; the CSS honours the same preference.
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });

      await page.goto('/studia/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expectNoHorizontalScroll(page);
      await axeClean(page);

      await page.goto('/studia/time-and-cost/');
      await expectNoHorizontalScroll(page);
      await axeClean(page);

      // Advanced track references render as external, inert links.
      await page.getByRole('group', { name: ui.trackLabel }).getByRole('button', { name: ui.track.advanced }).click();
      await expectNoHorizontalScroll(page);
      await axeClean(page);
    });
  }
}
