# Griglia di raccolta dati — prova di usabilità (CL-06)

Strumento operativo per condurre e registrare la prova descritta in
[usability.md](usability.md). Compila una **scheda sessione** per ciascun partecipante
(5–8 persone non tecniche), poi riporta i totali nella **griglia di aggregazione** e apri
una voce nel **registro problemi** per ogni difficoltà osservata. Una sessione è dedicata
alla prova con tecnologia assistiva sulla **stessa build**.

## Regole di raccolta

- Stesso browser pulito, esempi precaricati, stessa build del candidato per tutte le
  sessioni (annota l'hash del commit in testa alla giornata).
- Registra **solo**: indice progressivo della sessione, lingua, attività, tempi, risposte,
  aiuti e rinunce. **Niente** nomi, indirizzi, password, e **nessuna** registrazione dello
  schermo.
- Interrompi la prova su richiesta del partecipante; segna la sessione come interrotta.
- Annota la spiegazione del partecipante **prima** di fornire qualsiasi aiuto.
- Ogni percentuale = successi ÷ partecipanti che hanno ricevuto quella consegna.

**Giornata:** build/commit `__________` · data `__________` · lingua UI della giornata
`IT / EN` · browser `__________`

---

## Scheda sessione (una per partecipante)

| Campo                           | Valore                         |
| ------------------------------- | ------------------------------ |
| Indice sessione                 | `S__`                          |
| Lingua                          | `IT / EN`                      |
| Profilo (non tecnico)           | `sì / no`                      |
| Tecnologia assistiva            | `no / sì → quale: __________`  |
| Dispositivo / viewport          | `desktop / mobile · ____ px`   |
| Ora inizio → fine               | `__:__ → __:__`                |
| Sessione interrotta dal partec. | `no / sì (motivo: __________)` |

### Attività (compila una riga per attività)

| ID  | Attività                                    | Completata | Tempo (s) | Spiegazione corretta | Aiuti (n) | Rinuncia | Note osservate |
| --- | ------------------------------------------- | ---------- | --------- | -------------------- | --------- | -------- | -------------- |
| A1  | Aprire Prova e scegliere un esempio         | `S / N`    |           | `S / N / NA`         |           | `S / N`  |                |
| A2  | Individuare le assunzioni di Argon2id       | `S / N`    |           | `S / N / NA`         |           | `S / N`  |                |
| A3  | Distinguere verifica offline e login online | `S / N`    |           | `S / N / NA`         |           | `S / N`  |                |
| A4  | Spiegare il salt (riuso vs prevedibilità)   | `S / N`    |           | `S / N / NA`         |           | `S / N`  |                |
| A5  | Interpretare un KDF lento (costo/verifica)  | `S / N`    |           | `S / N / NA`         |           | `S / N`  |                |
| A6  | Completare una lezione con la sola tastiera | `S / N`    |           | `S / N / NA`         |           | `S / N`  |                |

> A1: dopo 10 s chiedi perché i tempi differiscono a parità di esempio. A2: cronometra dal
> termine della consegna all'apertura dei parametri. A3: chiedi dove agisce l'MFA nei due
> casi. A4: chiedi cosa cambia tra due record e cosa resta sul singolo record. A5: chiedi
> quale costo aumenta per chi verifica. A6: parti dall'indirizzo della home; osserva
> previsione, risultato e quiz.

### Comprensione e fiducia (facoltative, 1–5)

| Domanda                                       | 1   | 2   | 3   | 4   | 5   |
| --------------------------------------------- | --- | --- | --- | --- | --- |
| Ho capito cosa mostra lo strumento            |     |     |     |     |     |
| Mi è chiaro cosa NON posso dedurre dai numeri |     |     |     |     |     |
| Ho trovato facilmente dove andare             |     |     |     |     |     |

---

## Scheda sessione con tecnologia assistiva (una, stessa build)

Oltre alla scheda sopra, registra la navigazione con screen reader/tastiera.

| Verifica                                                            | Esito     | Note |
| ------------------------------------------------------------------- | --------- | ---- |
| Skip link raggiungibile e funzionante dalla tastiera                | `OK / KO` |      |
| Ordine di focus coerente con l'ordine visivo                        | `OK / KO` |      |
| Landmark/intestazioni annunciati (header, main, footer, h1 sezione) | `OK / KO` |      |
| Controlli con nome/ruolo/stato corretti (lingua, tema, segmenti)    | `OK / KO` |      |
| La previsione in Capisci è annunciata nella regione di stato        | `OK / KO` |      |
| I tooltip del glossario si chiudono con Escape e clic esterno       | `OK / KO` |      |
| Le barre di confronto sono comprensibili senza colore (testo+badge) | `OK / KO` |      |
| Nessuna trappola di focus; si completa una lezione senza mouse      | `OK / KO` |      |

Tecnologia assistiva usata: `__________` (es. NVDA/VoiceOver/Orca) · browser `__________`.

---

## Griglia di aggregazione (fine giornata)

Denominatore = partecipanti che hanno ricevuto la consegna.

| ID  | Criterio di successo                              | Soglia | Successi | Denom. | %   | Esito         |
| --- | ------------------------------------------------- | ------ | -------- | ------ | --- | ------------- |
| A1  | Spiegazione esplorativa corretta (conteggio)      | —      |          |        |     | annotato      |
| A2  | Apre i parametri di Argon2id entro 15 s           | ≥ 80%  |          |        |     | `PASS / FAIL` |
| A3  | Distingue verifica locale e sessione              | ≥ 70%  |          |        |     | `PASS / FAIL` |
| A4  | Distingue riuso e prevedibilità del salt          | ≥ 70%  |          |        |     | `PASS / FAIL` |
| A5  | Identifica il costo per ogni verifica (KDF lento) | ≥ 60%  |          |        |     | `PASS / FAIL` |
| A6  | Completa la lezione con la sola tastiera          | 100%   |          |        |     | `PASS / FAIL` |

Rinunce totali `__` · aiuti totali `__` · sessioni interrotte `__`.

---

## Registro problemi

| ID   | Gravità          | Attività | Descrizione osservata | Correzione proposta | Stato                          |
| ---- | ---------------- | -------- | --------------------- | ------------------- | ------------------------------ |
| U-01 | alta/media/bassa | A_       |                       |                     | aperto / corretto / verificato |

Se una correzione tocca il testo o l'interfaccia, applicala, poi **ripeti la stessa prova**
sulla nuova build e aggiorna lo stato. Il report automatico di accessibilità e questa
raccolta restano evidenze distinte.

## Conteggi quiz esportabili (complemento, non sostituto)

In **Capisci**, dopo la prima risposta al quiz, **Risultati della lezione** esporta i
conteggi del gruppo per la pagina corrente (identificativo lezione, numero di risposte,
numero di prime risposte corrette). Ogni prova avviata con **Ricomincia** contribuisce con
la prima risposta; correggere la risposta nella stessa prova non cambia il conteggio.
Allega il file esportato alle evidenze della sessione.

## Chiusura CL-06

CL-06 è completa quando: hai condotto 5–8 sessioni più una con tecnologia assistiva sulla
stessa build, compilato la griglia di aggregazione, registrato problemi ed esiti, applicato
e ri-verificato le correzioni necessarie, e riportato una sintesi nelle evidenze della
roadmap.
