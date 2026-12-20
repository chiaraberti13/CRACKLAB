<!-- ds-canonical:begin — identical in every repository of the ecosystem. Edit only in COMPTIA-SECURITY-SY0-701, then copy. -->

# Design system — Studio Design System v2

<p align="center"><a href="#english">English</a> · <a href="#italiano">Italiano</a></p>

## English

One visual language for five applications (CompTIA Security+ SY0-701, Hexsmith, CrackLab, BiteRadar, OSI Cyber Explorer).
The same decision always renders the same way: one palette per theme, one header, one theme selector, one icon
library, one set of component shapes. Applications differ in content and in their accent narrative, never in the
chrome.

### Source of truth and sync

| Item                                    | Location                                                                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical repository                    | `COMPTIA-SECURITY-SY0-701` (`src/ds/`, `public/ds-theme-init.js`)                                                                                  |
| Kit (verbatim copy in every repository) | `src/ds/tokens.css`, `components.css`, `Shell.tsx`, `theme.ts`, `messages.ts`, `icons.ts`, `index.ts`, `MANIFEST.json`, `public/ds-theme-init.js`  |
| Integrity                               | `npm run ds:check` (`pnpm ds:check` in Hexsmith) compares every kit file with `src/ds/MANIFEST.json` (SHA-256) and fails on drift                  |
| Update flow                             | change the canonical repository → `node scripts/ds-sync.mjs manifest` → in each other repository `npm run ds:sync -- <path to canonical checkout>` |
| Contrast gate                           | `npm run ds:contrast` asserts every pair listed below in both themes (WCAG 2.2 AA)                                                                 |

Never edit the kit in a non-canonical repository. Application-specific styling lives in the application's own CSS and
may only _consume_ `--ds-*` tokens and `.ds-*` classes.

### Themes

- Dark is the reference identity (deep navy-slate, one cyan primary). Light is its sibling — cool blue-grey paper, navy
  ink, the same cyan primary — designed separately, not an inversion.
- `data-theme="dark|light"` on `<html>`. Stored choice: `localStorage["ds-theme"]`. With no stored choice the
  operating-system preference decides (`prefers-color-scheme: light` → Light, anything else → Dark) and is followed live.
- `public/ds-theme-init.js` sets the theme synchronously from `<head>` before first paint (external file: every
  application ships `script-src 'self'`). `initTheme(legacyReader)` in `src/ds/theme.ts` then takes over and migrates a
  pre-existing per-application theme key once.
- `color-scheme`, `<meta name="theme-color">` and native form controls follow the active theme.
- Code and terminal surfaces (`--ds-code-*`) stay dark in both themes.

### Tokens (`src/ds/tokens.css`)

| Group        | Tokens                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Surfaces     | `--ds-canvas`, `--ds-surface`, `--ds-surface-subtle`, `--ds-surface-raised`, `--ds-stroke`, `--ds-stroke-strong`         |
| Ink          | `--ds-ink`, `--ds-ink-2`, `--ds-ink-muted`                                                                               |
| Brand        | `--ds-primary`, `--ds-primary-hover`, `--ds-on-primary`, `--ds-accent`, `--ds-accent-soft`, `--ds-focus`                 |
| Semantic     | `--ds-info`, `--ds-success`, `--ds-warning`, `--ds-danger`, `--ds-violet` (+ `-soft` fills and `-fill` solids)           |
| Code         | `--ds-code-bg`, `--ds-code-ink`, `--ds-code-muted`, `--ds-syn-*`                                                         |
| Charts       | `--ds-chart-1…6` (colour-blind safe, ≥ 3:1)                                                                              |
| Shape        | `--ds-radius-control` 8 px, `--ds-radius-card` 12 px, `--ds-radius-group`, `--ds-radius-modal` 16 px, `--ds-radius-pill` |
| Type         | Inter Variable + JetBrains Mono Variable (self-hosted, `@fontsource-variable`); `--ds-text-xs…3xl`                       |
| Space / size | 4 px scale `--ds-space-1…12`; `--ds-control-min` 44 px; `--ds-header-h` 56 px                                            |
| Motion       | `--ds-dur*`, `--ds-ease*`; all transitions are removed under `prefers-reduced-motion: reduce`                            |

Colour never carries meaning alone: state is always also text and/or an icon.

### Components (`src/ds/components.css`, layer `components`)

`ds-header`, `ds-brand`, `ds-tabs`/`ds-tab`, `ds-seg` (segmented control), `ds-menu-btn`, `ds-dialog` (modal and
drawer), `ds-drawer-nav`/`ds-drawer-link`, `ds-btn` (+ `-primary`, `-ghost`, `-danger`, `-success`, `-link`, `--sm`, `--icon`, `--block`),
`ds-input`/`ds-select`/`ds-textarea`/`ds-check`/`ds-switch`, `ds-card`, `ds-panel`, `ds-callout`, `ds-alert`,
`ds-badge`, `ds-chip`, `ds-table`, `ds-accordion`, `ds-progress`, `ds-spinner`, `ds-skeleton`, `ds-tooltip`,
`ds-code`, `ds-kbd`, `ds-state` (empty / error / loading), `ds-skip`, `ds-sr-only`.

