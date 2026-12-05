# Matrice di copertura e migrazione — CRACKLAB (Identity & Authentication Security Lab)

Stato verificato il 2026-12-05 su `main` (`a20d6aa`); la colonna Verifica e il laboratorio eventi sono aggiornati dalla fase 2–3. Legenda: **D** disponibile e testato · **P** parziale · **PL** pianificato · **NA** non applicabile. Modello e standard: [LEARNING_MODEL.md](LEARNING_MODEL.md), [SCENARIO_STANDARD.md](SCENARIO_STANDARD.md). CRACKLAB resta un simulatore educativo: nessun cracker, nessun input di hash di terzi, nessuna automazione di tentativi.

## 1. Baseline

| Controllo                                    | Esito (2026-12-05)                                              |
| -------------------------------------------- | --------------------------------------------------------------- |
| `tsc`, `eslint`, `prettier` sui file toccati | verdi                                                           |
| Test unitari (`vitest`)                      | 15 file, 86 test verdi                                          |
| E2E (`playwright`)                           | 61/61 verdi (axe, responsive, offline, privacy di rete, worker) |
| Build (`vite build` + pagine statiche)       | verde                                                           |

Inventario: stimatore zxcvbn in worker · comparatore di casi · benchmark KDF locale su stringa sintetica fissa (MD5, SHA-256, bcrypt, Argon2id) · policy builder · passphrase generator · modello di costo con provenance `measured`/`derived`/`assumption` · breach check HIBP opzionale con consenso separato (k-anonymity) · 4 esperimenti guidati (`same-password`, `salt`, `lockout`, `mfa`) · 6 moduli di studio (`storage-and-salt`, `online-attacks`, `time-and-cost`, `breach-exposure`, `password-policy`, `incident-artifacts`; base+avanzato) · 6 scenari di simulazione con casi (difficoltà base/intermedio/avanzato, tipi cracking/online/exposure/policy/artifact, verdetti sound/risky/ambiguous) · 19 termini di glossario · IT/EN · PWA/offline.

## 2. AS-IS → TO-BE

| AS-IS (path)                                                              | TO-BE                     | Azione      | Alias / regressione                                                   |
| ------------------------------------------------------------------------- | ------------------------- | ----------- | --------------------------------------------------------------------- |
| `/` Prova (stimatore, comparatore, benchmark, policy builder, passphrase) | **Strumenti**             | ricollocare | `/` resta la Panoramica con accesso rapido; `/prova/` → `/strumenti/` |
| `/capisci/` (esperimenti guidati)                                         | **Laboratori**            | ricollocare | `/capisci/` → `/laboratori/`                                          |
| `/progetta/` (policy builder)                                             | **Strumenti › Policy**    | conservare  | alias                                                                 |
| `/simula/`                                                                | **Simulazioni**           | conservare  | `/simula/` invariato                                                  |
| `/studia/` (6 moduli + glossario)                                         | **Guida** + **Glossario** | scindere    | `/studia/` → `/guida/`; glossario in `/glossario/`                    |
| `/hibp` (dati statici del worker)                                         | invariato                 | conservare  | consenso separato                                                     |
| —                                                                         | **Verifica**              | nuovo       | —                                                                     |

## 3. Copertura dei dodici moduli

| #   | Modulo                                             | Guida                    | Strumento                 | Laboratorio                                   | Simulazione                        | Verifica                                                                            |
| --- | -------------------------------------------------- | ------------------------ | ------------------------- | --------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | Password fundamentals (prevedibilità, entropia)    | D                        | D (zxcvbn)                | D (`same-password`)                           | D                                  | PL                                                                                  |
| 2   | Hash, salt, pepper                                 | D (`storage-and-salt`)   | D                         | D (`salt`)                                    | D                                  | D (`same-hash`)                                                                     |
| 3   | Password storage e KDF                             | D                        | D (benchmark)             | D                                             | P                                  | D (`slow-kdf`)                                                                      |
| 4   | Modello tempo/costo                                | D (`time-and-cost`)      | D                         | D                                             | D                                  | D (`time-estimate`)                                                                 |
| 5   | Minacce all'autenticazione                         | D (`online-attacks`)     | D (visualizzatore eventi) | D (`lockout`, `eventi-autenticazione`)        | D (`sso-failed-logins`)            | D (`spray-shape`, `lockout-limit`, `status-bad-password`, `success-after-failures`) |
| 6   | Controlli di accesso (rate limiting, lockout, MFA) | P                        | P                         | D (`lockout`, `mfa`)                          | P                                  | PL                                                                                  |
| 7   | IAM (identità, ruoli, privilegi minimi)            | PL                       | PL                        | D (laboratorio RBAC sintetico)                 | PL (Identity Management Console)   | D (3 esercizi)                                                                                  |
| 8   | Sessioni                                           | PL                       | PL                        | PL                                            | PL                                 | PL                                                                                  |
| 9   | Esposizione delle credenziali                      | D (`breach-exposure`)    | D (breach check)          | P                                             | D (`pwned-example`)                | D (`k-anonymity`)                                                                   |
| 10  | Password policy                                    | D (`password-policy`)    | D (policy builder)        | P                                             | D (`app-password-policy`)          | D (`composition-rules`, `forced-expiry`)                                            |
| 11  | Autenticazione moderna (passkey, FIDO2, WebAuthn)  | PL                       | —                         | PL                                            | PL (Authentication Flow Simulator) | PL                                                                                  |
| 12  | Detection e incident response                      | P (`incident-artifacts`) | —                         | P (`eventi-autenticazione`: lettura e triage) | P (`incident-artifacts`)           | D (`leaked-hashes`)                                                                 |

Ambienti: Identity Management Console **PL** · Authentication Event Viewer (eventi 4625/4624 sintetici, 4 casi) **D** (`/laboratori/eventi-autenticazione/`) · SOC Authentication Monitor **PL** · Authentication Flow Simulator **PL**.

## 4. Verifiche manuali

Revisione tecnica/didattica e linguistica, prove con tecnologie assistive reali: **non svolte**.
