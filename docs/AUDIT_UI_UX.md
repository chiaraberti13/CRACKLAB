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

| ID    | Priorità | Difetto (evidenza)                                                                                                                                                                                                                                                                 | Stato             | Correzione                                                                                                                                                                                                                                        |
| ----- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UX-01 | P1       | Un `h1` «CrackLab» + tagline ripetuti su **ogni** pagina; il vero titolo di pagina era un `h2`; ~230 px verticali sprecati e, a 844×390, il contenuto parte sotto il fold.                                                                                                         | FIXED             | `h1` specifico di sezione (Laboratori, Simulazioni…); `h1` con tagline solo nella Panoramica. Test `e2e/ui-geometry.spec.ts` (un solo h1 per pagina) e `app-shell.spec.ts` aggiornato.                                                            |
| UX-02 | P1       | Indice Laboratori con ritmo irregolare: 4 schede a bordo e 5 link nudi con altezze e spaziature diverse (misurato 33 px di altezza dei link, 22–25 px nei link correlati).                                                                                                         | FIXED             | Una sola sorgente `entries` in `Learn.tsx`: indice a schede uniformi, navigazione compatta a «chip» dentro un lab.                                                                                                                                |
| UX-03 | P1       | Target < 44 px nelle aree app: link di navigazione dei lab (33 px), «Torna all'elenco / Apri il modulo» (25 px), link correlati dei lab, righe del visualizzatore eventi (20 px), chip sorgente SIEM (22 px), checkbox della policy, slider (16 px). 880/880 pagine li mostravano. | FIXED             | Regola unica `main nav:not(.ds-tabs) a` (44 px), `ds-btn ds-btn--sm` per le chip SIEM, righe `min-h-11`, `ds-check`, `ds-select`, slider con banda da 44 px. Regressione: `e2e/ui-geometry.spec.ts` (320/768/1280).                               |
| UX-04 | P1       | `TriageProbe` usava classi proprie (`pill`, controlli nativi) fuori dallo standard `ds-btn`.                                                                                                                                                                                       | FIXED             | Migrato a `ds-btn ds-btn--sm`, `ds-btn-primary`, `ds-select`, `ds-check`; stato selezionato dal kit (`aria-pressed`). 8 test del componente verdi.                                                                                                |
| UX-05 | P1       | `select` e checkbox con stile locale duplicato (`.panel select`, `.panel input[type=checkbox]`) divergente dal kit.                                                                                                                                                                | FIXED             | Stile duplicato rimosso da `src/index.css`; tutti i `select`/checkbox usano `ds-select`/`ds-check`.                                                                                                                                               |
| UX-06 | P2       | Barra del titolo delle finestre simulate: a 320 px il tag «Simulazione» finiva fuori dallo schermo (R = 367 px, in `sso-failed-logins`).                                                                                                                                           | FIXED             | La barra va a capo (`flex-wrap`) in tutte le finestre (`Simulate`, `AuthEventsLab`, `SiemLab`, `TriageProbe`).                                                                                                                                    |
| UX-07 | P2       | Le griglie `grid sm:grid-cols-2` senza `grid-cols-1` si dimensionano sul contenuto sotto 640 px (schede di larghezza diversa).                                                                                                                                                     | FIXED             | `grid-cols-1` esplicito in Laboratori, Studio, Simulazioni, Panoramica.                                                                                                                                                                           |
| UX-08 | P3       | Barra degli indirizzi del mockup SSO: l'URL è troncato a 320 px.                                                                                                                                                                                                                   | ACCEPTED          | Comportamento fedele a una vera barra degli indirizzi; aggiunto `title` con l'URL completo.                                                                                                                                                       |
| UX-09 | P2       | Intestazione del kit: tab 28 px, marchio 36 px, selettori lingua/tema 32 px (< 44 px). Rispettano WCAG 2.2 AA 2.5.8 (minimo 24 px) ma non lo standard interno da 44 px.                                                                                                            | UPSTREAM          | Fuori perimetro: `src/ds/` è canonico e deve restare identico (`ds:check`). Da proporre nel repository canonico (DS-12).                                                                                                                          |
| UX-10 | P3       | Su schermi ≥ 1920 px il contenuto resta a 768 px (colonna stretta, ampi margini).                                                                                                                                                                                                  | OPEN              | Valutare larghezze per tipo di pagina (DS-13); non regressione, scelta del kit.                                                                                                                                                                   |
| UX-12 | P2       | Con testo al 200 % su telefono, titoli delle finestre simulate, valori delle claim SSO e tabella del monitor sforavano (fino a +230 px); 10 casi su 19 rotte × 5 modalità.                                                                                                         | FIXED             | `min-w-0 break-words` sui titoli, `break-all` sui valori mono, barre che vanno a capo, `table-fixed`. Verifica: 0 casi su zoom 200 %/400 %, testo 200 %, landscape 844×390 con testo 150 %, Light/Dark. Regressione in `e2e/ui-geometry.spec.ts`. |
| UX-11 | P2       | La scansione di localStorage per la lingua usava una chiave sbagliata nel primo passaggio (tutte le pagine «IT» erano in EN).                                                                                                                                                      | FIXED (strumento) | Chiave corretta `cracklab:prefs`; passaggio di verifica IT+EN a 320/1280.                                                                                                                                                                         |

