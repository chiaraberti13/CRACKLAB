import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

// Exercise the real shared styles, not a mock of their CSS declarations.
const css = (file: string) => readFileSync(resolve(process.cwd(), 'src', file), 'utf8');

for (const theme of ['light', 'dark']) {
  for (const motion of ['no-preference', 'reduce'] as const) {
    test(`studio and ecosystem hover agree (${theme}, ${motion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.setContent(
        '<html><body><main class="studio"><button class="card" id="studio">Studio</button></main>' +
          '<button class="eco-card" id="eco">Ecosystem</button></body></html>'
      );
      await page.evaluate((value) => document.documentElement.setAttribute('data-theme', value), theme);
      for (const file of ['ds/tokens.css', 'ds/components.css', 'studio.css', 'ecosystem-layout.css']) {
        await page.addStyleTag({ content: css(file) });
      }
      await page.addStyleTag({ content: 'body { display:grid; gap:30px; padding:40px }' });
      const snapshot = (id: string) =>
        page.locator(id).evaluate((element) => {
          const style = getComputedStyle(element);
          return {
            border: style.borderTopColor,
            shadow: style.boxShadow,
            transform: style.transform,
            duration: style.transitionDuration,
            top: element.getBoundingClientRect().top
          };
        });
      const base = await snapshot('#studio');
      await page.locator('#studio').hover();
      await expect.poll(async () => (await snapshot('#studio')).shadow).not.toBe(base.shadow);
      await expect
        .poll(async () => (await snapshot('#studio')).transform)
        .toBe(motion === 'reduce' ? 'none' : 'matrix(1, 0, 0, 1, 0, -4)');
      await expect.poll(async () => (await snapshot('#studio')).top).toBe(base.top - (motion === 'reduce' ? 0 : 4));
      const studio = await snapshot('#studio');
      await page.locator('#eco').hover();
      await expect.poll(async () => (await snapshot('#eco')).shadow).toBe(studio.shadow);
      await expect.poll(async () => (await snapshot('#eco')).border).toBe(studio.border);
      if (motion === 'reduce') {
        expect(Math.max(...studio.duration.split(',').map(parseFloat))).toBeLessThanOrEqual(0.001);
        expect(Math.max(...(await snapshot('#eco')).duration.split(',').map(parseFloat))).toBeLessThanOrEqual(0.001);
      }
    });
  }
}
