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
        for (const width of [320, 355, 356, 390, 768, 1024, 1440, 1920]) {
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
            // Regression: the reported cards touched the progress panel and its recommendation.
            await page.evaluate(() => {
              const demo = document.createElement('div');
              demo.className = 'eco-dashboard-stack';
              demo.id = 'visual-rhythm';
              const cards = ['Manual', 'Practice', 'Glossary', 'Assessment']
                .map(
                  (title) =>
                    '<a class="eco-card eco-dashboard-card" href="#"><span class="eco-tile"><svg viewBox="0 0 24 24"></svg></span><h3>' +
                    title +
                    '</h3><p>Description</p><span class="eco-actions">Open<svg viewBox="0 0 24 24"></svg></span></a>'
                )
                .join('');
              const stat =
                '<div class="eco-stat"><div class="eco-stat-top"><strong>105/105</strong><svg class="eco-stat-icon" viewBox="0 0 24 24"></svg></div><span>Long metric name</span></div>';
              demo.innerHTML =
                '<section class="eco-dashboard-section"><h2 class="eco-subhead">Choose</h2><div class="eco-dashboard-grid">' +
                cards +
                '</div></section><section class="eco-controls eco-progress-panel"><h2 class="eco-subhead">Progress</h2><div class="eco-stats">' +
                stat.repeat(3) +
                '</div><div class="mission-row">Recommended</div></section><section class="eco-catalog-stack"><h2>Manual</h2><div class="eco-manual-grid">' +
                cards.replaceAll('eco-dashboard-card', 'eco-manual-card') +
                '</div></section>';
              document.querySelector('main').append(demo);
            });
            const rhythm = await page.locator('#visual-rhythm').evaluate((el) => {
              const grid = el.querySelector('.eco-dashboard-grid'),
                panel = el.querySelector('.eco-progress-panel'),
                stats = panel.querySelector('.eco-stats'),
                row = panel.querySelector('.mission-row');
              const card = grid.firstElementChild,
                manual = el.querySelector('.eco-manual-card'),
                stat = stats.firstElementChild;
              const gap = (a, b) => Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom);
              const read = (node, props) => props.map((prop) => getComputedStyle(node)[prop]);
              const props = ['paddingTop', 'borderRadius', 'gap', 'boxShadow', 'transitionDuration'];
              return {
                sectionGap: gap(grid, panel),
                progressGap: gap(stats, row),
                card: read(card, props),
                manual: read(manual, props),
                footer: read(card.querySelector('.eco-actions'), [
                  'borderTopWidth',
                  'justifyContent',
                  'fontSize',
                  'fontWeight'
                ]),
                manualFooter: read(manual.querySelector('.eco-actions'), [
                  'borderTopWidth',
                  'justifyContent',
                  'fontSize',
                  'fontWeight'
                ]),
                stat: read(stat, ['paddingTop', 'minHeight', 'borderRadius', 'gap']),
                icon: read(stat.querySelector('svg'), ['width', 'height', 'strokeWidth']),
                iconGeometry: (() => {
                  const i = stat.querySelector('svg').getBoundingClientRect(),
                    n = stat.querySelector('strong').getBoundingClientRect();
                  return {
                    centerDelta: Math.abs((i.top + i.bottom - n.top - n.bottom) / 2),
                    gap: i.left - n.right,
                    numberHeight: n.height,
                    lineHeight: parseFloat(getComputedStyle(stat.querySelector('strong')).lineHeight)
                  };
                })(),
                overflow: el.scrollWidth > el.clientWidth + 1
              };
            });
            assert.equal(rhythm.sectionGap, width < 768 ? 18 : 24, 'dashboard sections must not touch');
            assert.equal(rhythm.progressGap, width < 768 ? 12 : 16, 'metrics and recommendation must not touch');
            assert.deepEqual(rhythm.card, rhythm.manual, 'manual and dashboard card geometry');
            assert.deepEqual(rhythm.footer, rhythm.manualFooter, 'manual and dashboard action geometry');
            assert.deepEqual(rhythm.stat, [
              width < 768 ? '14px' : '19px',
              width < 768 ? '94px' : '108px',
              '14px',
              '6px'
            ]);
            assert.deepEqual(rhythm.icon, width <= 355 ? ['20px', '20px', '1.75px'] : ['24px', '24px', '1.75px']);
            assert(rhythm.iconGeometry.centerDelta <= 1, 'metric icon must be vertically aligned');
            assert(rhythm.iconGeometry.gap >= 7, 'metric icon and number need separation');
            assert(
              rhythm.iconGeometry.numberHeight <= rhythm.iconGeometry.lineHeight + 1,
              'progress values must not break across lines'
            );
            assert(!rhythm.overflow, 'dashboard/catalog overflow');
            checked++;
            // Icon weight, glossary typography, hierarchy and reduced motion.
            await page.evaluate(() => {
              const demo = document.createElement('section');
              demo.id = 'component-parity';
              demo.innerHTML =
                '<div class="eco-glossary"><div class="eco-pills"><button class="ds-chip" id="inside">Topic</button></div><div class="eco-card"><span class="eco-tile"><svg stroke-width="2"></svg></span><div class="eco-tip"><svg class="eco-tipicon" stroke-width="2"></svg>Example</div><div class="eco-actions"><svg stroke-width="2"></svg></div><details><summary>More</summary></details></div></div><button class="ds-chip" id="outside">Topic</button><div class="eco-assessment-head"><h1>Assessment</h1><section><h2>Scope</h2></section></div><div class="eco-flow-nodes"><button class="eco-flow-node" aria-pressed="true"><span class="eco-tile">1</span></button><button class="eco-flow-node"><span class="eco-tile">2</span></button></div>';
              document.querySelector('main').append(demo);
            });
            const parity = await page.locator('#component-parity').evaluate((el) => {
              const read = (sel, props) => props.map((p) => getComputedStyle(el.querySelector(sel))[p]);
              const icon = ['width', 'height', 'strokeWidth'],
                typography = ['fontSize', 'fontWeight', 'lineHeight'];
              return {
                tile: read('.eco-tile svg', icon),
                tip: read('.eco-tipicon', icon),
                action: read('.eco-actions svg', icon),
                inside: read('#inside', typography),
                outside: read('#outside', typography),
                primary: parseFloat(read('h1', ['fontSize'])[0]),
                secondary: parseFloat(read('h2', ['fontSize'])[0]),
                selected: read('.eco-flow-node[aria-pressed] .eco-tile', ['transform', 'transitionDuration']),
                disclosure: getComputedStyle(el.querySelector('summary'), '::after').transitionDuration
              };
            });
            assert.deepEqual(parity.tile, ['23px', '23px', '1.75px']);
            assert.deepEqual(parity.tip, ['16px', '16px', '1.75px']);
            assert.deepEqual(parity.action, ['18px', '18px', '1.75px']);
            assert.deepEqual(parity.inside, parity.outside, 'glossary chip typography must match outside');
            assert(parity.primary > parity.secondary, 'assessment title must outrank nested scope');
            assert.equal(parity.selected[0], 'none', 'selection does not imply motion');
            assert(parseFloat(parity.selected[1]) <= 0.001, 'reduced motion selection');
            assert(parseFloat(parity.disclosure) <= 0.001, 'reduced motion disclosure');
            checked++;
            // Native and ARIA answer selection must render the same semantic state.
            await page.evaluate(() => {
              const options = document.createElement('div');
              options.className = 'eco-assessment-options';
              options.innerHTML =
                '<label class="eco-assessment-option"><input type="radio" checked><span>Option</span></label><button class="eco-assessment-option" role="radio" aria-checked="true">Option</button><button class="eco-assessment-option" data-verdict="correct" disabled>Correct</button>';
              document.querySelector('main').append(options);
            });
            const optionStyles = await page.locator('.eco-assessment-option').evaluateAll((els) =>
              els.map((el) => {
                const s = getComputedStyle(el);
                return [s.paddingTop, s.borderRadius, s.minHeight, s.borderTopColor, s.backgroundColor];
              })
            );
            assert.deepEqual(optionStyles[0], optionStyles[1], 'native and ARIA selection styles must match');
            assert.deepEqual(optionStyles[0].slice(0, 3), ['10px', '14px', '44px']);
            assert.notEqual(
              optionStyles[2][3],
              optionStyles[1][3],
              'correct feedback is semantically distinct from selection'
            );
            checked++;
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
      // Real interactions: pointer hover, persistent selection, keyboard focus, touch and reduced motion.
      for (const [mode, reducedMotion, hasTouch] of [
        ['pointer', 'no-preference', false],
        ['reduced', 'reduce', false],
        ['touch', 'no-preference', true]
      ]) {
        const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion, hasTouch });
        try {
          await page.setContent(
            '<main style="padding:24px"><a class="eco-card" href="#target" id="card"><h3>Manual</h3></a><div class="eco-flow-nodes" style="margin-top:24px"><button class="eco-flow-node" aria-pressed="true" id="selected"><span class="eco-tile">1</span></button><button class="eco-flow-node" id="node"><span class="eco-tile">2</span></button></div></main>'
          );
          for (const file of files) await page.addStyleTag({ content: fs.readFileSync(file, 'utf8') });
          const movement = (sel) => page.locator(sel).evaluate((e) => getComputedStyle(e).transform);
          assert.equal(await movement('#selected .eco-tile'), 'none', 'selection is stationary');
          const assertHoverMotion = async (target, observed, offset) => {
            await page.locator(target).hover();
            const expected = mode === 'pointer' ? `matrix(1, 0, 0, 1, 0, ${offset})` : 'none';
            // A fixed delay can sample an in-flight transition on a busy WebKit renderer.
            if (mode === 'pointer') {
              await page.waitForFunction(
                ({ selector, transform }) => getComputedStyle(document.querySelector(selector)).transform === transform,
                { selector: observed, transform: expected },
                { timeout: 10000 }
              );
            } else {
              await page.waitForTimeout(350);
            }
            assert.equal(await movement(observed), expected, mode + ' ' + observed + ' motion');
          };
          await assertHoverMotion('#card', '#card', -4);
          await assertHoverMotion('#node', '#node .eco-tile', -3);
          await page.mouse.move(0, 0);
          await page.keyboard.press('Tab');
          assert.equal(
            await page.locator('#card').evaluate((e) => e === document.activeElement),
            true,
            'card keyboard focus'
          );
          await page.waitForTimeout(260);
          assert.notEqual(await page.locator('#card').evaluate((e) => getComputedStyle(e).boxShadow), 'none');
          checked++;
        } finally {
          await page.close();
        }
      }
      console.log(
        `PASS ${engine}: ${checked} reader/preview/dashboard/catalog style contracts (eight widths, two themes).`
      );
    } finally {
      await browser.close();
    }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
