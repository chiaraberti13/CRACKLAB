# Modello didattico e contratto di navigazione comune

Documento condiviso dai laboratori della suite (HEXSMITH, BITERADAR, CRACKLAB), allineato ai riferimenti OSI-CYBER-EXPLORER e COMPTIA-SECURITY-SY0-701 (consultati in sola lettura). Le competenze applicate sono quelle di [COMPETENZE.md](COMPETENZE.md); l'identità visiva è definita in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); la pianificazione è in [ROADMAP.md](ROADMAP.md).

Ogni applicazione resta autonoma, offline dove già prevista, senza dipendenze obbligatorie tra repository e senza servizio centrale. Il modello è un contratto, non una riscrittura: si adatta ai cataloghi e agli stack esistenti.

## 1. Catena didattica

**Guida → Strumento → Laboratorio → Simulazione → Verifica → Ripasso.** Ogni modulo collega in modo bidirezionale i sei punti: dalla guida si apre lo strumento o il laboratorio pertinente e viceversa; la verifica rimanda alla guida e al glossario; il ripasso riporta ai passaggi sbagliati.

| Elemento    | Contenuto minimo                                                                                                                                            | Cosa non è               |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Guida       | perché e come funziona; obiettivi, prerequisiti, livelli base/intermedio/avanzato, esempi, errori comuni, eccezioni, limiti, difese, fonti                  | un elenco di funzioni    |
| Strumento   | operatività reale già implementata; input, output, contesto, interpretazione, limiti                                                                        | una demo precompilata    |
| Laboratorio | un solo concetto; parametri modificabili, previsione, osservazione, confronto, reset, soluzione ragionata                                                   | uno strumento generico   |
| Simulazione | scenario professionale: missione, ruolo, evidenze, decisioni, conseguenze coerenti                                                                          | un risultato già scritto |
| Glossario   | A–Z ricercabile, filtri per categoria, acronimi espansi, definizione chiara + significato tecnico + esempio, termini correlati, link a moduli/lab/scenari   | solo tooltip             |
| Verifica    | domande di comprensione e applicazione, analisi di evidenze, scenario-based, feedback sui distrattori; premia il ragionamento e la gestione dell'incertezza | un quiz di memoria       |

I tre livelli (base, intermedio, avanzato) non sono obbligatori: un utente esperto può entrare da qualunque punto. I livelli esistenti (base/avanzato) restano; l'intermedio si introduce senza duplicare né impoverire.

## 2. Le sette macrosezioni

Ordine fisso in tutte le app della suite; l'etichetta visibile è una sola parola o un sostantivo breve.

| #   | IT          | EN          | Identificativo di rotta | Responsabilità                                                |
| --- | ----------- | ----------- | ----------------------- | ------------------------------------------------------------- |
| 1   | Panoramica  | Overview    | `overview`              | identità, competenze, percorsi, accessi rapidi agli strumenti |
| 2   | Guida       | Study Guide | `guide`                 | manuale teorico e percorsi progressivi                        |
| 3   | Strumenti   | Tools       | `tools`                 | funzioni operative originali, raggruppate per categoria       |
| 4   | Laboratori  | Labs        | `labs`                  | esperimenti controllati su un concetto                        |
| 5   | Simulazioni | Simulations | `simulations`           | missioni professionali in mockup interattivi                  |
| 6   | Glossario   | Glossary    | `glossary`              | terminologia, acronimi, collegamenti contestuali              |
| 7   | Verifica    | Assessment  | `assessment`            | autovalutazione, esercizi, feedback, ripasso                  |

Regole:

