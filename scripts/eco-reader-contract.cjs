/* Canonical browser contract. Run: node scripts/eco-reader-contract.cjs chromium firefox webkit
 * The test intentionally fails when a requested engine or style is unavailable. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require('@playwright/test');
}
const root = path.resolve(__dirname, '..');
const base = fs.existsSync(path.join(root, 'src/ecosystem-layout.css')) ? 'src' : 'dist';
const files = ['ds/tokens.css', 'ds/components.css', 'studio.css', 'ecosystem-layout.css']
  .map((file) => path.join(root, base, file))
  .filter((file) => fs.existsSync(file));
const engines = process.argv.slice(2).length ? process.argv.slice(2) : ['chromium'];
const nav = (kind, id) =>
  `<nav class="eco-manual-${kind}"><h2>Index</h2><a class="eco-manual-jump" aria-current="location" href="#${id}-topic">Accessible concept</a><a class="eco-manual-jump" href="#${id}-second">Second concept</a></nav>`;
const content = (id) =>
  `<article class="eco-manual-body"><section class="eco-manual-panel"><h2 id="${id}-topic">A concept to study</h2><p>Reading surface with explanatory content.</p><div style="height:550px"></div></section><section class="eco-manual-panel"><h2 id="${id}-second">Second concept</h2></section></article>`;
const preview = (cls, tileCls, gridCls, rootClass, mainClass) =>
  `<div class="${rootClass}"><div class="${mainClass}"><div class="${gridCls}"><div class="${tileCls}"><span class="${cls}">Role</span><strong>Analyst</strong></div></div></div></div>`;
(async () => {
  for (const engine of engines) {
    assert(pw[engine], `Unknown browser ${engine}`);
    const browser = await pw[engine].launch(
      engine === 'chromium' && process.env.CHROMIUM_PATH
        ? {
            executablePath: process.env.CHROMIUM_PATH,
            args: ['--no-sandbox', '--disable-dev-shm-usage']
          }
        : {}
    );
    let checked = 0;
    try {
      for (const theme of ['light', 'dark'])
        for (const width of [320, 768, 1440]) {
          const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
          try {
            await page.setContent(
              `<html data-theme="${theme}"><body><main style="padding:8px;display:grid;gap:18px"><div class="eco-manual-reader" id="right">${nav('rail', 'right')}${content('right')}</div><div class="eco-manual-reader eco-manual-reader-indexed" id="left">${nav('index', 'left')}${content('left')}</div><div class="eco-manual-reader eco-manual-reader-wide" id="wide">${nav('index', 'wide')}${nav('rail', 'wide')}${content('wide')}</div>${preview('', 'prac-tile', 'prac-tiles', '', 'prac-preview')}${preview('', 'prac-tile', 'prac-tiles', 'studio', 'flow prac-preview')}${preview('soc-prev-k', 'soc-prev-step', 'soc-prev-steps', '', 'panel soc-preview')}</main></body></html>`
            );
            for (const file of files) await page.addStyleTag({ content: fs.readFileSync(file, 'utf8') });
            for (const [id, columns] of [
              ['right', 2],
              ['left', 2],
              ['wide', 3]
            ]) {
              const element = page.locator('#' + id);
              const values = await element.evaluate((el) => {
                const style = getComputedStyle(el),
                  body = el.querySelector('.eco-manual-body'),
                  panel = body.querySelector('.eco-manual-panel'),
                  nav = el.querySelector('nav');
                const ps = getComputedStyle(panel),
                  ns = getComputedStyle(nav),
                  jump = getComputedStyle(nav.querySelector('a'));
                return {
                  columns: style.gridTemplateColumns.split(' ').length,
                  gap: style.gap,
                  panelPadding: ps.paddingTop,
                  panelRadius: ps.borderRadius,
                  panelMargin: ps.marginTop,
                  bodyGap: getComputedStyle(body).gap,
                  navPosition: ns.position,
                  navPadding: ns.paddingTop,
                  navRadius: ns.borderRadius,
                  jumpMin: jump.minHeight,
                  navBefore: nav.getBoundingClientRect().top <= body.getBoundingClientRect().top,
                  overflow: el.scrollWidth > el.clientWidth + 1
                };
              });
              assert.equal(values.columns, width < 1024 ? 1 : columns, `${id} columns`);
              assert.equal(values.gap, '18px');
              assert.equal(values.bodyGap, '18px');
              assert.equal(values.panelPadding, width < 768 ? '17px' : '22px');
              assert.equal(values.panelRadius, '14px');
              assert.equal(values.panelMargin, '0px');
              assert.equal(values.navPosition, width < 1024 ? 'static' : 'sticky');
              assert.equal(values.navPadding, '16px');
              assert.equal(values.navRadius, '14px');
              assert.equal(values.jumpMin, '40px');
              if (width < 1024) assert(values.navBefore, 'Mobile navigation precedes the reader');
              assert(!values.overflow, `${id} overflows at ${width}/${theme}: ${JSON.stringify(values)}`);
              checked++;
            }
            // Equivalent dashboard preview class families. Compare real computed styles, not class names.
            const styles = await page.locator('.prac-preview,.soc-preview').evaluateAll((els) =>
              els.map((el) => {
                const tile = el.querySelector('.prac-tile,.soc-prev-step'),
                  grid = el.querySelector('.prac-tiles,.soc-prev-steps'),
                  read = (node, props) => props.map((prop) => getComputedStyle(node)[prop]);
                return [
                  read(el, ['paddingTop', 'gap', 'borderRadius', 'backgroundColor']),
                  read(tile, ['paddingTop', 'gap', 'borderRadius', 'backgroundColor']),
                  read(tile.querySelector('span'), ['fontSize', 'lineHeight', 'color']),
                  read(tile.querySelector('strong'), ['fontSize', 'fontWeight', 'lineHeight', 'color']),
                  read(grid, ['columnGap', 'rowGap'])
                ];
              })
            );
            assert.equal(styles.length, 3);
            assert.deepEqual(styles[0], styles[1]);
            assert.deepEqual(styles[0], styles[2]);
            assert.equal(styles[0][0][0], width < 768 ? '14px' : '17px');
            assert.equal(styles[0][1][0], '12px');
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Page overflow');
            checked++;
          } finally {
            await page.close();
          }
        }
      console.log(`PASS ${engine}: ${checked} reader/preview style contracts (three widths, two themes).`);
    } finally {
      await browser.close();
    }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