All interactive components have a 44 × 44 px minimum target (`--ds-control-min`; WCAG 2.5.8 AAA-level), a uniform
2 px focus ring (`--ds-focus`), and the same hover/pressed/disabled behaviour in every application.

**Button standard.** Every action control is a `ds-btn`; applications never restyle buttons with their own utilities or
rules (layout-only margins are fine). The set is closed:

| Need                                          | Class                                | Notes                                                   |
| --------------------------------------------- | ------------------------------------ | ------------------------------------------------------- |
| Default action                                | `ds-btn`                             | 44 px min height, 8 px radius, 14 px / 600, 1 px border |
| Primary action (one per view)                 | `ds-btn ds-btn-primary`              |                                                         |
| Quiet / tertiary                              | `ds-btn ds-btn-ghost`                |                                                         |
| Destructive                                   | `ds-btn ds-btn-danger`               | confirm before data loss                                |
| Positive confirmation                         | `ds-btn ds-btn-success`              |                                                         |
| Inline link-like action                       | `ds-btn ds-btn-link`                 |                                                         |
| Compact (filters, toggles, pills)             | `ds-btn ds-btn--sm`                  | 12 px text, **still 44 px tall**                        |
| Icon only                                     | `ds-btn ds-btn--icon`                | needs `aria-label`                                      |
| Full width                                    | `ds-btn--block`                      |                                                         |
| Toggle / filter                               | `ds-btn ds-btn--sm` + `aria-pressed` | selected state comes from `aria-pressed='true'`         |
| Mutually exclusive 2–3 options (IT\|EN, mode) | `ds-seg`                             |                                                         |

Intentional exceptions (not action buttons): `role=tab` switchers (`ds-tab`), `role=radio`/`checkbox`/`menuitem`
controls, selection cards and disclosure rows, and the simulated third-party UIs inside training mocks (for example the
mail/chat mock-ups in BiteRadar). `ds-chip` is for read-only tags, never for something clickable. Do not add colour
transitions to state-toggling controls: axe samples contrast mid-transition.

**Pixel-based geometry.** Kit sizes (type, spacing, radii, control and icon sizes, header and drawer widths) are
expressed in `px`, not `rem`, so a control measures the same in every application whatever the app's own root font
size. Zoom and text-only zoom still work; the application's own content may keep using `rem`.

**Header controls.** The hamburger, IT|EN, sun|moon and tool actions share one outer height (`--ds-header-control`,
36 px) with the brand mark, the same transparent fill and the same 1 px stroke; segmented buttons are 32 px inside. Drawer links are always `ds-drawer-link` (44 px, 16 px /
600, solid primary when current, optional leading icon); never restyle them per application. Unlayered application CSS
beats the kit: put app-wide rules on bare elements in `@layer base`.

**Content standard.** `src/ds/content.css` is imported unlayered (after `components.css`) and fixes the properties that must
be identical in every application whatever the framework utilities say: heading and table-header weight (700), form
fields (44 px high, 16 px text so iOS never zooms, `--ds-stroke-strong` edge, 8 px radius), underlined links inside
paragraphs and one monospace family for code (block 14 px, inline 0.9 em). Cards are flat (`--ds-shadow-card: none`) with a 1 px
stroke, 12 px radius and `--ds-card-pad` (20 px) padding. Type sizes come from one scale (12/14/16/18/20/24/30 px): body
copy is never below 14 px, 12 px is reserved for captions, badges and labels, and content text wraps instead of being
truncated.

Card padding follows the nesting level and the content: 20 px for main cards, 16 px for intermediate ones, 12 px for nested
boxes and 8 px for compact rows; nothing is cropped, content wraps.

**Page standard (kit v2.1.0).** Every primary view uses the same frame and the same head, so the applications read as one
family:

- Frame: `.ds-page` (same `--ds-content-max` and horizontal padding as `.ds-header-inner`). The content's left edge lines up
  with the brand mark, its right edge with the last header control. Long text is limited by `max-width` on the text itself,
  never by narrowing the page.
- Head: `.ds-page-head` = `.ds-eyebrow` (sentence-case accent kicker, 14 px semibold sans) + `h1.ds-h1` (30 px, 40 px from 1024 px,
  -0.025em, balanced) + `.ds-lead` (18 px from 640 px, max 62ch); 48 px below the head and above each section head, optional
  `.ds-page-head-meta`; `.ds-page-head--split` adds page-level tools on the right (`.ds-page-head-actions`). The head is
  never wrapped in a card and never carries a side rail.
- Landing view only: `.ds-hero` replaces the page head (one per application): wash, 4 px accent→primary left rail, dotted
  grid; `.ds-hero-title` (the only display size, 30 → 40 px from 1024 px), `.ds-hero-lead`, `.ds-hero-note`,
  `.ds-hero-actions` (stacked full width below 640 px). `.ds-hero--split` takes two children, a main column and an `<aside>`.
