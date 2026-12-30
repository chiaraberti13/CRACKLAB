import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

// Canonical computed-style contract; real CSS from the current checkout.
const files = ['ds/tokens.css', 'ds/components.css', 'studio.css', 'ecosystem-layout.css']
  .map((file) => resolve(process.cwd(), 'src', file))
  .filter((file) => existsSync(file));
const studio = files.some((file) => file.endsWith('studio.css'));

for (const theme of ['light', 'dark']) {
  for (const motion of ['no-preference', 'reduce'] as const) {
    for (const width of [390, 1440]) {
      test(`canonical card contract ${theme} ${motion} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: motion });
        await page.setContent(
          '<html><body><main style="display:grid;gap:24px;padding:24px">' +
            ['eco-card', 'eco-dashboard-card', 'eco-manual-card']
              .map((cls, i) => `<button class="${cls}" id="c${i}"><h3>Card</h3><p>Text</p></button>`)
              .join('') +
            (studio ? '<div class="studio"><button class="card" id="c3"><h3>Card</h3><p>Text</p></button></div>' : '') +
            '</main></body></html>'
        );
        await page.evaluate((value) => document.documentElement.setAttribute('data-theme', value), theme);
        for (const file of files) await page.addStyleTag({ content: readFileSync(file, 'utf8') });
        const snapshot = (id: string) =>
          page.locator(id).evaluate((element) => {
            const s = getComputedStyle(element);
            return {
              transform: s.transform,
              border: s.borderTopColor,
              shadow: s.boxShadow,
              radius: s.borderRadius,
              padding: s.paddingTop,
              transition: s.transitionDuration
            };
          });
        const expected = motion === 'reduce' ? 'none' : 'matrix(1, 0, 0, 1, 0, -4)';
        const base = await snapshot('#c0');
        await page.locator('#c0').hover();
        await expect.poll(async () => (await snapshot('#c0')).transform).toBe(expected);
        await expect.poll(async () => (await snapshot('#c0')).shadow).not.toBe(base.shadow);
        const first = await snapshot('#c0');
        for (let i = 1; i < (studio ? 4 : 3); i++) {
          const id = `#c${i}`;
          await page.locator(id).hover();
          await expect.poll(async () => snapshot(id)).toEqual(first);
        }
        expect(first.radius).toBe('14px');
        expect(first.padding).toBe(width === 390 ? '17px' : '22px');
        if (motion === 'reduce') {
          expect(Math.max(...first.transition.split(',').map(parseFloat))).toBeLessThanOrEqual(0.001);
        }
      });
    }
  }
}