## Risultati del passaggio di verifica

Stesse rotte e larghezze (320/390/768/1280/1920; IT/EN a 320 e 1280; Light/Dark) con la build corretta: **zero**
overflow, **zero** target < 44 px nelle aree app, **zero** controlli sovrapposti o a < 4 px, **una** sola
segnalazione residua (UX-08, accettata). Altezze ridotte: nessun problema. Suite finale: 94/94 E2E Chromium, 168 unit test, tsc e lint senza errori, ds:check e ds:contrast 110/110, build verde.

## Da fare (tracciato in ROADMAP)

- DS-12 (proposta upstream sul header, UX-09), DS-13 (larghezze per tipo di pagina, UX-10), DS-03 residui (zoom 200 %, text
  scaling, orientamento su tutte le viste), DS-04 (baseline visiva), DS-05 (Firefox/WebKit, tecnologie assistive).
- Migrare le altre superfici dei laboratori (MFA, SIEM, SSO) allo standard «strumento reale» (EV-17).


## Addendum 2026-12-18 — CRACKLAB nell'ecosistema OSI: interazione, animazione e apprendimento

**Perimetro e metodo.** Revisione multidisciplinare statica di `main` al commit
[`d1d66be`](https://github.com/chiaraberti13/CRACKLAB/commit/d1d66beb5181102dea7c3568556743902bc816f6)
e confronto con [OSI-CYBER-EXPLORER](https://github.com/chiaraberti13/OSI-CYBER-EXPLORER/tree/b73fa72380ee30122b0d702ea6222066f2da524b).
Prospettive applicate: Product/Technical Lead, UX/UI/Visual e Interaction Design, Design System, Instructional Design,
security identity/IAM, frontend, accessibilità, localizzazione, QA e performance ([COMPETENZE.md](COMPETENZE.md)).
Le evidenze sotto riguardano il sorgente e i documenti versionati, non una nuova sessione browser o un nuovo run di test.
I risultati 249 unit/142 E2E della tranche menu del 18 dicembre sono **storici dichiarati in [ROADMAP.md](ROADMAP.md)**,
non ripetuti in questo assessment. Non assegnare un punteggio estetico o dichiarare WCAG/production readiness senza verifica
renderizzata, prove su dispositivi e validazione delle persone. Questo addendum non modifica il prodotto.

### Identità: una famiglia, non sei copie

CRACKLAB deve restare il laboratorio della sicurezza delle identità digitali: capire e sperimentare credenziali,
MFA, passkey, SSO, federazione, IAM, privilegi, sessioni e lettura delle evidenze. Non un simulatore generalista di
attacchi né un cracker. La metafora della **clessidra/costo delle credenziali** e il banco di prova del ciclo
dell'identità sono distintivi. Dall'OSI importare soprattutto il modo di rendere visibili cause, passaggi,
controlli ed esiti: non riciclare pacchetti, layer, scenari o animazioni di rete in contesti in cui non spiegano niente.

| Pattern osservato nell'OSI | Applicazione proposta in CRACKLAB |
| --- | --- |
| `src/components/OsiStack.tsx`: livelli selezionabili e indicatore laterale di stato; `OsiLabView.tsx`: griglia adattiva su 12 colonne | Catena identità → richiesta → controllo → decisione → sessione, con dettaglio del passaggio attivo e confronto con/senza controllo; griglia a colonna singola su mobile |
| `PacketSimulator.tsx`: avvio, pausa, ripresa, reset, velocità e aggiornamento della minaccia | Player volontario delle evidenze e degli eventi sintetici, con passo singolo avanti/indietro e log dalla stessa sorgente del risultato |
| `ManualConceptDiagram.tsx`: diagrammi con didascalia e descrizione | Figure di autenticazione vs autorizzazione, hash/salt/KDF, MFA/passkey, federazione e sessione; equivalente testuale e deep link all'esperimento pertinente |
| `SecurityDashboard.tsx`, `src/identity.css`: gerarchia di card, hero con rail 4 px e griglia puntinata mascherata | Conservare il banner `cl-hero` del 18/12, icona clessidra e card piatte; un solo hero per home, niente decorazioni che competano con l'esperimento |
| `src/index.css`: transizioni circoscritte e rispetto reduced motion | Microfeedback solo su azione o cambio di stato causale; mai re-animare l'intero banco su ogni carattere digitato; mantenere controlli e output stabili |

Il riferimento d'esperienza è OSI, mentre la sorgente tecnica del kit resta COMPTIA-SECURITY-SY0-701 come
prescritto in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Studio DS v2, navy/cyan e tinte semantiche, temi Dark e Light
progettati, Inter per interfaccia/testo, JetBrains Mono per dati tecnici; card 12 px, controlli 8 px, spazi su multipli
di 4, target ordinari 44 px, focus evidente, icone Lucide, una sola azione primaria per vista. Header nominale 56 px e
drawer mobile del DS (eccezioni compatte del kit già tracciate in DS-12). Non copiare arbitrariamente CSS dell'OSI o
creare un secondo sistema di token. Il confronto dei Git blob evidenzia manifesto identico fra OSI e CrackLab ma
`src/ds/Shell.tsx` (`ee231e6` vs `915fed1`) e `src/ds/components.css` (`bcf01f0` vs `b326f25`) divergenti,
coerentemente con l'ultimo report di drift in roadmap. Gli altri otto file del kit incluso il manifesto coincidono.
Non è stato ri-eseguito `ds:check`; occorre riconciliare il diff col canonico senza rigenerare il manifesto per
legittimare una deriva locale (OSI-CL-02).

### Rilievi puntuali sullo stato corrente

| Area / priorità | Evidenza nel sorgente e rischio per il percorso | Intervento richiesto |
| --- | --- | --- |
| Catalogo — P0 | `src/components/Learn.tsx` risolve 11 lab specialistici per slug, ma l'indice mappa **solo** `lessonIds` (4 esperimenti, `src/lessons/catalog.ts`); le 11 rotte esistono anche in `scripts/static-pages.mjs`. La recente uniformazione dell'hub non garantisce quindi che tutti i lab siano raggiungibili dal catalogo. Non equivale a sostenere che non esistano link altrove. | Ripristinare una lista unica di tutti i lab attivi, con categoria, prerequisiti, livello, durata stimata solo se calibrata, obiettivo e link. Testare i link dall'hub, non tramite URL diretto. OSI-CL-01 |
| Coerenza — P0 | Drift del kit sopra documentato; `src/identity.css` aggiunge glow, hover/press e transizioni ai controlli. Alcune regole locali non escludono gli stati selezionati o verificano la disponibilità dell'hover. Rischio di stati incoerenti touch/desktop. | Prima confrontare il canonico e risincronizzare; poi limitare l'identity layer a effetti consentiti, senza toccare focus, contrasto o stato selezionato. OSI-CL-02 |
| Gerarchia — P1 | `src/App.tsx`: una larghezza `max-w-3xl` per tutta la UI; sottopagine con h1 invisibile e titoli interni h2; hub `PracticeHub.tsx` non ha titolo visibile proprio. Il layout di lettura stretto non è adeguato alla simultaneità di log, inspector, timeline e decisione. | Distinguere shell/prosa e workspace; testare H1 visibile e allineato alla vista (uno solo), breadcrumb compatto, focus e azione successiva. Niente pannello di navigazione esteso prima della missione su mobile. OSI-CL-03 / DS-13 |
| Navigazione — P1 | `PracticeHub.tsx`, `App.tsx`, `navigation.ts` hanno path statici, alias e ritorno al hub: buone basi. `Learn.tsx` sulle lezioni aperte rende una lista di link sopra l'esercizio; `Simulate.tsx` sovrappone ritorno al catalogo e al hub. | Percorso coerente Panoramica → Laboratori → sottosezione → attività, breadcrumb «catalogo»/«laboratori» sempre disponibile; ritorno dal manuale alla stessa attività; preservare deep link e Back/Forward, senza implementare un router non necessario. OSI-CL-01/03 |
| Controlli — P1 | Filtri e opzioni in `Simulate.tsx` usano `flex flex-wrap` anche senza gap; radio di `Assessment.tsx` hanno label senza altezza minima. Il rischio di contatto fra target e tap errato va misurato (non prova geometrica). | Spacing coerente, righe radio interamente cliccabili, target interni ≥44 px, aria-pressed/radio semantiche; test di viewport e text zoom. OSI-CL-03 |
| Interazione — P1 | `MfaPushLab.tsx` ha già selezione richiesta, numero e decisione; `AccessPortalLab.tsx` ha step sign-in/fattore/sessione; `FederationLab.tsx` token e claim; `ConditionalAccessLab.tsx` policy e what-if. Le evidenze sono dinamiche: non eliminare motori validi, ma manca una visualizzazione causale condivisa per gli stati. | Traccia attore/dispositivo → IdP → verifica → servizio → sessione; evidenziare passaggio ed esito del motore; rendere confrontabile una modifica difensiva e non anticipare la soluzione. OSI-CL-04 |
| Analisi — P1 | `SiemLab.tsx` contiene query/intervallo e stream, `CaseReplayLab.tsx` contiene replay, notebook/rationale/report, `AuthEventsLab` fornisce evidenze. Non serve introdurre un nuovo SIEM/SOC generalista. | Timeline sincronizzata con selezione riga, sorgente e dettaglio, confronto di ipotesi e passaggi mancanti; lasciare all'analista la decisione, niente badge «compromesso» senza evidenza. OSI-CL-05 |
| Manuale e verifica — P1 | `Study.tsx` separa base/avanzato, glossario e simulazione correlata; `Assessment.tsx` renderizza tutte le schede di tutti i gruppi, conserva esito e data, non le risposte; recap già linka il modulo. | Strutturare percorso con concetti visivi e attività corrispondenti; verifica guidata una decisione per volta, riepilogo degli errori e link a recupero mirato; mantenere una vista indice. OSI-CL-06 |
| Visualizzazione quantitativa — P1 | `StrengthMeter.tsx` indica stima/assunzioni e mostra clessidra animata; `LocalKdfLab.tsx` misura tempi reali locali con parametri sintetici; `SampleResult.tsx` avvia stime debounced. La differenza fra stima, confronto e misura è essenziale. | Grafico a barre logaritmico accessibile con unità e legenda; clessidra simbolica, mai pretesa cronometro; stati misurazione/errore, eventuale annullamento senza alterare significato. Ridurre invalidazioni visive e annunci ripetuti. OSI-CL-07 |
| Stabilità e privacy — P1 | `store.ts` conserva solo preferenze/progresso minimizzato; worker e SW documentati. `App.tsx` ha Suspense con testo di attesa, ma nessun confine esplicito nella propria zona lazy. | Verificare loading/errore/ritenta, offline e assenza di password/token reali in storage, rete, report e telemetria; piano di regressione prima del rilascio. OSI-CL-08 |

### Blueprint del banco di prova (non mockup pixel-perfect)

Su desktop/tablet largo: intestazione con titolo, livello, stato «Simulazione», obiettivo in una frase e ritorno;
sotto, colonne 3/6/3 o 4/8 secondo il compito: parametri/contesto, esperienza (browser/telefono/console originale
o diagramma), dettaglio esito/evidenze. Larghezza max 1200–1440 px per workspace e circa 62–72ch per manuale e
spiegazioni; non usare tutta la larghezza di un ultrawide per testo corrente. Su mobile: obiettivo → controllo
primario → esperienza → evidenza selezionata → decisione → spiegazione; niente tabella essenziale nascosta né
scroll orizzontale globale; eventuale regione di log scorrevole, etichettata e raggiungibile da tastiera.
Un pannello sticky compatto è ammissibile solo se non oscura contenuti, tastiera o focus; nessun overlay obbligatorio per
leggere una spiegazione. Usare emulazioni senza marchi, dati sintetici e flussi realistici, non copie indistinguibili
di interfacce proprietarie.

**Progetto pilota.** MFA: il visitatore seleziona un accesso sintetico, vede il passaggio IdP e la notifica nel
telefono, controlla i dettagli e confronta numero e richiesta; dopo la decisione vede l'esito con motivo e cosa
avrebbe cambiato una condizione. In reduced motion, ogni evento appare nella stessa sequenza con indicatore statico;
l'utente deve poter completare il compito anche senza animazione o audio. Riutilizzare il modello esistente, non
creare due fonti dei risultati. In una seconda tranche estendere a federazione SSO, policy di accesso, sessione e
vault. Il Case Replay resta un'esercitazione difensiva di analisi ragionata.

**Motion contract.** Microinterazioni 100–180 ms, cambio pannello 180–250 ms, durata di uno step didattico controllata
dall'utente; preferire transform/opacity, non animazioni del layout; niente loop, lampeggiamenti, scroll forzato,
suoni automatici o attese di effetto prima di utilizzare i controlli. Un player ha avvio volontario, pausa, step
manuale, ripresa/reset e velocità solamente se utile; cambio impostazione interrompe/riconcilia il replay in modo
deterministico. `prefers-reduced-motion` deve eliminare movimento CSS e JavaScript senza eliminare eventi o
progresso. Nessun movimento anticipa la soluzione. Effetti limitati al chunk interessato.

### Qualità e criteri di verifica

Non aggiungere quesiti per raggiungere un conteggio. Valutare se il partecipante sa distinguere autenticazione da
autorizzazione, stima da misurazione, segnale di rischio da compromissione e configurazione efficace da protezione
assoluta. Ogni diagramma deve essere tecnicamente corretto, con dati sintetici e descrizione; ogni controllo deve
produrre un cambiamento verificabile sul modello; feedback per tutti i distrattori secondo
[AUDIT_FORMATIVO.md](AUDIT_FORMATIVO.md), senza dare la soluzione prima del tentativo. Per progressione: personale
→ fondamenti di credenziali → autenticazione/sessioni → IAM e privilegi → triage con evidenze incomplete.
Memorizzare solo identificativi di attività, esiti e preferenze, se necessari, mai credenziali o token. HIBP resta
un'eccezione opzionale, separata, con l'attuale contratto di privacy e consenso: animazioni e font non devono
introdurre nuove richieste di rete.

Matrice di accettazione: 320/360/390/768/1024/1440/1920 px, 844×390 landscape, zoom browser 200/400% e testo
200%, IT/EN, Light/Dark, reduced motion normale/ridotta; Chromium, Firefox, WebKit e smoke su iOS/Android reali.
Zero overflow della pagina, nessuna perdita di azioni o testo, target ordinari ≥44 px, gap 8 px salvo controllo
segmentato/kit autorizzato; contrasto testo ordinario ≥4,5:1 e indicatori UI ≥3:1. Verifiche tastiera, focus
dopo cambio vista, label, stato e regioni live non ridondanti, test axe e screen reader reale per i flussi
critici. Snapshot del workspace nei due temi + lingue, non solo home. Confrontare percorso da home fino al lab
e ritorno, deep link/reload, retry offline, avvio/pausa/step/reset, ripresa, modifica parametri, esito/feedback,
accesso ai dettagli e navigazione senza mouse. Misurare il bundle iniziale (160 kB gzip max e gli altri budget
già versionati) e le route lazy, frame e main-thread/INP durante le animazioni con CPU throttling; non allargare
budget per tollerare decorazioni. Eseguire i test di rete/privacy, copertura modelli e parità dei cataloghi IT/EN
sulle attività toccate. Le prove e i criteri di chiusura sono tracciati esclusivamente in [ROADMAP.md](ROADMAP.md)
(OSI-CL-01…08); nessuna di queste attività applicative è contrassegnata come completata.

### Follow-up implementativo (18 dicembre 2026)

Il rischio del catalogo specialistico segnalato sopra è risolto a livello funzionale: l'indice mostra i 4 esperimenti
guidati e 11 schede specialistiche IT/EN ricercabili e filtrabili. Il kit DS è stato risincronizzato dal canonico,
ripristinando i due file divergenti senza rigenerare il manifesto. Il workspace hands-on ora usa una larghezza dedicata,
un percorso di ritorno agli indici e gruppi di controllo separati. La simulazione MFA ha replay temporale controllabile,
selezione evento e confronto nel layout a due colonne. Vedi [ROADMAP.md](ROADMAP.md) per test effettivi e residui:
la ripresa delle altre famiglie didattiche e la matrice di validazione completa restano aperte.

Il follow-up ha aggiunto una timeline SIEM ispezionabile con filtri, dettagli del fatto osservato e navigazione
manuale senza anticipare il verdetto. I capitoli del manuale hanno collegamenti diretti agli esercizi pertinenti;
i percorsi sono verificati in Chromium IT/EN. La prosecuzione su altri workspace, diagrammi e valutazione
formativa è registrata come PARTIAL nella roadmap.

Il terzo follow-up distingue semanticamente i risultati di scenario derivati dai dati originali di input, e le
misure locali effettive per singola verifica. Il confronto visivo della latenza KDF ha sempre valori testuali e
unità, nessuna dipendenza dal colore o dal movimento. I test su worker effettivo, rete e geometria mobile sono
descritti in roadmap; le misure comparate su dispositivi fisici e l'audit finale restano da eseguire.

Il quinto follow-up visualizza i flussi causali IAM (identità, token, policy, contromisura e risultato);
lo stato del motore è distinto dalla fase esplorata, il feedback non è anticipato e le interazioni
rimangono accessibili con reduced motion e tastiera. Il catalogo è centralizzato IT/EN. Le evidenze
dei test, incluso il comportamento del preview HTTPS su WebKit, sono registrate nella roadmap.

## Standard di pagina del kit v2.1.0 — 2026-12-20

Richiesta dell'utente: qualità visiva di fascia alta nelle cinque app dell'ecosistema. Prospettive applicate dallo stesso assistente (Visual/UI Designer, Design System Specialist, Accessibility, QA); nessuna revisione umana.

| Rilievo (Chromium 1440 chiaro/scuro e 390 scuro) | Intervento |
|---|---|
| Larghezze diverse per pagina (736 px su Manuale/Verifica/Glossario, 1152 px su Laboratori) e piè di pagina sfalsato | `main` su `.ds-page` e piè di pagina su `.cl-frame`: una sola colonna allineata all'header (`--ds-content-max`, 16/24 px) |
| Banner senza occhiello né azioni; panoramica e strumento password mescolati | `.ds-hero` con occhiello «Panoramica», titolo, lead e due azioni (Manuale, Laboratori); sezioni «Come funziona» e «Prova un esempio» con `.ds-section-head` |
| Titoli delle sezioni piccoli dentro card (Manuale, Verifica, Simulazioni, Glossario) | Intro come intestazione di pagina sul fondo (`.panel.cl-intro`): occhiello, titolo 30/40 px, lead 18 px |
| Titolo «Guida allo studio» diverso dalla navigazione | «Manuale» / «Manual» |
| Glossario: ricerca vuota senza icona; voci lunghe a tutta riga | `.ds-search` con icona e segnaposto IT/EN; voci in una card con separatori e misura di 72ch |
| Piè di pagina a metà schermo nelle pagine corte | Colonna flessibile su `#root`, `main` che riempie lo spazio |
| Griglie a due colonne su schermi larghi | «Come funziona» a 4 colonne, moduli del Manuale a 3 da 1024 px |

Verifiche: `typecheck`, `lint` (0 errori, 10 avvisi preesistenti), `ds:check` v2.1.0, vitest 256/256, Playwright Chromium 151/152: aggiornati due test che descrivevano la vecchia struttura (primo controllo di `main` ora è l'azione del banner; titolo «Manuale» per l'alias `/studia/`). Il fallimento residuo `offline-rollout` è preesistente: la copia temporanea del repo non include `src/labs/catalog.ts` richiesto da `scripts/static-pages.mjs`. `src/navigation.ts` non è formattato secondo Prettier da prima di questa tranche. Limiti: solo Chromium locale; baseline visiva di CRACKLAB ancora da creare.

## Baseline visiva — 2026-12-20
Aggiunta la baseline visiva Chromium (32 schermate, chiaro/scuro × IT/EN, 1280 e 390 px) in `e2e/visual.spec.ts-snapshots/`; dettagli e limiti in [ROADMAP.md](ROADMAP.md). Va rieseguita (`npm run test:visual`) dopo ogni modifica di layout o componenti, accanto a `ui-geometry.spec.ts`.