- Sections: `.ds-section-head` = `h2.ds-h2` (+ one muted line) (+ a trailing count or action).
- The header navigation group hugs its tabs (`width: fit-content`); the navigation slot still pushes the tools right.

**Interaction states and action labels.** A selected control (`aria-pressed`, `aria-selected`, `aria-current`) always keeps its
solid primary fill: hover rules never apply to a selected control and are wrapped in `@media (hover: hover)`, so a tap on a
touch screen can never leave a sticky grey hover over the selection. Action buttons carry one summarising word ("Copy",
"Guide", "Measure"), never a sentence; where the single word is ambiguous the full phrase stays in the accessible name
(`aria-label` or a visually hidden span), which always contains the visible word (WCAG 2.5.3). Blocks stacked in a panel are
separated by at least 16 px (20 px in tool panels) and may never touch.

**Header fit.** The inline navigation is shown only when it really fits next to the brand and the controls. `AppHeader` lays
itself out once before paint with the navigation forced inline, compares the right edge of the controls with the container
and, if they are pushed out, moves the navigation to the hamburger drawer (`data-fit="inline|compact"`); the `collapse`
breakpoints are only the first-paint fallback. The group of inline tabs is exactly 36 px tall (28 px pills), like every other
header control, so the header is 57 px high with or without the navigation. The brand is never cut by an ellipsis: if title
or subtitle do not fit on one line, the subtitle is dropped and the title wraps (`data-brand="short"`).

**Cascade rule.** The kit is imported as `@import './ds/components.css' layer(components)`. Application CSS that styles bare
elements (`a`, `button`, `input`, headings) must live in `@layer base` (or use classes); unlayered element rules beat
every layered class and break the shared components.

### Header contract (`AppHeader` in `src/ds/Shell.tsx`)

```text
[ brand ] [ navigation ─────────────] [ app actions ] [ IT | EN ] [ sun | moon ] [ menu ]
```

- Brand (vector mark + title) on the left; the hamburger is **always the rightmost** control.
- Navigation is inline from the collapse breakpoint (`lg` 1024 px by default; `md` 768 or `xl` 1280 per application, chosen by
  content width). Below it the navigation moves into a right-hand drawer (`Dialog`): focus trap, `Esc`, overlay click,
  scroll lock, focus returns to the hamburger, `inert` when closed, drawer content scrolls independently.
- The language selector shows `IT` / `EN`; the accessible name is the autonym (`IT · Italiano`, `EN · English`).
- The theme selector is a sun | moon segmented control (`Light mode` / `Dark mode`, localized), `aria-pressed` on the active option.
- Application-specific actions (search, guide, AI, wizard…) go in the `actions` slot on wide screens and in the drawer on
  narrow ones; they never reorder the fixed controls.

### Icons

Lucide (`lucide-react`, ISC licence), 24 px grid, stroke 1.75, round caps. Import functional icons from `src/ds/icons.ts`
(`ICONS.menu`, `ICONS.close`, `ICONS.themeLight`, …) so a role keeps one glyph in every application; additional Lucide
glyphs follow the same size/stroke through the `Icon` component. Emoji and Unicode symbols are never used as functional
icons (only as literal content, e.g. a character being taught).

### Responsive, input and accessibility conventions

- Target matrix: 320, 375, 390, 430, 768, 1024, 1440, 1920 px, portrait and landscape, browser zoom to 200 % and text
  scaling; no page-level horizontal scrolling (WCAG 1.4.10 reflow). What was actually run is recorded in each
  repository's `docs/ROADMAP.md`. Wide tables and code blocks scroll inside their own
  focusable region (`tabindex="0"`).
- Touch targets ≥ 44 px; visible focus on every control; full keyboard operation; dialogs are modal with focus trap.
- Skip link first in the tab order; landmarks (`header`, `nav`, `main`, `footer`); one `h1` per view.
- `prefers-reduced-motion` removes animation; `prefers-color-scheme` seeds the theme.
- Text contrast ≥ 4.5:1, non-text UI ≥ 3:1 (table below, enforced by `ds:contrast`); each application is additionally
  scanned with axe-core (WCAG 2.0/2.1/2.2 A + AA) in both themes and at 1440 and 390 px.
- Italian and English are first-class: every UI string exists in both catalogues, language names are autonyms, `lang` on
  `<html>` follows the selection.

### Tailwind bridge (applications written with palette utilities)

Applications that use Tailwind utilities (`bg-slate-900`, `text-cyan-400`, …) keep their markup. The Tailwind palette
variables are re-pointed to DS tokens per theme in the application's own CSS (see "Application notes"): Light maps the
neutral ramp (`white`, `slate-50…950`) and the semantic hues to the Light tokens; Dark keeps the reference ramp. New
code should prefer `--ds-*` tokens and `.ds-*` components over palette utilities.

### Contrast evidence (generated by `npm run ds:contrast -- --table`)

<details><summary>All asserted pairs, Dark and Light</summary>

