# Audit UI/UX e Visual Design

Audit dell'app renderizzata (non solo del codice), 2026-12-07. Competenze: Art Director, UI/UX Designer,
Interaction Designer, Design System Specialist, Accessibility Specialist, Frontend Engineer, QA Lead
([COMPETENZE.md](COMPETENZE.md)). Standard: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); attività in
[ROADMAP.md](ROADMAP.md) (DS-12…DS-17).

## Metodo ed evidenze

- **Allineamento al kit canonico.** `npm run ds:check`: kit v2.0.0 intatto (9 file), identico a COMPTIA-SECURITY-SY0-701.
  Nessuna modifica a `src/ds/`: le eccezioni del kit sono registrate come «upstream» (sotto).
- **Scansione geometrica Playwright/Chromium** su `vite preview` della build di produzione: 40 rotte
  (home, guida e 7 moduli, strumenti, hibp, 9 laboratori, 7 simulazioni, glossario, verifica) × Light/Dark ×
  larghezze 320/375/390/430/768/1024/1280/1440/1920/2560/3840 (IT e EN a 320/390/1280): overflow orizzontale
  del documento e degli elementi, target interattivi < 44 px, controlli adiacenti a < 4 px, sovrapposizioni,
  testo troncato. In totale 880 pagine caricate nel primo passaggio (baseline) e 360 nel passaggio di verifica.
- **Altezze ridotte** (notebook 1366×640 e 1280×600, telefono in orizzontale 844×390 e 667×375) su home, lab MFA,
  simulazione triage: nessun overflow; l'intestazione occupa 57 px (9–15 % dell'altezza).
- **axe WCAG A/AA** in Light/Dark × 320/1280 sui mockup (già in `e2e/iam-labs.spec.ts`) e sui percorsi esistenti.
- Screenshot di riferimento prima/dopo conservati nello scratchpad della sessione (non versionati).
- Limiti dichiarati: solo Chromium (Firefox/WebKit non disponibili → DS-05); zoom 200 % e text scaling ora coperti (UX-12); nessuna prova con tecnologie
  assistive reali né revisione umana.

## Difetti e correzioni

