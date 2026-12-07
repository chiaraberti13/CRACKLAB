# Audit formativo — matrice di verifica

Applica il vincolo inderogabile di [AGENTS.md](../AGENTS.md) (comprensione e sperimentazione della sicurezza delle identità digitali) a ogni famiglia di contenuti, strumenti, laboratori e simulazioni. Competenze di riferimento: [COMPETENZE.md](COMPETENZE.md). Difetti, correzioni ed evidenze sono registrati in [ROADMAP.md](ROADMAP.md). **Una revisione automatizzata non equivale a una revisione umana:** la colonna «Correttezza» resta aperta finché non esiste una verifica su fonti primarie o di un esperto reale.

## Legenda

| Stato | Significato                                                               |
| ----- | ------------------------------------------------------------------------- |
| V     | Verificato con evidenza rintracciabile (test, misura, fonte) citata sotto |
| P     | Parziale: una parte dei criteri è soddisfatta, il difetto è registrato    |
| D     | Da verificare: nessuna evidenza ancora raccolta                           |
| –     | Non applicabile (motivazione nelle note)                                  |

## Criteri

1. **Correttezza** scientifica e tecnica (fonti primarie, valori e campi documentati).
2. **Modelli**: attendibilità, stime distinte da misure, nessuna previsione certa.
3. **Assunzioni** dichiarate e raggiungibili dall'utente.
4. **Riproducibilità** degli esperimenti (dati e regole deterministici).
5. **Interattività**: ogni controllo ha un effetto verificabile; nulla di solo decorativo.
6. **Progressione**: dal personale all'IAM/anomalie, con assistenza decrescente.
7. **Distrattori**: realistici, basati su errori concettuali, senza indizi di lunghezza o dettaglio, ognuno spiegato.
8. **Feedback**: spiega il perché, non solo l'esito; collega a guida, strumento o lab.
9. **Sicurezza** ed etica: dati sintetici, locale, nessuna credenziale reale.
10. **Accessibilità** (WCAG 2.2 AA come obiettivo).
11. **Parità IT/EN**.

## Matrice (stato al 2026-12-07)

| Famiglia                                                   | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  | 11  |
| ---------------------------------------------------------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Password workbench e misuratore (zxcvbn-ts)                | D   | P   | P   | D   | D   | D   | –   | D   | V   | P   | P   |
| Modello tempo/costo (stima, dati 12 benchmark e 3 prezzi)  | D   | P   | P   | V   | D   | D   | –   | D   | V   | D   | P   |
| Hashing, salt e KDF (benchmark worker locale)              | D   | D   | D   | D   | D   | D   | –   | D   | V   | D   | P   |
| Controllo facoltativo Pwned Passwords                      | D   | –   | P   | –   | D   | D   | –   | D   | V   | P   | P   |
| Visualizzatore eventi di autenticazione (lab)              | D   | –   | P   | V   | V   | D   | –   | P   | V   | V   | V   |
| Lab MFA su telefono                                        | D   | –   | D   | V   | V   | D   | –   | D   | V   | D   | V   |
| Correlazione SIEM (lab)                                    | D   | –   | P   | V   | V   | D   | –   | P   | V   | V   | V   |
| Accesso federato / SSO (lab)                               | D   | –   | P   | V   | V   | D   | –   | P   | V   | V   | V   |
| Lab RBAC / privilegio minimo                               | D   | –   | D   | V   | V   | D   | –   | D   | V   | D   | V   |
| Simulazioni pratiche (7 scenari)                           | D   | P   | P   | V   | V   | D   | –   | P   | V   | V   | V   |
| Triage di identità (mini-desktop: Event Viewer, directory) | D   | –   | P   | V   | V   | D   | –   | V   | V   | V   | V   |
| Guida (7 moduli, Base/Avanzato)                            | D   | D   | P   | –   | –   | P   | –   | D   | V   | V   | V   |
| Glossario (35 voci)                                        | D   | –   | –   | –   | –   | D   | –   | –   | V   | D   | V   |
| Verifica (17 esercizi)                                     | D   | –   | –   | –   | V   | D   | P   | V   | V   | D   | V   |
| Portale accessi, vault, console IAM, zero trust, recupero  | D   | D   | D   | D   | D   | D   | D   | D   | D   | D   | D   |

### Evidenze delle celle «V»