| Theme | Pair                                | Use                       | Min   | Ratio   |
| ----- | ----------------------------------- | ------------------------- | ----- | ------- |
| dark  | `ink` on `canvas`                   | text                      | 4.5:1 | 18.41:1 |
| dark  | `ink` on `surface`                  | text                      | 4.5:1 | 16.30:1 |
| dark  | `ink` on `surface-subtle`           | text                      | 4.5:1 | 17.00:1 |
| dark  | `ink` on `surface-raised`           | text                      | 4.5:1 | 13.35:1 |
| dark  | `ink-2` on `canvas`                 | text                      | 4.5:1 | 13.59:1 |
| dark  | `ink-2` on `surface`                | text                      | 4.5:1 | 12.02:1 |
| dark  | `ink-2` on `surface-subtle`         | text                      | 4.5:1 | 12.55:1 |
| dark  | `ink-2` on `surface-raised`         | text                      | 4.5:1 | 9.85:1  |
| dark  | `ink-muted` on `canvas`             | text                      | 4.5:1 | 7.87:1  |
| dark  | `ink-muted` on `surface`            | text                      | 4.5:1 | 6.96:1  |
| dark  | `ink-muted` on `surface-subtle`     | text                      | 4.5:1 | 7.26:1  |
| dark  | `ink-muted` on `surface-raised`     | text                      | 4.5:1 | 5.71:1  |
| dark  | `on-primary` on `primary`           | text on primary           | 4.5:1 | 5.36:1  |
| dark  | `on-primary` on `primary-hover`     | text on primary (hover)   | 4.5:1 | 7.27:1  |
| dark  | `accent` on `canvas`                | semantic ink              | 4.5:1 | 11.16:1 |
| dark  | `accent` on `surface`               | semantic ink              | 4.5:1 | 9.88:1  |
| dark  | `info` on `canvas`                  | semantic ink              | 4.5:1 | 12.10:1 |
| dark  | `info` on `surface`                 | semantic ink              | 4.5:1 | 10.71:1 |
| dark  | `success` on `canvas`               | semantic ink              | 4.5:1 | 13.23:1 |
| dark  | `success` on `surface`              | semantic ink              | 4.5:1 | 11.71:1 |
| dark  | `warning` on `canvas`               | semantic ink              | 4.5:1 | 13.99:1 |
| dark  | `warning` on `surface`              | semantic ink              | 4.5:1 | 12.38:1 |
| dark  | `danger` on `canvas`                | semantic ink              | 4.5:1 | 10.67:1 |
| dark  | `danger` on `surface`               | semantic ink              | 4.5:1 | 9.44:1  |
| dark  | `violet` on `canvas`                | semantic ink              | 4.5:1 | 10.93:1 |
| dark  | `violet` on `surface`               | semantic ink              | 4.5:1 | 9.67:1  |
| dark  | `info` on `info-soft@surface`       | semantic ink on soft fill | 4.5:1 | 9.30:1  |
| dark  | `success` on `success-soft@surface` | semantic ink on soft fill | 4.5:1 | 10.29:1 |
| dark  | `warning` on `warning-soft@surface` | semantic ink on soft fill | 4.5:1 | 10.93:1 |
| dark  | `danger` on `danger-soft@surface`   | semantic ink on soft fill | 4.5:1 | 8.66:1  |
| dark  | `violet` on `violet-soft@surface`   | semantic ink on soft fill | 4.5:1 | 8.81:1  |
| dark  | `accent` on `accent-soft@surface`   | accent on soft fill       | 4.5:1 | 8.12:1  |
| dark  | `code-ink` on `code-bg`             | code                      | 4.5:1 | 16.36:1 |
| dark  | `code-muted` on `code-bg`           | code muted                | 4.5:1 | 7.87:1  |
| dark  | `syn-keyword` on `code-bg`          | syntax                    | 4.5:1 | 10.93:1 |
| dark  | `syn-string` on `code-bg`           | syntax                    | 4.5:1 | 13.23:1 |
| dark  | `syn-number` on `code-bg`           | syntax                    | 4.5:1 | 13.99:1 |
| dark  | `syn-fn` on `code-bg`               | syntax                    | 4.5:1 | 12.10:1 |
| dark  | `syn-comment` on `code-bg`          | syntax                    | 4.5:1 | 7.87:1  |
| dark  | `tooltip-ink` on `tooltip-bg`       | tooltip                   | 4.5:1 | 13.35:1 |
| dark  | `stroke-strong` on `canvas`         | control border            | 3:1   | 4.24:1  |
| dark  | `stroke-strong` on `surface`        | control border            | 3:1   | 3.75:1  |
| dark  | `focus` on `canvas`                 | focus ring                | 3:1   | 13.92:1 |
| dark  | `focus` on `surface`                | focus ring                | 3:1   | 12.32:1 |
| dark  | `primary` on `surface`              | primary fill              | 3:1   | 3.33:1  |
| dark  | `info-fill` on `surface`            | status fill               | 3:1   | 6.44:1  |
| dark  | `success-fill` on `surface`         | status fill               | 3:1   | 7.04:1  |
| dark  | `warning-fill` on `surface`         | status fill               | 3:1   | 8.31:1  |
| dark  | `danger-fill` on `surface`          | status fill               | 3:1   | 4.86:1  |
| dark  | `chart-1` on `surface`              | chart series              | 3:1   | 9.88:1  |
| dark  | `chart-2` on `surface`              | chart series              | 3:1   | 6.56:1  |
| dark  | `chart-3` on `surface`              | chart series              | 3:1   | 10.69:1 |
| dark  | `chart-4` on `surface`              | chart series              | 3:1   | 9.29:1  |
| dark  | `chart-5` on `surface`              | chart series              | 3:1   | 6.63:1  |
| dark  | `chart-6` on `surface`              | chart series              | 3:1   | 7.02:1  |
| light | `ink` on `canvas`                   | text                      | 4.5:1 | 16.39:1 |
| light | `ink` on `surface`                  | text                      | 4.5:1 | 18.42:1 |
| light | `ink` on `surface-subtle`           | text                      | 4.5:1 | 17.30:1 |
| light | `ink` on `surface-raised`           | text                      | 4.5:1 | 15.08:1 |
| light | `ink-2` on `canvas`                 | text                      | 4.5:1 | 10.88:1 |
| light | `ink-2` on `surface`                | text                      | 4.5:1 | 12.23:1 |
| light | `ink-2` on `surface-subtle`         | text                      | 4.5:1 | 11.48:1 |
| light | `ink-2` on `surface-raised`         | text                      | 4.5:1 | 10.01:1 |
| light | `ink-muted` on `canvas`             | text                      | 4.5:1 | 6.15:1  |
| light | `ink-muted` on `surface`            | text                      | 4.5:1 | 6.92:1  |
| light | `ink-muted` on `surface-subtle`     | text                      | 4.5:1 | 6.50:1  |
| light | `ink-muted` on `surface-raised`     | text                      | 4.5:1 | 5.66:1  |
| light | `on-primary` on `primary`           | text on primary           | 4.5:1 | 5.36:1  |
| light | `on-primary` on `primary-hover`     | text on primary (hover)   | 4.5:1 | 7.20:1  |
| light | `accent` on `canvas`                | semantic ink              | 4.5:1 | 6.39:1  |
| light | `accent` on `surface`               | semantic ink              | 4.5:1 | 7.19:1  |
| light | `info` on `canvas`                  | semantic ink              | 4.5:1 | 6.64:1  |
| light | `info` on `surface`                 | semantic ink              | 4.5:1 | 7.46:1  |
| light | `success` on `canvas`               | semantic ink              | 4.5:1 | 5.79:1  |
| light | `success` on `surface`              | semantic ink              | 4.5:1 | 6.51:1  |
| light | `warning` on `canvas`               | semantic ink              | 4.5:1 | 6.10:1  |
| light | `warning` on `surface`              | semantic ink              | 4.5:1 | 6.86:1  |
| light | `danger` on `canvas`                | semantic ink              | 4.5:1 | 6.28:1  |
| light | `danger` on `surface`               | semantic ink              | 4.5:1 | 7.06:1  |
| light | `violet` on `canvas`                | semantic ink              | 4.5:1 | 6.98:1  |
| light | `violet` on `surface`               | semantic ink              | 4.5:1 | 7.85:1  |
| light | `info` on `info-soft@surface`       | semantic ink on soft fill | 4.5:1 | 6.48:1  |
| light | `success` on `success-soft@surface` | semantic ink on soft fill | 4.5:1 | 5.65:1  |
| light | `warning` on `warning-soft@surface` | semantic ink on soft fill | 4.5:1 | 6.06:1  |
| light | `danger` on `danger-soft@surface`   | semantic ink on soft fill | 4.5:1 | 5.95:1  |
| light | `violet` on `violet-soft@surface`   | semantic ink on soft fill | 4.5:1 | 6.54:1  |
| light | `accent` on `accent-soft@surface`   | accent on soft fill       | 4.5:1 | 6.26:1  |
| light | `code-ink` on `code-bg`             | code                      | 4.5:1 | 14.95:1 |
| light | `code-muted` on `code-bg`           | code muted                | 4.5:1 | 7.19:1  |
| light | `syn-keyword` on `code-bg`          | syntax                    | 4.5:1 | 9.98:1  |
| light | `syn-string` on `code-bg`           | syntax                    | 4.5:1 | 12.09:1 |
| light | `syn-number` on `code-bg`           | syntax                    | 4.5:1 | 12.78:1 |
| light | `syn-fn` on `code-bg`               | syntax                    | 4.5:1 | 11.05:1 |
| light | `syn-comment` on `code-bg`          | syntax                    | 4.5:1 | 7.19:1  |
| light | `tooltip-ink` on `tooltip-bg`       | tooltip                   | 4.5:1 | 16.82:1 |
| light | `stroke-strong` on `canvas`         | control border            | 3:1   | 3.83:1  |
| light | `stroke-strong` on `surface`        | control border            | 3:1   | 4.31:1  |
| light | `focus` on `canvas`                 | focus ring                | 3:1   | 5.47:1  |
| light | `focus` on `surface`                | focus ring                | 3:1   | 6.15:1  |
| light | `primary` on `surface`              | primary fill              | 3:1   | 5.36:1  |
| light | `info-fill` on `surface`            | status fill               | 3:1   | 4.10:1  |
| light | `success-fill` on `surface`         | status fill               | 3:1   | 3.77:1  |
| light | `warning-fill` on `surface`         | status fill               | 3:1   | 3.19:1  |
| light | `danger-fill` on `surface`          | status fill               | 3:1   | 4.70:1  |
| light | `chart-1` on `surface`              | chart series              | 3:1   | 5.36:1  |
| light | `chart-2` on `surface`              | chart series              | 3:1   | 7.10:1  |
| light | `chart-3` on `surface`              | chart series              | 3:1   | 5.02:1  |
| light | `chart-4` on `surface`              | chart series              | 3:1   | 5.48:1  |
| light | `chart-5` on `surface`              | chart series              | 3:1   | 6.29:1  |
| light | `chart-6` on `surface`              | chart series              | 3:1   | 6.70:1  |

