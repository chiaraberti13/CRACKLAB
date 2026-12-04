# Design system

<p align="center"><a href="#english">🇬🇧 English</a> · <a href="#italiano">🇮🇹 Italiano</a></p>

## English

The "laboratory" visual system. Tokens live in `src/index.css` under Tailwind v4 `@theme`, so components never
hard-code hex values; Tailwind generates the matching utilities (`bg-surface`, `text-ink-muted`, `text-attack`, …).

### Semantic meaning of colour

- **Attack = red** (`--color-attack`), **defense = bronze/gold** (`--color-defense`), **assumption = neutral gray**
  (`--color-assumption`). Colour never carries meaning alone: every state also has text and/or an icon.
- A cool blue-graphite base (canvas → surface → `--color-surface-subtle`) reads as a lab console; a single
  instrument-teal accent (`--color-accent`) carries focus and interactive emphasis.
- The code/value surface (`--color-code-bg` + `--color-code-ink` / `--color-code-muted`) stays dark in **both**
  themes — a terminal readout is always a terminal.

### Typography, layout and elevation

- Fonts: Inter and JetBrains Mono variable, self-hosted from `@fontsource-variable` (no third-party font requests); see "Studio Design System condiviso (DS-01)" below.
- A fluid headline scale (`--text-2xl`, `--text-3xl` via `clamp()`) holds the hierarchy from phone to desktop;
  smaller steps keep Tailwind's defaults for predictable body rhythm.
- Shared shape and depth tokens: `--radius-card`, `--radius-control`, `--radius-pill`, and one theme-aware
  `--shadow-card` give panels and cards a single, restrained elevation.
- A sticky translucent header (`.app-header`) carries a small inline-SVG brand mark (the cracking hourglass) and
  the controls; underline tabs (`.path-link`) mark the active path.

### Controls

- The language and theme switches are **segmented controls** (`.seg`): the language shows `IT` / `EN` (with the
  full language name exposed to assistive tech, satisfying WCAG 2.5.3), the theme shows a **moon** for dark and a
  **sun** for light. The active option carries `aria-pressed` and a raised surface.

### Honesty in data display

Numbers are shown as **orders of magnitude** ("seconds / days / centuries"), never 12-decimal figures, and every
figure carries a provenance badge: `measured` / `derived` / `assumption`.

### Accessibility

Every text/background pairing is verified against WCAG AA (4.5:1 for text, 3:1 for UI) in **both** the dark and the
light theme. Focus is always visible; `prefers-reduced-motion` is honoured. See `docs/ACCESSIBILITY.md`.

## Italiano

Sistema visivo "laboratorio". I token sono in `src/index.css` sotto `@theme` di Tailwind v4: i componenti non
scrivono mai valori esadecimali e Tailwind genera le utility corrispondenti.

### Significato semantico del colore

**Attacco = rosso**, **difesa = bronzo/oro**, **ipotesi = grigio neutro**. Il colore non porta mai il significato
da solo: ogni stato ha anche testo e/o icona. Base fredda blu-grafite (canvas → surface → `--color-surface-subtle`)
come una console da laboratorio, un solo accento teal per focus ed enfasi. La superficie del codice/valore
(`--color-code-bg` + `--color-code-ink` / `--color-code-muted`) resta scura in **entrambi** i temi.

### Tipografia, layout ed elevazione

- Font solo di sistema (nessun font di terze parti): `system-ui` per l'interfaccia, uno stack mono nitido per i valori.
- Scala dei titoli fluida (`--text-2xl`, `--text-3xl` con `clamp()`) che tiene la gerarchia dal telefono al desktop.
- Token condivisi di forma e profondità: `--radius-card`, `--radius-control`, `--radius-pill` e un unico
  `--shadow-card` sensibile al tema danno a pannelli e card un'elevazione coerente e sobria.
- Header sticky traslucido (`.app-header`) con un piccolo brand mark in SVG inline (la clessidra del cracking) e i
  controlli; tab con sottolineatura (`.path-link`) per il percorso attivo.

### Controlli

- Lingua e tema sono **controlli segmentati** (`.seg`): la lingua mostra `IT` / `EN` (con il nome completo esposto
  alle tecnologie assistive, conforme a WCAG 2.5.3), il tema mostra una **luna** per lo scuro e un **sole** per il
  chiaro. L'opzione attiva ha `aria-pressed` e una superficie in rilievo.

### Onestà nella visualizzazione

Numeri per **ordine di grandezza**, mai cifre a falsa precisione, con etichetta di provenienza
`misurato` / `derivato` / `ipotesi`.

### Accessibilità

Ogni coppia testo/sfondo è verificata contro WCAG AA (4,5:1 per il testo, 3:1 per gli elementi UI) in **entrambi** i
temi, scuro e chiaro. Focus sempre visibile; `prefers-reduced-motion` rispettato. Vedi `docs/ACCESSIBILITY.md`.

## Studio Design System condiviso (DS-01)

Dal 2026-12-04 la presentazione di CrackLab usa il design system condiviso della famiglia Studio (riferimento: COMPTIA-SECURITY-SY0-701), vendorizzato in `src/design-system.css` (identico negli altri repository; si modifica solo in modo coordinato).

- **Token** `--ds-*` (canvas, surface, ink, accent, primary, stroke, focus, feedback, raggi, ombre, spaziature, font). Night è il default; Day si attiva con `data-theme="light"` su `<html>`; `.ds-theme-day` forza Day su un sottoalbero (usato per le simulazioni che replicano un'app reale chiara).
- **Componenti** `.ds-header`, `.ds-brand`, `.ds-tabs`/`.ds-tab`, `.ds-seg` (lingua IT/EN e tema sole|luna con `aria-pressed`), `.ds-btn`/`.ds-btn-primary`, focus visibile uniforme (`outline: 2px solid var(--ds-focus)`).
- **Tipografia**: Inter e JetBrains Mono variable, self-hosted via `@fontsource-variable` (solo subset latin/latin-ext, `font-src 'self'` invariato: nessuna richiesta a terze parti).
- **Colore**: primario cyan-700 `#155e75` con testo bianco (≥ 4,5:1 in Day e Night); gli accenti chiari di Night non sono mai usati come riempimento con testo chiaro. Day e Night verificati con axe (WCAG 2.2 AA).
- **Integrazione**: i token storici del progetto sono alias di `--ds-*` in `src/index.css`; import del design system layer(components).
- **Ordine controlli header**: lingua IT|EN, poi tema sole|luna; etichette Day/Night localizzate nel catalogo i18n.
- **Verifiche**: test unitari 88/88, e2e 61/61 (Chromium, axe AA Day/Night incluso), `tsc`, `eslint` e `prettier --check` puliti.
- **Limiti dichiarati**: nessuna revisione di un designer umano né test con utenti reali; stampa e `forced-colors` non verificati sistematicamente.