| ID    | Priorità | Difetto (evidenza)                                                                                                                                                                                                                                                                 | Stato             | Correzione                                                                                                                                                                                                          |
| ----- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UX-01 | P1       | Un `h1` «CrackLab» + tagline ripetuti su **ogni** pagina; il vero titolo di pagina era un `h2`; ~230 px verticali sprecati e, a 844×390, il contenuto parte sotto il fold.                                                                                                         | FIXED             | `h1` specifico di sezione (Laboratori, Simulazioni…); `h1` con tagline solo nella Panoramica. Test `e2e/ui-geometry.spec.ts` (un solo h1 per pagina) e `app-shell.spec.ts` aggiornato.                              |
| UX-02 | P1       | Indice Laboratori con ritmo irregolare: 4 schede a bordo e 5 link nudi con altezze e spaziature diverse (misurato 33 px di altezza dei link, 22–25 px nei link correlati).                                                                                                         | FIXED             | Una sola sorgente `entries` in `Learn.tsx`: indice a schede uniformi, navigazione compatta a «chip» dentro un lab.                                                                                                  |
| UX-03 | P1       | Target < 44 px nelle aree app: link di navigazione dei lab (33 px), «Torna all'elenco / Apri il modulo» (25 px), link correlati dei lab, righe del visualizzatore eventi (20 px), chip sorgente SIEM (22 px), checkbox della policy, slider (16 px). 880/880 pagine li mostravano. | FIXED             | Regola unica `main nav:not(.ds-tabs) a` (44 px), `ds-btn ds-btn--sm` per le chip SIEM, righe `min-h-11`, `ds-check`, `ds-select`, slider con banda da 44 px. Regressione: `e2e/ui-geometry.spec.ts` (320/768/1280). |
| UX-04 | P1       | `TriageProbe` usava classi proprie (`pill`, controlli nativi) fuori dallo standard `ds-btn`.                                                                                                                                                                                       | FIXED             | Migrato a `ds-btn ds-btn--sm`, `ds-btn-primary`, `ds-select`, `ds-check`; stato selezionato dal kit (`aria-pressed`). 8 test del componente verdi.                                                                  |
| UX-05 | P1       | `select` e checkbox con stile locale duplicato (`.panel select`, `.panel input[type=checkbox]`) divergente dal kit.                                                                                                                                                                | FIXED             | Stile duplicato rimosso da `src/index.css`; tutti i `select`/checkbox usano `ds-select`/`ds-check`.                                                                                                                 |
| UX-06 | P2       | Barra del titolo delle finestre simulate: a 320 px il tag «Simulazione» finiva fuori dallo schermo (R = 367 px, in `sso-failed-logins`).                                                                                                                                           | FIXED             | La barra va a capo (`flex-wrap`) in tutte le finestre (`Simulate`, `AuthEventsLab`, `SiemLab`, `TriageProbe`).                                                                                                      |
| UX-07 | P2       | Le griglie `grid sm:grid-cols-2` senza `grid-cols-1` si dimensionano sul contenuto sotto 640 px (schede di larghezza diversa).                                                                                                                                                     | FIXED             | `grid-cols-1` esplicito in Laboratori, Studio, Simulazioni, Panoramica.                                                                                                                                             |
| UX-08 | P3       | Barra degli indirizzi del mockup SSO: l'URL è troncato a 320 px.                                                                                                                                                                                                                   | ACCEPTED          | Comportamento fedele a una vera barra degli indirizzi; aggiunto `title` con l'URL completo.                                                                                                                         |
| UX-09 | P2       | Intestazione del kit: tab 28 px, marchio 36 px, selettori lingua/tema 32 px (< 44 px). Rispettano WCAG 2.2 AA 2.5.8 (minimo 24 px) ma non lo standard interno da 44 px.                                                                                                            | UPSTREAM          | Fuori perimetro: `src/ds/` è canonico e deve restare identico (`ds:check`). Da proporre nel repository canonico (DS-12).                                                                                            |
| UX-10 | P3       | Su schermi ≥ 1920 px il contenuto resta a 768 px (colonna stretta, ampi margini).                                                                                                                                                                                                  | OPEN              | Valutare larghezze per tipo di pagina (DS-13); non regressione, scelta del kit.                                                                                                                                     |
| UX-12 | P2 | Con testo al 200 % su telefono, titoli delle finestre simulate, valori delle claim SSO e tabella del monitor sforavano (fino a +230 px); 10 casi su 19 rotte × 5 modalità. | FIXED | `min-w-0 break-words` sui titoli, `break-all` sui valori mono, barre che vanno a capo, `table-fixed`. Verifica: 0 casi su zoom 200 %/400 %, testo 200 %, landscape 844×390 con testo 150 %, Light/Dark. Regressione in `e2e/ui-geometry.spec.ts`. |
| UX-11 | P2       | La scansione di localStorage per la lingua usava una chiave sbagliata nel primo passaggio (tutte le pagine «IT» erano in EN).                                                                                                                                                      | FIXED (strumento) | Chiave corretta `cracklab:prefs`; passaggio di verifica IT+EN a 320/1280.                                                                                                                                           |

## Risultati del passaggio di verifica

Stesse rotte e larghezze (320/390/768/1280/1920; IT/EN a 320 e 1280; Light/Dark) con la build corretta: **zero**
overflow, **zero** target < 44 px nelle aree app, **zero** controlli sovrapposti o a < 4 px, **una** sola
segnalazione residua (UX-08, accettata). Altezze ridotte: nessun problema. Suite finale: 94/94 E2E Chromium, 168 unit test, tsc e lint senza errori, ds:check e ds:contrast 110/110, build verde.

## Da fare (tracciato in ROADMAP)

- DS-12 (proposta upstream sul header, UX-09), DS-13 (larghezze per tipo di pagina, UX-10), DS-03 residui (zoom 200 %, text
  scaling, orientamento su tutte le viste), DS-04 (baseline visiva), DS-05 (Firefox/WebKit, tecnologie assistive).
- Migrare le altre superfici dei laboratori (MFA, SIEM, SSO) allo standard «strumento reale» (EV-17).