</details>

### Definition of done for UI changes

1. Uses `--ds-*` tokens and `.ds-*` components; no new one-off hex colour for chrome or text.
2. Works in Light and Dark, IT and EN, at 320 → 1920 px; `ds:check` and `ds:contrast` pass.
3. axe-core reports no violation in both themes; keyboard and reduced-motion paths verified.
4. Known limits are written down (no human designer review, no user testing, print and `forced-colors` only spot-checked).

## Application notes — CompTIA Security+ SY0-701 (canonical repository)

- **Role.** Canonical home of the kit; edit `src/ds/` here only, then regenerate `MANIFEST.json` (`node scripts/ds-sync.mjs manifest`) and sync the other four repositories.
- **Header.** `src/components/AppHeader.tsx`: tabs Study / Glossary / Exam (`navVariant="tabs"`, collapse `lg`), AI Trainer in the `actions` slot (label hidden below 640 px), language and theme selectors from the kit.
- **Tailwind bridge.** `src/theme-bridge.css` re-points the Tailwind palette variables per theme (Dark keeps the reference ramp with two AA corrections; Light maps the slate ramp to navy ink / paper and the semantic hues to their dark-on-light variants). It is unlayered on purpose so it wins over Tailwind's `@layer theme`.
- **Tests.** `e2e/header.spec.ts` asserts the header contract at ten widths in IT and EN (no clipping, no overlap, hamburger rightmost), the drawer behaviour, and the theme selector persistence; `tests/AppHeader.test.tsx` covers language/tab semantics.