- Gli strumenti restano raggiungibili rapidamente anche dalla Panoramica (griglia di accesso rapido). Le funzioni specialistiche vivono in **sottosezioni** della macrosezione (tab secondarie o gruppi), non come voci principali aggiuntive.
- **Compatibilità**: ogni rotta, scheda o parametro preesistente continua a funzionare tramite alias dichiarati in un'unica tabella (`ROUTE_ALIASES`) con test; deep link, query/hash, ricarica, Back/Forward e stato pertinente sono preservati. Nessun router viene unificato a forza: ciascuna app mantiene il proprio stack (HEXSMITH: stato locale + hash; BITERADAR: hash; CRACKLAB: path).
- **Header**: l'inline compatto si usa solo se le sette voci entrano senza andare a capo; altrimenti il menu collassa nel drawer (il kit misura l'ingombro reale, non un breakpoint fisso).
- Light/Dark e IT/EN completi in ogni sezione, mockup e report; parità delle chiavi verificata da test.

## 3. Contratto logico dei contenuti

Contratto equivalente (non imposto nei nomi) a:

```ts
interface LearningModule {
  id: string; // stabile, mai riutilizzato
  domain: string;
  title: LocalizedText; // { it, en } tipizzato
  description: LocalizedText;
  objectives: LocalizedText[];
  prerequisites: string[]; // id di altri moduli
  levels: { basic: StudyContent; intermediate: StudyContent; advanced: StudyContent };
  toolIds: string[];
  labIds: string[];
  simulationIds: string[];
  glossaryIds: string[];
  assessmentIds: string[];
  references: Reference[]; // fonti primarie risolvibili, con versione e data
  reviewDate: string; // ISO, revisione tecnica/didattica
}
```

Schemi analoghi per `Lab`, `Simulation`, `Evidence`, `GlossaryEntry`, `AssessmentItem`, `AssessmentResult`. Requisiti comuni: identificativi stabili; testo localizzato tipizzato (nessuna stringa nuda); riferimenti con `source` + `version` + `retrieved`; metadati di revisione e provenance; cataloghi dichiarativi e motori puri riusabili. La relazione modulo ↔ strumento/laboratorio è molti-a-molti.

### Integrità verificata dai test (obbligatori)

1. ID univoci per catalogo; nessun riferimento pendente (`toolIds`, `labIds`, `simulationIds`, `glossaryIds`, `assessmentIds` risolvono).
2. Link bidirezionali: se un modulo cita un laboratorio, il laboratorio cita il modulo; nessun contenuto orfano.
3. Parità IT/EN: stesse chiavi, nessun campo vuoto, livelli dichiarati disponibili.
4. Riferimenti con data di revisione; nessuna fonte inventata.
5. I laboratori usano i motori effettivi (nessun risultato hardcoded dove calcolabile).

## 4. Progressi e privacy

Si salvano solo progressi didattici non sensibili (id modulo/esercizio, esito, data). Mai password, token, email, messaggi dell'utente o dati incollati in storage, URL, log, telemetria o link di condivisione. I link di condivisione contengono solo configurazioni dichiarative (es. ricetta senza input utente).

## 5. Percorsi professionali (collegano solo contenuti disponibili)

SOC Analyst L1 · Email Security Analyst · Web Security Analyst · Identity Security Analyst · Network Security Analyst · Incident Response. Un percorso elenca solo moduli/lab/scenari **presenti**; le voci desiderate ma non disponibili sono registrate in [COVERAGE_MATRIX.md](COVERAGE_MATRIX.md) come "pianificato".

## 6. Collegamento tra applicazioni (dataset trasversale facoltativo)

Azienda interamente fittizia **CyberLab Enterprise** (dominio `cyberlab.example`), con ID di scenario ed evidenza coerenti: BITERADAR (ricezione e triage del messaggio), HEXSMITH (evidenze HTTP del portale), CRACKLAB (anomalie di autenticazione), OSI-CYBER-EXPLORER (flussi di rete), Security+ (classificazione, risposta, ripristino). Nessuna dipendenza obbligatoria, nessuna trasmissione di input, nessuna autenticazione condivisa: solo link in uscita verificati e identificativi di scenario condivisi per convenzione. I collegamenti desiderati ma non ancora disponibili sono documentati, non simulati.
