import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const shared = readFileSync(resolve(process.cwd(), 'src/ecosystem-layout.css'), 'utf8');

for (const [width, columns] of [
  [1440, 4],
  [1024, 4],
  [768, 2],
  [390, 1],
  [320, 1]
] as const) {
  test(`four dashboard destinations: ${width}px / ${columns} columns`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const cards = (count: number) => '<button class="eco-dashboard-card">Open section</button>'.repeat(count);
    await page.setContent(
      '<main><div id="four" class="eco-dashboard-grid">' +
        cards(4) +
        '</div><div id="three" class="eco-dashboard-grid">' +
        cards(3) +
        '</div></main>'
    );
    await page.addStyleTag({ content: shared });
    const countTracks = (id: string) =>
      page.locator(id).evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(await countTracks('#four')).toBe(columns);
    expect(await countTracks('#three')).toBe(Math.min(3, columns));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const width of [320, 1440]) {
  test(`four-step learning flow stays in one row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const steps = ['Manual', 'Practice', 'Glossary', 'Assessment']
      .map(
        (label) => '<button class="eco-flow-node"><span class="eco-tile"></span><strong>' + label + '</strong></button>'
      )
      .join('');
    await page.setContent('<div class="eco-flow-nodes" style="max-width:480px">' + steps + '</div>');
    await page.addStyleTag({ content: shared });
    const nodes = page.locator('.eco-flow-nodes');
    expect(await nodes.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