## Italiano

Un unico linguaggio visivo per cinque applicazioni (CompTIA Security+ SY0-701, Hexsmith, CrackLab, BiteRadar, OSI Cyber
Explorer). La stessa decisione ha sempre lo stesso aspetto: una palette per tema, un header, un selettore del tema, una
libreria di icone, un'unica forma dei componenti. Le applicazioni differiscono per contenuto e per il racconto dell'accento,
mai per la cornice.

### Fonte di verità e sincronizzazione

| Voce                                    | Posizione                                                                                                                                             |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository canonico                     | `COMPTIA-SECURITY-SY0-701` (`src/ds/`, `public/ds-theme-init.js`)                                                                                     |
| Kit (copia identica in ogni repository) | `src/ds/tokens.css`, `components.css`, `Shell.tsx`, `theme.ts`, `messages.ts`, `icons.ts`, `index.ts`, `MANIFEST.json`, `public/ds-theme-init.js`     |
| Integrità                               | `npm run ds:check` (`pnpm ds:check` in Hexsmith) confronta ogni file del kit con `src/ds/MANIFEST.json` (SHA-256) e fallisce se c'è deriva            |
| Flusso di aggiornamento                 | modifica nel repository canonico → `node scripts/ds-sync.mjs manifest` → negli altri repository `npm run ds:sync -- <percorso del checkout canonico>` |
| Gate di contrasto                       | `npm run ds:contrast` verifica in entrambi i temi ogni coppia della tabella (WCAG 2.2 AA)                                                             |

Il kit non si modifica mai in un repository non canonico. Gli stili propri dell'applicazione stanno nel suo CSS e possono solo
_usare_ i token `--ds-*` e le classi `.ds-*`.

### Temi

- Dark è l'identità di riferimento (blu-ardesia profondo, un solo primario ciano). Light è il suo gemello — carta
  blu-grigio freddo, inchiostro navy, stesso primario — progettato a parte, non un'inversione.
- `data-theme="dark|light"` su `<html>`; scelta salvata in `localStorage["ds-theme"]`. Senza scelta salvata decide il
  sistema operativo (`prefers-color-scheme: light` → Light, altrimenti Dark), seguito in tempo reale.
