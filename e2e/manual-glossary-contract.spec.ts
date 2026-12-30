import { expect, test } from '@playwright/test';

const contexts = [
  { width: 320, language: 'it', theme: 'light' },
  { width: 768, language: 'en', theme: 'dark' },
  { width: 1024, language: 'it', theme: 'dark' },
  { width: 1440, language: 'en', theme: 'light' }
] as const;

for (const { width, language, theme } of contexts) {
  test(`manual reader and glossary contract ${width} ${language} ${theme}`, async ({ page }) => {
    const it = language === 'it';
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(
      ({ language, theme }) => {
        localStorage.setItem('ds-theme', theme);
        localStorage.setItem('cracklab-onboarded', '1');
        localStorage.setItem(
          'cracklab:prefs',
          JSON.stringify({ version: 1, state: { language, scenario: 'central', assessment: {} } })
        );
      },
      { language, theme }
    );
    const fit = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.goto('/guida/storage-and-salt/');
    const rail = page.getByRole('navigation', { name: it ? 'In questa pagina' : 'On this page' });
    const body = page.locator('.eco-manual-body');
    await expect(rail).toBeVisible();
    await expect(body).toBeVisible();
    await expect(rail).toHaveClass('eco-manual-rail');
    await expect(rail).toHaveCSS('position', width >= 1024 ? 'sticky' : 'static');
    const r = await rail.boundingBox(),
      b = await body.boundingBox();
    expect(r).not.toBeNull();
    expect(b).not.toBeNull();
    if (width >= 1024) expect(r!.x).toBeGreaterThanOrEqual(b!.x + b!.width);
    else expect(b!.y).toBeGreaterThanOrEqual(r!.y + r!.height);
    const panel = body.locator('.eco-manual-panel').first();
    await expect(panel).toHaveCSS('border-radius', '14px');
    await expect(panel).toHaveCSS('padding-top', width <= 767 ? '17px' : '22px');
    await expect(panel).toHaveCSS('margin-top', '0px');
    await rail.getByRole('button', { name: it ? 'Teoria' : 'Theory' }).click();
    await expect(page.locator('#study-theory')).toBeFocused();
    await fit();
    await page.goto('/glossario/');
    const entries = page.locator('.eco-glossary [role="tabpanel"] > .eco-grid > .eco-card');
    const first = entries.first();
    await expect(first).toBeVisible();
    const term = await first.getByRole('heading', { level: 2 }).innerText();
    await expect(first).toHaveCSS('border-radius', '14px');
    await expect(first).toHaveCSS('padding-top', width <= 767 ? '17px' : '22px');
    await first.getByRole('button', { name: it ? /^Preferito:/ : /^Bookmark:/ }).click();
    await expect(first.getByRole('button', { name: it ? /^Preferito:/ : /^Bookmark:/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    const search = page.getByLabel(it ? 'Cerca un termine' : 'Search a term');
    await search.fill(term);
    await expect(entries.first()).toBeVisible();
    await search.fill('zzzz-no-visible-term-4f97');
    await expect(entries).toHaveCount(0);
    await page.getByRole('button', { name: it ? 'Azzera filtri' : 'Reset filters' }).click();
    await page
      .getByRole('group', { name: it ? 'Filtri rapidi' : 'Quick filters' })
      .getByRole('button', { name: it ? 'Preferiti' : 'Bookmarks' })
      .click();
    await expect(entries).toHaveCount(1);
    await expect(entries.first().getByRole('heading', { level: 2 })).toHaveText(term);
    await fit();
    expect(errors).toEqual([]);
  });
}
