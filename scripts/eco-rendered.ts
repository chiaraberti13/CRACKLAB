/** Shared rendered DOM assertions. Unlike the fixture contract, these run against the real application. */
import { expect, type Page } from '@playwright/test';

// prettier-ignore
export async function assertCatalogCards(page: Page, selector: string, width: number) {
  const cards = page.locator(selector);
  await expect(cards.first()).toBeVisible();
  const violations = await cards.evaluateAll(
    (elements, expectedPadding) => {
      const issues: string[] = [];
      for (const [index, card] of elements.entries()) {
        if (!card.getClientRects().length) continue; // filtered/closed content is not rendered
        const style = getComputedStyle(card);
        const tile = card.querySelector('.eco-tile');
        const footer = card.querySelector('.eco-actions');
        const arrow = footer?.querySelector('svg');
        const name = `card ${index + 1} (${card.textContent?.trim().slice(0, 40)})`;
        const check = (actual: string | undefined, expected: string, property: string) => {
          if (actual !== expected) issues.push(`${name}: ${property}=${actual ?? 'missing'}; expected ${expected}`);
        };
        check(style.paddingTop, expectedPadding, 'padding');
        check(style.borderRadius, '14px', 'radius');
        check(style.rowGap, '11px', 'internal gap');
        check(tile ? getComputedStyle(tile).width : undefined, '46px', 'tile width');
        check(tile ? getComputedStyle(tile).height : undefined, '46px', 'tile height');
        check(footer ? getComputedStyle(footer).borderTopWidth : undefined, '1px', 'footer divider');
        check(footer ? getComputedStyle(footer).justifyContent : undefined, 'space-between', 'footer alignment');
        check(footer ? getComputedStyle(footer).fontSize : undefined, '14px', 'footer font');
        check(footer ? getComputedStyle(footer).fontWeight : undefined, '600', 'footer weight');
        check(arrow ? getComputedStyle(arrow).width : undefined, '18px', 'arrow width');
        if (!card.matches('a,button')) issues.push(`${name}: catalog card is not a single interactive link or button`);
        if (card.querySelector('a,button,input,select,textarea')) issues.push(`${name}: nested interactive control`);
        if (card.scrollWidth > card.clientWidth + 1) issues.push(`${name}: horizontal overflow`);
      }
      return issues;
    },
    width < 768 ? '17px' : '22px'
  );
  expect(violations, 'Rendered catalog geometry and interaction must match the canonical design').toEqual([]);
}

// prettier-ignore
export async function assertStats(page: Page, width: number) {
  const stats = page.locator('.eco-stat');
  await expect(stats.first()).toBeVisible();
  const violations = await stats.evaluateAll((elements, mobile) => {
    const issues: string[] = [];
    for (const [index, stat] of elements.entries()) {
      if (!stat.getClientRects().length) continue;
      const style = getComputedStyle(stat),
        icon = stat.querySelector('.eco-stat-top .eco-stat-icon');
      if (
        style.paddingTop !== (mobile ? '14px' : '19px') ||
        style.borderRadius !== '14px' ||
        style.minHeight !== (mobile ? '94px' : '108px') ||
        style.rowGap !== '6px'
      )
        issues.push(`metric ${index + 1}: geometry mismatch`);
      if (!icon || getComputedStyle(icon).width !== (innerWidth < 356 ? '15px' : '18px'))
        issues.push(`metric ${index + 1}: missing or mis-sized icon`);
    }
    return issues;
  }, width < 768);
  expect(violations, 'Rendered metrics must use the single common statistic component').toEqual([]);
}

// prettier-ignore
export async function assertDashboardRhythm(page: Page, width: number) {
  await page.mouse.move(0, 0);
  const section = page.locator('.eco-dashboard-section').first();
  await expect(section).toBeVisible();
  await expect(section).toHaveCSS('row-gap', '12px');
  const gaps = await section.evaluate((element) => {
    let block = element;
    while (!block.nextElementSibling && block.parentElement?.closest('.eco-dashboard-stack')) {
      block = block.parentElement;
    }
    const next = block.nextElementSibling;
    const panel = document.querySelector('.eco-progress-panel');
    const stats = panel?.querySelector('.eco-stats');
    const activity = stats?.nextElementSibling;
    return {
      section: next ? Math.round(next.getBoundingClientRect().top - block.getBoundingClientRect().bottom) : null,
      progress:
        stats && activity
          ? Math.round(activity.getBoundingClientRect().top - stats.getBoundingClientRect().bottom)
          : null
    };
  });
  expect(gaps.section, 'Dashboard blocks must not touch').toBe(width < 768 ? 18 : 24);
  if (gaps.progress !== null)
    expect(gaps.progress, 'Progress and recommendation must not touch').toBe(width < 768 ? 12 : 16);
  await assertCatalogCards(page, '.eco-dashboard-section .eco-dashboard-card', width);
  await assertStats(page, width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}