- `public/ds-theme-init.js` imposta il tema in modo sincrono dall'`<head>` prima del primo paint (file esterno: ogni
  applicazione ha `script-src 'self'`). `initTheme(legacyReader)` in `src/ds/theme.ts` poi subentra e migra una sola volta
  l'eventuale chiave del tema precedente dell'applicazione.
- `color-scheme`, `<meta name="theme-color">` e controlli nativi seguono il tema attivo. Le superfici di codice e terminale
  (`--ds-code-*`) restano scure in entrambi i temi.

### Token, componenti, icone

I gruppi di token, l'elenco dei componenti `.ds-*` e le regole sono descritti nella sezione inglese (nomi identici). In breve:
bersagli ≥ 44 px, anello di focus da 2 px uniforme, un solo angolo (8 px controlli, 12 px card, 16 px dialog), font Inter e
JetBrains Mono self-hosted, icone Lucide (griglia 24 px, tratto 1,75) importate da `src/ds/icons.ts`; mai emoji o simboli
Unicode come icone funzionali. Il colore non porta mai il significato da solo.

**Regola della cascata.** Il kit si importa con `@import './ds/components.css' layer(components)`: gli stili dell'applicazione
sugli elementi nudi (`a`, `button`, `input`, titoli) vanno in `@layer base`, altrimenti battono le classi dei componenti.

**Standard dei pulsanti.** Ogni controllo di azione è un `ds-btn`; le applicazioni non ridefiniscono l'aspetto dei pulsanti
con utility o regole proprie (sono ammessi solo i margini di layout). Varianti: `ds-btn` (predefinito), `ds-btn-primary`
(una per vista), `ds-btn-ghost`, `ds-btn-danger`, `ds-btn-success`, `ds-btn-link`; modificatori `ds-btn--sm` (compatto,
sempre alto 44 px), `ds-btn--icon` (solo icona, richiede `aria-label`), `ds-btn--block`. Filtri e interruttori usano
`ds-btn ds-btn--sm` con `aria-pressed`; le scelte esclusive da 2–3 opzioni (IT\|EN, modalità) usano `ds-seg`.

Eccezioni volute (non sono pulsanti di azione): interruttori `role=tab` (`ds-tab`), controlli `role=radio`/`checkbox`/
`menuitem`, card di selezione e righe espandibili, e le interfacce simulate nei mock didattici (per esempio i mock di
posta/chat di BiteRadar). `ds-chip` serve solo per etichette non cliccabili. Niente transizioni di colore sui controlli che
cambiano stato: axe misura il contrasto a metà transizione.

**Geometria in pixel.** Le misure del kit (tipografia, spaziature, raggi, controlli, icone, larghezze di header e
drawer) sono in `px` e non in `rem`: un controllo misura uguale in ogni applicazione, qualunque sia il font radice
dell'app. Lo zoom continua a funzionare; i contenuti dell'app possono restare in `rem`.

**Controlli dell'header.** Hamburger, IT|EN, sole|luna e azioni dello strumento hanno la stessa altezza esterna
(`--ds-header-control`, 36 px) del logo, lo stesso fondo trasparente e lo stesso bordo da 1 px; i pulsanti dei selettori misurano 32 px all'interno. Le voci del drawer sono
sempre `ds-drawer-link` (44 px, 16 px / 600, pieno primario se corrente, icona iniziale opzionale) e non si
ridefiniscono per app. Il CSS dell'app non incluso in un layer batte il kit: le regole globali sugli elementi nudi
vanno in `@layer base`.

**Standard dei contenuti.** `src/ds/content.css` va importato senza layer (dopo `components.css`) e fissa le proprietà che
devono essere identiche in ogni applicazione, qualunque utility del framework sia usata: peso di titoli e intestazioni
di tabella (700), campi dei moduli (alti 44 px, testo 16 px perché iOS non faccia zoom, bordo `--ds-stroke-strong`,
raggio 8 px), link sottolineati nei paragrafi e una sola famiglia monospace per il codice (blocco 14 px, inline 0,9 em).
Le card sono piatte (`--ds-shadow-card: none`) con bordo 1 px, raggio 12 px e padding `--ds-card-pad` (20 px). Le
dimensioni del testo vengono da un'unica scala (12/14/16/18/20/24/30 px): il testo corrente non scende sotto 14 px, i 12 px
sono riservati a didascalie, badge ed etichette, e il testo dei contenuti va a capo invece di essere troncato.

Il padding delle card segue il livello di annidamento e il contenuto: 20 px per le card principali, 16 px per quelle intermedie,
12 px per i riquadri annidati e 8 px per le righe compatte; nulla viene tagliato, il contenuto va a capo.

