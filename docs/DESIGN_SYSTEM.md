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

- System-only font stacks (no third-party fonts): `system-ui` for the UI, a sharp coding stack for `--font-mono`.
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
