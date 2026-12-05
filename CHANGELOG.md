# Changelog

All notable changes to CrackLab are documented in this file. The project follows
[Semantic Versioning](https://semver.org/) and keeps this structure compatible with
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

- Navigation is now organised in seven sections (Overview, Guide, Tools, Labs, Simulations, Glossary, Assessment) with canonical paths (`/guida/`, `/strumenti/`, `/laboratori/`, `/simula/`, `/glossario/`, `/verifica/`); the previous paths `/prova/`, `/capisci/`, `/progetta/` and `/studia/` keep working as tested aliases and stay pre-rendered offline. Added the Authentication Event Viewer lab (synthetic 4625/4624 events, deterministic engine, six-part feedback), a glossary page and an assessment with review. Synthetic data and local processing only.

- La navigazione è ora organizzata in sette sezioni (Panoramica, Guida, Strumenti, Laboratori, Simulazioni, Glossario, Verifica) con percorsi canonici (`/guida/`, `/strumenti/`, `/laboratori/`, `/simula/`, `/glossario/`, `/verifica/`); i percorsi precedenti `/prova/`, `/capisci/`, `/progetta/` e `/studia/` continuano a funzionare come alias testati e restano pre-renderizzati offline. Aggiunti il laboratorio Visualizzatore di eventi di autenticazione (eventi 4625/4624 sintetici, motore deterministico, feedback in sei parti), una pagina Glossario e una Verifica con ripasso. Solo dati sintetici ed elaborazione locale.

- Header navigation now collapses into the hamburger drawer only when it does not fit (measured before paint instead of fixed breakpoints), inline tabs are a single 36 px row, the header is 57 px high with or without the navigation, and the brand title wraps instead of being truncated.

- La navigazione dell'header passa nel menu hamburger solo quando non entra (misurata prima del paint invece di soglie fisse), i tab inline sono su un'unica riga alta 36 px, l'header è alto 57 px con o senza navigazione e il titolo del brand va a capo invece di essere troncato.

- Added the shared learning-lab documentation: `docs/LEARNING_MODEL.md`, `docs/SCENARIO_STANDARD.md` and `docs/COVERAGE_MATRIX.md` (AS-IS to TO-BE migration matrix with verified baseline), plus a new evolution section in `docs/ROADMAP.md`. Documentation only; no behaviour change.

- Aggiunta la documentazione comune dei laboratori: `docs/LEARNING_MODEL.md`, `docs/SCENARIO_STANDARD.md` e `docs/COVERAGE_MATRIX.md` (matrice di migrazione AS-IS → TO-BE con baseline verificata), più una nuova sezione di evoluzione in `docs/ROADMAP.md`. Solo documentazione; nessun cambio di comportamento.

- Selected controls now keep their solid primary fill on touch screens (hover rules no longer override `aria-pressed`/`aria-selected`/`aria-current` and run only under `@media (hover: hover)`), action buttons carry one summarising word instead of a sentence (full text kept in the accessible name where the word alone is ambiguous) and stacked blocks inside a panel never touch (20 px rhythm in the Hexsmith tool panels).

- I controlli selezionati mantengono il riempimento primario pieno anche su touch (le regole hover non sovrascrivono più `aria-pressed`/`aria-selected`/`aria-current` e agiscono solo con `@media (hover: hover)`), i pulsanti d'azione riportano una sola parola riassuntiva invece di una frase (testo completo nel nome accessibile dove la sola parola è ambigua) e i blocchi impilati in un pannello non si toccano mai (ritmo di 20 px nei pannelli di Hexsmith).

### Added

- Unified the look of every section across the five apps: header controls and brand mark share one 36 px height (hamburger, IT|EN, sun|moon, actions); drawers share one link style with icons; cards are flat with a 1 px stroke, 12 px radius and 20 px padding; headings, table headers and form fields (44 px, 16 px text, strong stroke) follow one standard in the new unlayered `src/ds/content.css`; type sizes snap to one scale (12–30 px) with body copy never below 14 px; truncated content text now wraps; the kit is pixel-based so controls no longer depend on an app's root font size. Content, logic and security are unchanged.
- Uniformato l'aspetto di ogni sezione nelle cinque app: i controlli dell'header e il logo hanno la stessa altezza di 36 px (hamburger, IT|EN, sole|luna, azioni); i drawer condividono lo stesso stile di link con icone; le card sono piatte con bordo 1 px, raggio 12 px e padding 20 px; titoli, intestazioni di tabella e campi dei moduli (44 px, testo 16 px, bordo marcato) seguono un unico standard nel nuovo `src/ds/content.css` senza layer; le dimensioni del testo seguono un'unica scala (12–30 px) con il testo corrente mai sotto 14 px; il testo dei contenuti troncato ora va a capo; il kit è espresso in pixel, così i controlli non dipendono più dal font di base dell'app. Contenuti, logica e sicurezza invariati.
- Professional UX/UI redesign: a cooler blue-graphite dark theme and a clean cool light theme, both with a fully
  WCAG AA-verified token palette (text and UI contrast checked in each theme); a fluid headline scale, shared
  elevation and shape tokens, and an always-dark code/value surface. A sticky header carries an inline-SVG brand
  mark; the language and theme switches become segmented controls — the language shown as `IT` / `EN` and the theme
  as a moon (dark) / sun (light), each with `aria-pressed` and the visible label kept inside the accessible name.
- Add a bilingual "Simulate" path: six guided practice simulations on synthetic-only data (RFC 5737 addresses, `.example` domains), each with a live control wired to the real engines (offline work, authentication logs, time/cost estimate, exposure lookup, single-factor policy) and three claims to judge — spelling out what you observe, what it means, what you cannot conclude and the recommended action. Difficulty and case-type filters, a dismissible info note (Escape/outside click), and dangerous artifacts (commands, links) shown inert and never run or opened.
- Tool-faithful Simulate mockups: the incident-artifacts scenario becomes an inert hashcat command builder (selectable `-m`/`-a`/`-w` flags and `-O`/`--show`, the command assembled live and a simulated, illustrative status block shown on request — never executed, no file or network access), and the SSO scenario gains a structured log inspector (outcome/source filters over a synthetic access log on RFC 5737 addresses and `@example.com` users, with a summary that surfaces the password-spraying signal). Dangerous artifacts stay inert; everything is synthetic and declared.
- Add a bilingual "Study" path: a two-level study guide of six modules, each aligned with one Simulate scenario and split into a Basic track (objectives, intuition, guided parameters, common mistakes) and an Advanced track (internal mechanisms, verified standards, edge cases, signal correlation, limits), plus an operational checklist (before/during/after and "what NOT to deduce") and a shared contextual glossary as dismissible tooltips (Escape/outside click). Theory and practice link to each other in both directions, every module references only tools the app really has, and only real, already-present standards are cited (NIST SP 800-63B, zxcvbn). The route is pre-rendered for offline use.
- Add a bilingual guided-experiment index with localized browser titles.

- Fixed offline work comparisons and aggregate authentication logs for comparing rate limits, lockout, delay, correlation and MFA.
- Guided learning paths, optional quizzes and fixed-content teaching cards in Italian and English.
- Configurable KDF measurements, synthetic-only reports, policy and passphrase experiments, an offline bundle and a separately consented padded breach lookup.
- Immediate invalidation of previous estimates, bounded sample length and explicit handling of numeric range errors.

- Bilingual expandable estimate provenance: algorithm parameters, hardware, dataset rate, sources/dates, hourly pricing and formulas, with scenario-aware regression tests.

- Developer lab: MD5, SHA-256, bcrypt (cost 12) and Argon2id (m=19MiB, t=2, p=1) really run in a Web Worker on a fixed synthetic string (never the typed sample), with parameter clamping and an 8 s timeout; results are labelled measured (single run on this device) and derived (slowdown factor).

### Changed

- Unified every button across the ecosystem on the shared `ds-btn` family (default, primary, ghost, danger, success, link; `--sm`, `--icon`, `--block`): same 44 px height, 8 px radius, type and states in all five apps, toggles and filters use `ds-btn--sm` with `aria-pressed`, per-app button styles removed. Exceptions (tabs, radio/checkbox controls, selection cards, training mock-ups) are documented in `docs/DESIGN_SYSTEM.md`.

- Unificati tutti i pulsanti dell'ecosistema sulla famiglia condivisa `ds-btn` (predefinito, primary, ghost, danger, success, link; `--sm`, `--icon`, `--block`): stessa altezza di 44 px, raggio di 8 px, tipografia e stati nelle cinque app; interruttori e filtri usano `ds-btn--sm` con `aria-pressed`; rimossi gli stili di pulsante propri di ogni app. Le eccezioni (tab, controlli radio/checkbox, card di selezione, mock didattici) sono documentate in `docs/DESIGN_SYSTEM.md`.

- Re-aligned the interface to the ecosystem design system v2.0.0 (single header with right-hand hamburger drawer, shared IT|EN and sun|moon selectors, `ds-theme` storage key with migration of the previous preference); content, logic and security mechanisms unchanged.

### Fixed

- Restore only valid preferences and keep the interface usable when browser storage is blocked.
- Load the Learn, Design and breach-check routes separately and enforce their JavaScript budgets.

- Restore reproducible installation by constraining TypeScript to the supported 6.0 series.
- Clarify that scenarios keep the same guess rank and that device-local KDF measurements are separate from the rate assumptions.
- Let keyboard users close the mobile menu with Escape and return focus to the menu button.

### Italiano

- Interfaccia riallineata al design system v2.0.0 dell'ecosistema (header unico con drawer hamburger a destra, selettori IT|EN e sole|luna condivisi, chiave `ds-theme` con migrazione della preferenza precedente); contenuti, logica e meccanismi di sicurezza invariati.
- Redesign UX/UI professionale: tema scuro blu-grafite più freddo e tema chiaro pulito, entrambi con palette di
  token verificata WCAG AA (contrasto di testo e UI controllato in ciascun tema); scala dei titoli fluida, token
  condivisi di forma ed elevazione e superficie del codice/valore sempre scura. Header sticky con brand mark in SVG
  inline; i selettori di lingua e tema diventano controlli segmentati — la lingua mostrata come `IT` / `EN` e il
  tema come luna (scuro) / sole (chiaro), ciascuno con `aria-pressed` e l'etichetta visibile mantenuta nel nome
  accessibile.
- Nuovo percorso «Simula»: sei simulazioni pratiche guidate su soli dati sintetici (indirizzi RFC 5737, domini `.example`), ciascuna con un controllo reale collegato ai motori esistenti e tre affermazioni da giudicare, con cosa si osserva, cosa significa, cosa non puoi concludere e l'azione consigliata. Filtri per difficoltà e tipo di caso, nota informativa che si chiude con Esc o clic esterno, e artefatti pericolosi (comandi, link) mostrati inerti e mai eseguiti o aperti.
- Mockup più fedeli in «Simula»: lo scenario degli artefatti diventa un command-builder hashcat inerte (flag `-m`/`-a`/`-w` e `-O`/`--show` selezionabili, comando assemblato dal vivo e blocco di stato simulato e illustrativo mostrato su richiesta — mai eseguito, nessun accesso a file o rete), e lo scenario SSO guadagna un ispettore di log strutturato (filtri Esito/Sorgente su un log sintetico con indirizzi RFC 5737 e utenti `@example.com`, con un riepilogo che rende visibile il segnale del password spraying). Gli artefatti pericolosi restano inerti; tutto è sintetico e dichiarato.
- Nuovo percorso «Studia»: guida allo studio a due livelli di sei moduli, ciascuno allineato a uno scenario di Simula e diviso in un binario Base (obiettivi, intuizione, parametri guidati, errori comuni) e uno Avanzato (meccanismi interni, standard verificati, casi limite, correlazione tra segnali, limiti), più una checklist operativa (prima/durante/dopo e «cosa NON dedurre») e un glossario contestuale condiviso a tooltip (chiusura con Esc o clic esterno). Teoria e pratica si rimandano a vicenda nelle due direzioni, ogni modulo descrive solo strumenti che l'app possiede davvero e cita solo standard reali già presenti (NIST SP 800-63B, zxcvbn). La rotta è pre-renderizzata per l'uso offline.
- Indice bilingue degli esperimenti e titoli delle schede localizzati.
- Ripristino delle sole preferenze valide, anche con gestione dello storage bloccato, e caricamento separato dei percorsi con budget verificato.

- Il menu mobile si chiude con Escape e riporta il focus al pulsante di apertura.
- Laboratorio sviluppatori: esecuzione reale di MD5, SHA-256, bcrypt e Argon2id in un Web Worker su stringa sintetica, con limiti di parametri e timeout; risultati etichettati misurato/derivato.
- Dettagli IT/EN delle stime con parametri, hardware, fonti, date, prezzi e formule.
- Installazione riproducibile con TypeScript compatibile; documentazione allineata alle funzionalità disponibili.

## [0.1.0] - 2026-10-30

### Added

- Repository foundations aligned with the house template: GPL-3.0 licence, bilingual IT/EN README,
  `CONTRIBUTING`, `SECURITY`, `CODE_OF_CONDUCT`, `ROADMAP` at root, and a `.github` set (CODEOWNERS,
  issue/PR templates, managed labels, dependabot).
- Toolchain and quality gates: TypeScript strict, Vite 8, Tailwind 4, ESLint with privacy/no-cracker
  guardrails, Prettier, Vitest + fast-check, Playwright + axe, Size Limit, Lighthouse CI config,
  gitleaks/osv policies, and a `verify` pipeline wired into CI.
- Fase 0 estimation model: versioned `benchmarks.json` and `pricing.json` with `source`/`date`/`kind`,
  pure time and cost formulas across three declared scenarios, and tests (expected monotonicity,
  provenance presence, a 12-month freshness warning, property-based checks).
- `StrengthMeter` and the MVP "Prova" screen: local predictability estimate with zxcvbn-ts (IT/EN
  dictionaries lazy-loaded), the same password compared across MD5/SHA-256/bcrypt/Argon2id by order of
  magnitude and illustrative cost, a lesson and an actionable defense, bilingual UI and full keyboard access.
- Verifiable privacy: strict CSP and security headers in `vercel.json`, no third-party scripts or fonts,
  an anti-autofill sample input that is never persisted, and a Playwright network-privacy test that asserts
  nothing leaves the browser while typing and computing.

### Security

- The application is static and client-side: it introduces no backend, telemetry, credential collection,
  real cracking, or offensive traffic. The sample password is held in memory only and never persisted.