**Standard di pagina (kit v2.1.0).** Ogni vista principale usa la stessa cornice e la stessa intestazione, così le
applicazioni si leggono come un'unica famiglia: cornice `.ds-page` (stessa larghezza massima e stesso padding orizzontale di
`.ds-header-inner`: il bordo sinistro del contenuto è allineato al logo, il destro all'ultimo controllo dell'header; i testi
lunghi si limitano con `max-width` sul testo, mai restringendo la pagina); intestazione `.ds-page-head` = `.ds-eyebrow`
(occhiello in accento, sans 14 px semibold, senza maiuscoletto) + `h1.ds-h1` (30 px, 40 px da 1024 px, -0,025em) +
`.ds-lead` (18 px da 640 px, max 62ch), con 48 px di respiro sotto l'intestazione e sopra ogni sezione, con `.ds-page-head-meta` facoltativo e
`.ds-page-head--split` per gli strumenti di pagina a destra; l'intestazione non sta mai dentro una card né ha barra laterale.
Solo nella vista di atterraggio `.ds-hero` sostituisce l'intestazione (uno per applicazione): velatura, barra laterale
accento→primario da 4 px, griglia puntinata; `.ds-hero-title` (unica misura «display», 30 → 40 px da 1024 px),
`.ds-hero-lead`, `.ds-hero-note`, `.ds-hero-actions` (impilate a tutta larghezza sotto 640 px); `.ds-hero--split` accetta
due figli, colonna principale e `<aside>`. Sezioni: `.ds-section-head` = `h2.ds-h2` (+ una riga attenuata) (+ conteggio o
azione in coda). Il gruppo della navigazione nell'header si adatta alle sue schede (`width: fit-content`).

### Contratto dell'header

`[ marchio ] [ navigazione ] [ azioni dell'app ] [ IT | EN ] [ sole | luna ] [ menu ]`: l'hamburger è **sempre il controllo più a
destra**. La navigazione è in linea dal breakpoint di collasso (`lg` 1024 px di default; `md` o `xl` per applicazione in base
alla larghezza dei contenuti); sotto, passa in un drawer a destra con focus trap, `Esc`, clic sull'overlay, blocco dello
scroll e ritorno del focus all'hamburger. Il selettore lingua mostra `IT` / `EN` con nome accessibile autonimo
(`IT · Italiano`, `EN · English`); il selettore tema è un controllo segmentato sole | luna (`Modalità chiara` / `Modalità
scura`) con `aria-pressed`. Le azioni specifiche (ricerca, guida, AI, wizard…) stanno nello slot `actions` su schermi larghi e
nel drawer su quelli stretti.

### Responsive e accessibilità

Matrice obiettivo: 320, 375, 390, 430, 768, 1024, 1440, 1920 px, verticale e orizzontale, zoom al 200 % e ingrandimento
del testo; nessuno scroll orizzontale della pagina (WCAG 1.4.10). Ciò che è stato davvero eseguito è registrato in `docs/ROADMAP.md` di ciascun repository. Tabelle e blocchi di codice larghi scorrono in una
regione propria con `tabindex="0"`. Focus sempre visibile, uso completo da tastiera, link "salta al contenuto", un solo
`h1` per vista, `prefers-reduced-motion` rispettato. Contrasto del testo ≥ 4,5:1 e UI non testuale ≥ 3:1 (tabella sopra,
verificata da `ds:contrast`); ogni applicazione è inoltre scansionata con axe-core nei due temi a 1440 e 390 px. Italiano e
inglese sono equivalenti: ogni stringa esiste in entrambi i cataloghi e i nomi delle lingue sono autonimi.

### Definition of done per le modifiche UI

1. Usa token `--ds-*` e componenti `.ds-*`; nessun nuovo colore esadecimale isolato per cornice o testo.
2. Funziona in Light e Dark, IT ed EN, da 320 a 1920 px; `ds:check` e `ds:contrast` passano.
3. axe-core senza violazioni nei due temi; percorsi da tastiera e a movimento ridotto verificati.
4. I limiti noti sono scritti (nessuna revisione di un designer umano né test con utenti reali; stampa e `forced-colors` solo a campione).

## Note applicative — CompTIA Security+ SY0-701

- **Ruolo.** Sede canonica del kit: `src/ds/` si modifica solo qui, poi si rigenera `MANIFEST.json` (`node scripts/ds-sync.mjs manifest`) e si sincronizzano gli altri quattro repository.
- **Header.** `src/components/AppHeader.tsx`: tab Studio / Glossario / Esame (`navVariant="tabs"`, collasso `lg`), AI Trainer nello slot `actions` (etichetta nascosta sotto 640 px), selettori lingua e tema dal kit.
- **Bridge Tailwind.** `src/theme-bridge.css` ricollega le variabili della palette Tailwind per tema (Dark mantiene la scala di riferimento con due correzioni AA; Light mappa la scala slate su inchiostro navy / carta e i colori semantici sulle varianti scure su chiaro). È volutamente non layerato per prevalere su `@layer theme` di Tailwind.
- **Test.** `e2e/header.spec.ts` verifica il contratto dell'header a dieci larghezze in IT ed EN (nessun taglio, nessuna sovrapposizione, hamburger più a destra), il drawer e la persistenza del tema; `tests/AppHeader.test.tsx` copre lingua e semantica dei tab.

<!-- ds-canonical:end (notes above are application-specific) -->
