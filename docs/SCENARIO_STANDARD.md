# Standard di laboratori e simulazioni

Vale per HEXSMITH, BITERADAR e CRACKLAB. Complementa [LEARNING_MODEL.md](LEARNING_MODEL.md); sicurezza e privacy sono presidiate secondo [COMPETENZE.md](COMPETENZE.md).

## 1. Scheda obbligatoria di uno scenario

| Campo                                                                                    | Requisito                                                                                                               |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `id`, `title` (IT/EN), `domain`, `difficulty` (base / intermedio / avanzato), `duration` | stabili, localizzati                                                                                                    |
| `skills`, `prerequisites`, `role`                                                        | competenze esercitate, moduli richiesti, ruolo professionale (es. analista SOC L1)                                      |
| `briefing`, `mission`, `environment`                                                     | contesto e obiettivo; ambiente = strumento simulato (DevTools, webmail, SIEM, IAM, ticketing) con marchi e dati fittizi |
| `dataset`                                                                                | sintetico, **versionato**, riproducibile; domini `.example`, indirizzi di documentazione (RFC 5737/3849)                |
| `sources`                                                                                | fonti primarie pertinenti (RFC, OWASP, CWE, NIST, documentazione piattaforme) con versione e data                       |
| `modes`                                                                                  | guidata (suggerimenti), autonoma (senza soluzione anticipata), libera (esplorazione + reset), dove pertinenti           |
| `engine`                                                                                 | motore deterministico: input validati, limiti di risorse, gestione errori, riproducibile; si riusa il motore originale  |
| `feedback`                                                                               | vedi §2                                                                                                                 |
| `rubric`                                                                                 | vedi §3                                                                                                                 |
| `solution`                                                                               | commentata, accessibile **dopo** il tentativo; reset; varianti; link a guida e glossario                                |

Ogni scenario ha almeno tre varianti: **legittima**, **ambigua**, **problematica**; più, quando serve, un caso a **dati insufficienti**.

## 2. Feedback in sei parti

1. **Osservazione** — cosa è effettivamente nei dati.
2. **Interpretazione** — cosa significa, con quale confidenza.
3. **Ipotesi alternative** — spiegazioni compatibili con le stesse evidenze.
4. **Evidenze mancanti** — cosa servirebbe per decidere.
5. **Conclusioni non giustificate** — cosa non si può affermare.
6. **Azione difensiva e verifica successiva** — cosa fare, in modo proporzionato, e come verificarlo.

Non si dichiara una vulnerabilità, una compromissione o una sicurezza assoluta senza evidenze sufficienti.

## 3. Rubrica

Raccolta delle evidenze · interpretazione · proporzionalità dell'azione · gestione dell'incertezza · qualità del report. Rispondere «dati insufficienti» è premiato quando appropriato. Il punteggio premia il ragionamento, non solo il verdetto; i distrattori hanno una spiegazione.

## 4. Provenienza dei risultati

Ogni valore mostrato dichiara una sola categoria: **calcolato** (funzione pura sui dati), **misurato localmente** (es. benchmark nel browser), **derivato**, **assunto**, **simulato**. Una simulazione non è presentata come verifica reale.

## 5. Vincoli di sicurezza e privacy (non negoziabili)

- Nessuna scansione, invio di traffico, attacco, apertura automatica di URL o esecuzione di comandi/payload su sistemi esterni; nessuna chiamata esterna nei laboratori sintetici.
- Rappresentazioni offensive **inerti**, sempre abbinate a prevenzione, detection e remediation.
- Nessun cracker operativo, nessun recupero di password da hash di terzi, nessuna automazione di tentativi di autenticazione, nessuna raccolta di credenziali, nessuna infrastruttura di phishing.
- Si mantengono elaborazione locale, CSP, sandbox, Web Worker, sanitizzazione, limiti di parsing e storage già previsti. Le funzioni di rete opzionali preesistenti restano separate, esplicite, consensuali e documentate.
- Nessuna password, token o email sensibile in URL, log, telemetria, progressi o condivisioni; export con redazione verificata.
- Nessuna AI, backend, Docker o servizio cloud introdotti senza necessità e autorizzazione.

## 6. Test richiesti per ogni scenario

Fixture riproducibili con risultato atteso; copertura delle tre varianti; feedback (le sei parti presenti in IT e EN); reset che ripristina lo stato iniziale; il motore usato è quello reale (non un valore hardcoded); assenza di richieste di rete (e2e `network-privacy`); accessibilità (tastiera, focus, contrasto Light/Dark, `prefers-reduced-motion`).

## 7. Revisione manuale

La correttezza tecnica, l'aggiornamento delle fonti e il valore didattico richiedono revisione umana. Finché non è documentata, la voce resta "revisione da svolgere" nella matrice di copertura: **non si dichiara superata una verifica manuale non svolta**.
