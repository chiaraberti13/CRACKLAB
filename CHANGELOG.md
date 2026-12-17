# Changelog

All notable changes to CrackLab are documented in this file. The project follows
[Semantic Versioning](https://semver.org/) and keeps this structure compatible with
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

- Header navigation is now clustered into four themed areas (Learn: Overview, Guide, Glossary · Practice: Labs, Simulations · Tools · Verify) while every one of the seven sections stays individually clickable. In the single-row header the clusters are marked with thin dividers (so the row never collapses to the drawer early); in the drawer each cluster shows a visible heading. Presentation only — no path, destination, model or content change.

- La navigazione dell'header è ora raggruppata in quattro aree tematiche (Impara: Panoramica, Guida, Glossario · Pratica: Laboratori, Simulazioni · Strumenti · Verifica), pur restando ogni singola delle sette sezioni raggiungibile. Nell'header a riga singola i gruppi sono segnati da separatori sottili (così la riga non collassa anticipatamente nel drawer); nel drawer ogni gruppo mostra un'intestazione visibile. Sola presentazione: nessun cambio di percorsi, destinazioni, modello o contenuti.

- Navigation is now organised in seven sections (Overview, Guide, Tools, Labs, Simulations, Glossary, Assessment) with canonical paths (`/guida/`, `/strumenti/`, `/laboratori/`, `/simula/`, `/glossario/`, `/verifica/`); the previous paths `/prova/`, `/capisci/`, `/progetta/` and `/studia/` keep working as tested aliases and stay pre-rendered offline. Added the Authentication Event Viewer lab (synthetic 4625/4624 events, deterministic engine, six-part feedback), a glossary page and an assessment with review. Synthetic data and local processing only.

- La navigazione è ora organizzata in sette sezioni (Panoramica, Guida, Strumenti, Laboratori, Simulazioni, Glossario, Verifica) con percorsi canonici (`/guida/`, `/strumenti/`, `/laboratori/`, `/simula/`, `/glossario/`, `/verifica/`); i percorsi precedenti `/prova/`, `/capisci/`, `/progetta/` e `/studia/` continuano a funzionare come alias testati e restano pre-renderizzati offline. Aggiunti il laboratorio Visualizzatore di eventi di autenticazione (eventi 4625/4624 sintetici, motore deterministico, feedback in sei parti), una pagina Glossario e una Verifica con ripasso. Solo dati sintetici ed elaborazione locale.

- Header navigation now collapses into the hamburger drawer only when it does not fit (measured before paint instead of fixed breakpoints), inline tabs are a single 36 px row, the header is 57 px high with or without the navigation, and the brand title wraps instead of being truncated.

- La navigazione dell'header passa nel menu hamburger solo quando non entra (misurata prima del paint invece di soglie fisse), i tab inline sono su un'unica riga alta 36 px, l'header è alto 57 px con o senza navigazione e il titolo del brand va a capo invece di essere troncato.

- Added the shared learning-lab documentation: `docs/LEARNING_MODEL.md`, `docs/SCENARIO_STANDARD.md` and `docs/COVERAGE_MATRIX.md` (AS-IS to TO-BE migration matrix with verified baseline), plus a new evolution section in `docs/ROADMAP.md`. Documentation only; no behaviour change.

- Aggiunta la documentazione comune dei laboratori: `docs/LEARNING_MODEL.md`, `docs/SCENARIO_STANDARD.md` e `docs/COVERAGE_MATRIX.md` (matrice di migrazione AS-IS → TO-BE con baseline verificata), più una nuova sezione di evoluzione in `docs/ROADMAP.md`. Solo documentazione; nessun cambio di comportamento.

- Selected controls now keep their solid primary fill on touch screens (hover rules no longer override `aria-pressed`/`aria-selected`/`aria-current` and run only under `@media (hover: hover)`), action buttons carry one summarising word instead of a sentence (full text kept in the accessible name where the word alone is ambiguous) and stacked blocks inside a panel never touch (20 px rhythm in the Hexsmith tool panels).

- I controlli selezionati mantengono il riempimento primario pieno anche su touch (le regole hover non sovrascrivono più `aria-pressed`/`aria-selected`/`aria-current` e agiscono solo con `@media (hover: hover)`), i pulsanti d'azione riportano una sola parola riassuntiva invece di una frase (testo completo nel nome accessibile dove la sola parola è ambigua) e i blocchi impilati in un pannello non si toccano mai (ritmo di 20 px nei pannelli di Hexsmith).

### Added

- Global footer on every page: a short educational / synthetic-data note, a link to the source code and the GPL-3.0 licence, and the current language. It gives the product a finished, consistent frame; the scenario safety invariant (no live links inside the simulation content) is unchanged — the footer links are app chrome.
- Unified card system and iconography: the "Capisci" (Learn) index now uses the same card grid as Simulate and Study (previously a list of underlined links), each card carrying a section icon, the lesson question and a topic tag. A small, coherent inline-SVG icon set (one 24×24 grid, uniform stroke, `currentColor`, `aria-hidden`) marks the five sections on the home "How it works" cards and the Learn index. Icons are decorative only — the visible section name always sits beside them. Presentation only — no content changes.
- Result visualization: a reusable comparative bar chart shows the attack time and illustrative cost of the four storage algorithms (MD5, SHA-256, bcrypt, Argon2id) side by side, in the "Prova" comparison and in the Simulate time/cost scenario. Bars sit on a shared order-of-magnitude scale (each step ×10); the exact value, a provenance badge (measured / derived / assumption) and the algorithm name are always printed as text beside each bar, so the chart is fully usable with colour removed and by screen readers. Fast hashes (attacker tone, diagonal texture) read differently from slow KDFs (defender tone) without relying on colour, in both themes. Same model figures, a new shape — no estimate or formula changes.
- Consistent page shell: the full `CrackLab` title and tagline hero now appears only on the home screen. Each sub-page (Learn, Design, Simulate, Study, Pwned Passwords) leads with its own section heading and carries a single screen-reader `<h1>` (`Section · CrackLab`), removing the repeated hero so content starts at the top. Presentation only — the model, estimates, privacy guarantees and content are unchanged.
- Professional UX/UI redesign: a cooler blue-graphite dark theme and a clean cool light theme, both with a fully
  WCAG AA-verified token palette (text and UI contrast checked in each theme); a fluid headline scale, shared
  elevation and shape tokens, and an always-dark code/value surface. A sticky header carries an inline-SVG brand
  mark; the language and theme switches become segmented controls — the language shown as `IT` / `EN` and the theme
  as a moon (dark) / sun (light), each with `aria-pressed` and the visible label kept inside the accessible name.
- Add a bilingual "Simulate" path: six guided practice simulations on synthetic-only data (RFC 5737 addresses, `.example` domains), each with a live control wired to the real engines (offline work, authentication logs, time/cost estimate, exposure lookup, single-factor policy) and three claims to judge — spelling out what you observe, what it means, what you cannot conclude and the recommended action. Difficulty and case-type filters, a dismissible info note (Escape/outside click), and dangerous artifacts (commands, links) shown inert and never run or opened.
- Refine the brand mark and favicon into a cleaner, single-accent geometric hourglass (settled sand at the base), consistent between the header and the tab icon and theme-aware in the header.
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

- The sample-password field now follows the theme: in light mode it is a light surface with dark text (previously an always-dark code surface that clashed with the page). The dark code surface is kept only for read-only value/command displays.
- Unify the recurring navigation microcopy: Simulate and Study now use the same "Back to the index" wording, and the cross-links read in parallel ("Open the linked study module" / "Open the linked simulation").
- Restore only valid preferences and keep the interface usable when browser storage is blocked.
- Load the Learn, Design and breach-check routes separately and enforce their JavaScript budgets.

- Restore reproducible installation by constraining TypeScript to the supported 6.0 series.
- Clarify that scenarios keep the same guess rank and that device-local KDF measurements are separate from the rate assumptions.
- Let keyboard users close the mobile menu with Escape and return focus to the menu button.

### Italiano

- Footer globale su ogni pagina: una breve nota didattica / dati sintetici, un collegamento al codice sorgente e alla licenza GPL-3.0 e la lingua attiva. Dà al prodotto una cornice coerente e finita; l'invariante di sicurezza degli scenari (nessun link attivo nel contenuto della simulazione) resta invariato — i link del footer sono «chrome» dell'app.
- Sistema di card unico e iconografia: l'indice di «Capisci» usa ora la stessa griglia a card di «Simula» e «Studia» (prima era una lista di link sottolineati), con icona di sezione, la domanda della lezione e un'etichetta di argomento per ogni card. Un set di icone SVG inline coerente (unica griglia 24×24, stroke uniforme, `currentColor`, `aria-hidden`) marca le cinque sezioni nelle card «Come funziona» della home e nell'indice di Capisci. Le icone sono solo decorative: il nome visibile della sezione è sempre accanto. Solo presentazione: nessuna modifica ai contenuti.
- Visualizzazione dei risultati: un grafico a barre comparativo riusabile mostra fianco a fianco il tempo e il costo illustrativo dell'attacco per i quattro algoritmi di conservazione (MD5, SHA-256, bcrypt, Argon2id), nel confronto di «Prova» e nello scenario tempo/costo di «Simula». Le barre sono su una scala condivisa a ordini di grandezza (ogni passo ×10); il valore esatto, l'etichetta di provenienza (misurato / derivato / ipotesi) e il nome dell'algoritmo sono sempre riportati come testo accanto a ogni barra, così il grafico resta pienamente leggibile senza colore e con screen reader. Gli hash veloci (tono attaccante, texture diagonale) si distinguono dai KDF lenti (tono difensore) anche senza colore, nei due temi. Stessi numeri del modello, nuova forma: nessuna modifica a stime o formule.
- Struttura di pagina coerente: il titolo `CrackLab` con tagline compare ora solo nella home. Ogni sotto-pagina (Capisci, Progetta, Simula, Studia, Pwned Passwords) si apre con il proprio titolo di sezione e mantiene un unico `<h1>` per screen reader (`Sezione · CrackLab`), eliminando l'hero ripetuto così il contenuto parte dall'alto. Solo presentazione: modello, stime, garanzie di privacy e contenuti restano invariati.
- Redesign UX/UI professionale: tema scuro blu-grafite più freddo e tema chiaro pulito, entrambi con palette di
  token verificata WCAG AA (contrasto di testo e UI controllato in ciascun tema); scala dei titoli fluida, token
  condivisi di forma ed elevazione e superficie del codice/valore sempre scura. Header sticky con brand mark in SVG
  inline; i selettori di lingua e tema diventano controlli segmentati — la lingua mostrata come `IT` / `EN` e il
  tema come luna (scuro) / sole (chiaro), ciascuno con `aria-pressed` e l'etichetta visibile mantenuta nel nome
  accessibile.
- Nuovo percorso «Simula»: sei simulazioni pratiche guidate su soli dati sintetici (indirizzi RFC 5737, domini `.example`), ciascuna con un controllo reale collegato ai motori esistenti e tre affermazioni da giudicare, con cosa si osserva, cosa significa, cosa non puoi concludere e l'azione consigliata. Filtri per difficoltà e tipo di caso, nota informativa che si chiude con Esc o clic esterno, e artefatti pericolosi (comandi, link) mostrati inerti e mai eseguiti o aperti.
- Brand mark e favicon ridisegnati in una clessidra geometrica più pulita, monocromatica sull'accento (sabbia depositata alla base), coerente tra header e icona della scheda e sensibile al tema nell'header.
- Mockup più fedeli in «Simula»: lo scenario degli artefatti diventa un command-builder hashcat inerte (flag `-m`/`-a`/`-w` e `-O`/`--show` selezionabili, comando assemblato dal vivo e blocco di stato simulato e illustrativo mostrato su richiesta — mai eseguito, nessun accesso a file o rete), e lo scenario SSO guadagna un ispettore di log strutturato (filtri Esito/Sorgente su un log sintetico con indirizzi RFC 5737 e utenti `@example.com`, con un riepilogo che rende visibile il segnale del password spraying). Gli artefatti pericolosi restano inerti; tutto è sintetico e dichiarato.
- Nuovo percorso «Studia»: guida allo studio a due livelli di sei moduli, ciascuno allineato a uno scenario di Simula e diviso in un binario Base (obiettivi, intuizione, parametri guidati, errori comuni) e uno Avanzato (meccanismi interni, standard verificati, casi limite, correlazione tra segnali, limiti), più una checklist operativa (prima/durante/dopo e «cosa NON dedurre») e un glossario contestuale condiviso a tooltip (chiusura con Esc o clic esterno). Teoria e pratica si rimandano a vicenda nelle due direzioni, ogni modulo descrive solo strumenti che l'app possiede davvero e cita solo standard reali già presenti (NIST SP 800-63B, zxcvbn). La rotta è pre-renderizzata per l'uso offline.
- Indice bilingue degli esperimenti e titoli delle schede localizzati.
- Ripristino delle sole preferenze valide, anche con gestione dello storage bloccato, e caricamento separato dei percorsi con budget verificato.

- Il campo della password di prova segue ora il tema: in modalità chiara è una superficie chiara con testo scuro (prima era una superficie scura da «codice» che stonava con la pagina). La superficie scura resta solo per i display di valori/comandi in sola lettura.
- Microcopy di navigazione uniforme: Simula e Studia usano la stessa dicitura «Torna all'indice» e i collegamenti incrociati sono paralleli («Apri il modulo di studio collegato» / «Apri la simulazione collegata»).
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
- Patch two development-only transitive advisories surfaced on a fresh clean install (not shipped in the
  production browser bundle): `cross-spawn` 7.0.6 → 7.1.2 (GHSA-ghv9-86vm-4v8m / -m6qr-m48x-3xhh /
  -w3gc-668g-rf8f) and `minimatch` 11.0.9 → 11.0.13 (GHSA-3924-r96c-gp9w), via `npm audit fix` without
  `--force` (lockfile only, no declared dependency changed). `npm audit` reports 0 vulnerabilities.

### Italiano

- Corrette due vulnerabilità di dipendenze transitive solo di sviluppo emerse in clean install (assenti dal
  bundle di produzione): `cross-spawn` 7.0.6 → 7.1.2 e `minimatch` 11.0.9 → 11.0.13, con `npm audit fix`
  senza `--force` (modificato solo il lockfile). `npm audit` riporta 0 vulnerabilità.