- **Riproducibilità / Interattività** dei lab e delle simulazioni: motori puri con test unitari (`src/labs/*.test.ts`, `src/sim/*.test.ts`, 168 test verdi al 2026-12-07) e E2E Playwright (90 test verdi).
- **Accessibilità** di SIEM, federazione, eventi di autenticazione, simulazioni e triage: controlli axe WCAG A/AA in tema chiaro e scuro a 320/1280 px (`e2e/iam-labs.spec.ts`, `e2e/simulate.spec.ts`, `e2e/navigation.spec.ts`). Restano aperte le prove con tecnologie assistive reali, zoom 200 %, forced-colors e stampa (DS-03/05).
- **Parità IT/EN**: i cataloghi sono tipizzati sulla stessa struttura e i test verificano chiavi, conteggi e dati sintetici (`catalog.test.ts`). La qualità linguistica non è stata rivista da madrelingua.
- **Sicurezza**: dati solo sintetici (RFC 5737, `.example`), nessuna rete dai lab (test di richieste esterne), nessuna persistenza di input.
- **Triage — feedback**: la rubrica a sei criteri con denominatore visibile spiega ogni criterio e il report separa fatti da ipotesi.

## Difetti aperti

| ID    | Gravità | Famiglia           | Difetto                                                                                                                                                                                                                                                                                                              | Stato                                                                              |
| ----- | ------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| DF-01 | Alta    | Verifica           | **Indizio di lunghezza.** La risposta corretta aveva il testo più lungo (o pari al più lungo) in 14 esercizi su 17 in italiano e 13 su 17 in inglese; dopo la correzione dei 3 esercizi `triage-*` restano 11 su 17 (IT) e 10 su 17 (EN), tutti preesistenti (misura del 2026-12-07 su `src/assessment/catalog.ts`). | Corretti i 3 esercizi `triage-*`; restano gli altri 14 da riscrivere (EV-16).      | **Corretto il 2026-12-07 (EV-16):** riscritte le opzioni dei 11 esercizi preesistenti; ora la risposta corretta è la più lunga in 5/17 (IT) e 4/17 (EN), vicino al caso (≈5,7); test `catalog.test.ts` (soglia ≤ 40 % e margine ≤ 25 %).
| DF-02 | Alta    | Verifica           | Distrattori talvolta poco plausibili (per esempio «Aumentare automaticamente i privilegi») e non mappati sugli errori concettuali elencati in AGENTS.md; copertura dei fraintendimenti non misurata.                                                                                                                 | Aperto (EV-16).                                                                    |
| DF-03 | Alta    | Progressione       | Mancano portale accessi, passkey, recupero account, vault, console IAM/Directory estesa, zero trust e lockout come policy configurabile; nessuna struttura per livelli con assistenza decrescente.                                                                                                                   | Aperto (EV-14, EV-15).                                                             |
| DF-04 | Media   | Lab MFA, SIEM, SSO | Non ancora riallineati al vincolo «strumenti reali» (layout e campi dello strumento imitato) come il triage; sono mockup stilizzati.                                                                                                                                                                                 | Aperto (EV-17).                                                                    |
| DF-05 | Media   | Triage             | Nomi dei campi e codici di 4625/4624 (stato 0xC000006D, sotto-stato 0xC000006A, blocchi Soggetto/Informazioni di rete) scritti da conoscenza generale: **non confrontati con la documentazione Microsoft** (rete non raggiungibile dalla sessione).                                                                  | Da verificare su fonte primaria (EV-07).                                           |
| DF-06 | Media   | Triage             | Etichette italiane dei campi Windows non verificate su un sistema in italiano.                                                                                                                                                                                                                                       | Da verificare con revisione madrelingua (EV-07).                                   |
| DF-07 | Media   | Tutte              | Correttezza scientifica/tecnica non verificata su fonti primarie né da esperti: nessuna cella della colonna 1 è V.                                                                                                                                                                                                   | Aperto; riferimenti NIST/RFC/OWASP/MITRE da consultare quando la rete lo consente. |
| DF-08 | Bassa   | Verifica           | La posizione della risposta corretta è bilanciata (5/6/6) ma non è randomizzata per tentativo.                                                                                                                                                                                                                       | Aperto, da valutare con DF-01.                                                     |

## Procedura

A ogni modifica a una famiglia: aggiornare la riga della matrice, registrare difetti e correzioni nella roadmap con test ed evidenze, e non dichiarare pronto il percorso finché i criteri applicabili non sono V (o motivati come –). La misura dell'indizio di lunghezza si ripete con lo stesso controllo (lunghezza del testo di ogni alternativa) a ogni modifica di `src/assessment/catalog.ts`.
