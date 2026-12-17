# Dossier di revisione del modello (CL-05)

Pacchetto di partenza per una **revisione indipendente** delle ipotesi del modello di
stima di CrackLab. Raccoglie in un unico posto la formula, i dati sotto esame (12 benchmark

- 3 prezzi), la loro provenienza e le domande a cui la revisione deve rispondere. È un
  punto di partenza strutturato, non una revisione già svolta: il giudizio spetta a una
  persona terza rispetto a chi ha prodotto i dati (cfr. [COMPETENZE.md](../COMPETENZE.md),
  Vulnerability Researcher / Cryptography Specialist / Data Scientist). Nessuna revisione
  umana va dichiarata se non è avvenuta.

Riferimenti: [docs/MODEL.md](../MODEL.md) (descrizione del modello),
[src/model/data/README.md](../../src/model/data/README.md) (regole sui dati e sulla
provenienza), sorgenti verificabili `src/model/estimate.ts`,
`src/model/data/benchmarks.json`, `src/model/data/pricing.json`.

## 1. Perimetro della revisione

**In ambito:** plausibilità degli ordini di grandezza dei tassi di tentativi, correttezza e
attualità dei parametri degli algoritmi, realismo dei prezzi illustrativi, coerenza della
monotonìa (un KDF lento deve restare più lento per tentativo di un hash veloce),
leggibilità e onestà con cui l'interfaccia presenta le assunzioni.

**Fuori ambito:** la stima del numero di tentativi (`guesses`) proviene da zxcvbn e non è
oggetto di questo dossier; le garanzie di privacy, l'accessibilità e il deployment hanno
verifiche proprie (CL-06, axe, CL-04).

## 2. Il modello in una pagina

Per una combinazione (tentativi × algoritmo × scenario):

- `secondi = tentativi / tassoTentativiAlSecondo`
- `costoUsd = (secondi / 3600) × usdPerOra`
- Il tempo è mostrato come **ordine di grandezza**, mai come cifra a molte decimali.

Fasce temporali (da `src/model/estimate.ts`):

| Fascia    | Intervallo               |
| --------- | ------------------------ |
| instant   | < 1 s                    |
| seconds   | 1 s – < 1 min            |
| minutes   | 1 min – < 1 h            |
| hours     | 1 h – < 1 giorno         |
| days      | 1 giorno – < 30 giorni   |
| months    | 30 giorni – < 365 giorni |
| years     | 1 anno – < 100 anni      |
| centuries | ≥ 100 anni               |

Vincoli del modello: ingressi finiti e non negativi; `tassoTentativiAlSecondo > 0`; durate
o costi fuori dall'intervallo rappresentabile sollevano un errore invece di mostrare una
cifra falsa. Lo scaling multi-GPU usa **valori misurati per configurazione**, mai la
moltiplicazione automatica di un valore a singola GPU.

### Classi di provenienza (`kind`)

- **measured** — benchmark primario (es. output di `hashcat -b` con versione e driver).
  È l'unica classe presentata come evidenza.
- **derived** — valore calcolato da uno misurato con una formula dichiarata (la formula va
  in `notes`).
- **assumption** — cifra illustrativa dichiarata. L'interfaccia la etichetta e non le dà
  mai l'autorità di una misura.

> **Stato attuale (da verificare):** tutte e 12 le righe di benchmark e tutti e 3 i prezzi
> sono `assumption` a ordine di grandezza. Sono pensati per essere sostituiti da valori
> `measured` tramite pull request. La revisione deve dire se gli ordini di grandezza sono
> difendibili come assunzioni e quali vanno promossi a misura.

## 3. Dati sotto esame — benchmark (hashes/secondo)

Tutte le righe: `kind = assumption`, `date = 2026-10-30`. Tre scenari per algoritmo:
_prudent_ (1 GPU consumer), _central_ (piccolo cluster GPU in cloud, spot), _aggressive_
(cluster multi-GPU di fascia alta, on-demand).

| Algoritmo | Parametri                | prudent | central | aggressive | Fonte dichiarata                         |
| --------- | ------------------------ | ------- | ------- | ---------- | ---------------------------------------- |
| MD5       | unsalted MD5             | 1e10    | 1e11    | 1e12       | hashcat wiki (in attesa di `hashcat -b`) |
| SHA-256   | unsalted SHA-256         | 3e9     | 3e10    | 3e11       | hashcat wiki (in attesa di `hashcat -b`) |
| bcrypt    | bcrypt cost 12           | 3e3     | 3e4     | 3e5        | hashcat wiki (in attesa di `hashcat -b`) |
| Argon2id  | Argon2id m=19MiB t=2 p=1 | 1e3     | 1e4     | 1e5        | parametri da OWASP Password Storage      |

