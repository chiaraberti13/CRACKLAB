import { expect, test } from '@playwright/test';

// Geometric regression guard from the UI/UX audit (docs/AUDIT_UI_UX.md): inside <main>, block-level
// interactive controls keep a 44 px touch target and nothing overflows horizontally.
const routes = [
  '/laboratori/',
  '/laboratori/same-password/',
  '/laboratori/correlazione-siem/',
  '/laboratori/eventi-autenticazione/',
  '/simula/sso-failed-logins/',
  '/simula/identity-triage/',
  '/strumenti/'
];

for (const width of [320, 768, 1280]) {
  test(`main controls keep 44 px targets and no overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const result = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        const small: string[] = [];
        for (const el of main.querySelectorAll<HTMLElement>('button, select, summary, nav a, input[type=range]')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.height < 43.5)
            small.push(`${el.tagName} ${el.textContent?.trim().slice(0, 30)} ${Math.round(r.height)}`);
        }
        const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        return { small, wide };
      });
      expect(result.small, route).toEqual([]);
      expect(result.wide, route).toBeLessThanOrEqual(1);
    }
  });
}

test('every page exposes exactly one h1 that names the section', async ({ page }) => {
  for (const [route, name] of [
    ['/', 'CrackLab'],
    ['/laboratori/', /esperimenti|experiments/i],
    ['/simula/', /simulazioni|simulations/i],
    ['/glossario/', /glossario|glossary/i]
  ] as const) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
  }
});

// Zoom 200 % of a 1280 px window is a 640 px CSS viewport; text scaling is emulated with a 200 % root
// font size. Neither may produce horizontal overflow outside intentionally scrollable regions.
for (const [label, width, scale] of [
  ['zoom 200 %', 640, 1],
  ['zoom 400 %', 320, 1],
  ['text scaling 200 % on a phone', 390, 2]
] as const) {
  test(`no horizontal overflow with ${label}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const route of routes) {
      await page.goto(route);
      await page.addStyleTag({ content: `html{font-size:${16 * scale}px !important}` });
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const off: string[] = [];
        for (const el of document.body.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height || el.closest('svg,.sr-only,.ds-sr-only,.ds-skip,.ds-dialog,dialog,[hidden]'))
            continue;
          let scrolls = false;
          for (let p = el.parentElement; p; p = p.parentElement) {
            const o = getComputedStyle(p).overflowX;
            if (o === 'auto' || o === 'scroll') scrolls = true;
          }
          if ((r.right > vw + 1 || r.left < -1) && !scrolls) off.push(el.tagName + ' ' + Math.round(r.right));
        }
        return { doc: document.documentElement.scrollWidth - vw, off };
      });
      expect(overflow.doc, route).toBeLessThanOrEqual(1);
      expect(overflow.off, route).toEqual([]);
    }
  });
}