Link dichiarati: `https://hashcat.net/wiki/` e
`https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html`.

## 4. Dati sotto esame — prezzi (USD/ora)

Tutte le righe: `kind = assumption`, `date = 2026-10-30`.

| Scenario   | Descrizione compute                                | USD/ora | Cosa include (dichiarato)        |
| ---------- | -------------------------------------------------- | ------- | -------------------------------- |
| prudent    | GPU consumer di proprietà (solo elettricità)       | 0.10    | solo energia, no ammortamento HW |
| central    | Piccolo cluster GPU cloud (spot)                   | 2.50    | prezzo spot illustrativo         |
| aggressive | Cluster multi-GPU di fascia alta (cloud on-demand) | 30.00   | prezzo on-demand illustrativo    |

## 5. Esempio verificabile (per ricalcolo)

Con `tentativi = 1e10`, scenario _central_:

- MD5 (1e11/s): `secondi = 1e10 / 1e11 = 0,1 s` → **instant**;
  `costo = 0,1/3600 × 2,5 ≈ 6,9×10⁻⁵ USD`.
- Argon2id (1e4/s): `secondi = 1e10 / 1e4 = 1×10⁶ s ≈ 11,6 giorni` → **days**;
  `costo = 1e6/3600 × 2,5 ≈ 694 USD`.

Il contrasto (da istantaneo a ~12 giorni e da frazioni di centesimo a centinaia di dollari,
a parità di tentativi) è il messaggio didattico centrale. Il revisore può ricalcolare
qualsiasi cella con le due formule della sezione 2.

## 6. Domande di revisione (compilare l'esito)

| ID   | Domanda                                                                                  | Esito | Note / riferimento |
| ---- | ---------------------------------------------------------------------------------------- | ----- | ------------------ |
| M-01 | Gli ordini di grandezza MD5/SHA-256 su GPU sono difendibili come assunzione nel 2026?    |       |                    |
| M-02 | Il rapporto fra i tre scenari (×10 per passo) è ragionevole o va reso non lineare?       |       |                    |
| M-03 | `bcrypt cost 12` è un valore attuale? Il tasso riflette hardware recente?                |       |                    |
| M-04 | `Argon2id m=19MiB t=2 p=1` coincide con la raccomandazione OWASP vigente?                |       |                    |
| M-05 | La monotonìa (Argon2id < bcrypt < SHA-256 < MD5 per tentativo) è sempre rispettata?      |       |                    |
| M-06 | I prezzi orari (0,10 / 2,50 / 30) sono plausibili per le classi di compute descritte?    |       |                    |
| M-07 | Ciò che i prezzi includono/escludono è dichiarato in modo chiaro?                        |       |                    |
| M-08 | Le etichette di provenienza in UI distinguono davvero assunzione da misura?              |       |                    |
| M-09 | La scelta di mostrare solo l'ordine di grandezza evita falsa precisione senza fuorviare? |       |                    |
| M-10 | Quali righe andrebbero promosse da `assumption` a `measured`, e con quale comando?       |       |                    |

Esito per riga: `OK` / `da correggere` / `non applicabile`. Dove serve una correzione,
indicare il valore proposto e la fonte.

## 7. Limiti già dichiarati dal progetto

- Tutti i valori attuali sono `assumption` a ordine di grandezza (vedi `data/README.md`).
- I prezzi cloud variano per tempo, regione e disponibilità (spot vs on-demand); energia e
  setup possono essere dentro o fuori ambito.
- Nessuna moltiplicazione automatica da singola GPU a multi-GPU.
- `npm run verify:model` controlla schema, campi descrittivi, provenienza, date di
  calendario e valori finiti, e avvisa quando una riga supera i 12 mesi.

## 8. Modalità di consegna ed esito

Il revisore (indipendente da chi ha prodotto i dati) compila la tabella della sezione 6,
allega fonti e, dove propone una modifica, un valore con riferimento riproducibile
(preferibilmente un comando `hashcat -b` con versione e driver per i benchmark). Le
modifiche entrano come pull request secondo `data/README.md`, mantenendo la monotonìa che i
test del modello verificano.

**Chiusura CL-05:** completata quando fonti, ordini di grandezza, limiti e leggibilità delle
assunzioni sono stati rivisti da una persona terza, le correzioni concordate sono state
applicate e ri-verificate (`npm run verify`), e l'esito è riportato nelle evidenze della
roadmap. Finché resta anche una sola riga `measured` necessaria non ancora prodotta, CL-05
indica esplicitamente quali valori restano assunzioni dichiarate.
