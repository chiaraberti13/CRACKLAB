<p align="center"><img src="assets/banner.svg" alt="CrackLab" width="100%"></p>

<p align="center"><a href="README.md">🇬🇧 English</a> · <a href="README.it.md">🇮🇹 Italiano</a></p>

<p align="center">
  <img src="https://github.com/chiaraberti13/CRACKLAB/actions/workflows/ci.yml/badge.svg" alt="CI">
  <img src="https://img.shields.io/badge/status-active-F2C94C?style=flat-square" alt="Active">
  <img src="https://img.shields.io/badge/category-CYBERSECURITY-22D3EE?style=flat-square" alt="Cybersecurity">
  <img src="https://img.shields.io/badge/stack-React%20%2B%20TypeScript-8B949E?style=flat-square" alt="React and TypeScript">
  <img src="https://img.shields.io/badge/licence-GPL--3.0-2EA043?style=flat-square" alt="GPL-3.0">
</p>

> Non predice quando cadrà la tua password. Ti mostra cosa cambia davvero il costo di un attacco.

<p align="center"><a href="https://cracklab-pi.vercel.app"><strong>Demo live</strong></a> · <a href="SECURITY.md">Sicurezza</a> · <a href="docs/PRIVACY.md">Privacy</a> · <a href="docs/MODEL.md">Modello di stima</a> · <a href="docs/THREAT_MODEL.md">Threat model</a> · <a href="LICENSE">Licenza</a></p>

---

## 🇮🇹 Italiano

## Panoramica

**CrackLab** è un simulatore educativo bilingue, **100% lato client**. Mostra _come_ funzionano gli attacchi alle
credenziali e _quanto_ le difese moderne ne aumentano il costo — senza essere un cracker. Ogni numero mostrato è un
**ordine di grandezza** su **assunzioni dichiarate**, non una previsione.

La lezione centrale: **l'algoritmo del sito moltiplica il costo di ogni tentativo, ma una password prevedibile resta
prevedibile.** Servono entrambe le cose: una password non indovinabile _e_ una conservazione corretta lato server.

Non è un cracker, per scelta architetturale: nessun input di hash di terzi, nessun wordlist-cracking, nessuna funzione
"buca questo hash". Ogni scenario d'attacco termina in una difesa concreta.

## Prova

- **Tre esempi precaricati** con prevedibilità diversa, più una password di prova inventata da digitare.
- **Stima locale della prevedibilità** con [zxcvbn-ts](https://zxcvbn-ts.github.io/zxcvbn/) (tentativi stimati, punteggio 0–4).
- **Stessa password, quattro algoritmi** — MD5 / SHA-256 / bcrypt / Argon2id — confrontati per ordine di grandezza del
  tempo d'attacco e un costo illustrativo, con la provenienza di ogni numero (`misurato` / `derivato` / `ipotesi`).
- **Una lezione e un'azione concrete** (password manager, passphrase generata, MFA).
- Bilingue **IT/EN**, tastiera completa, `prefers-reduced-motion` e avviso permanente "usa un esempio" — fin dal primo giorno. Alla prima visita la lingua segue il browser e il tema segue lo schema di colori del sistema operativo; la tua scelta esplicita viene poi ricordata.
- Interfaccia professionale e tecnologica con palette verificata WCAG AA in tema **scuro (luna)** e **chiaro (sole)**, lingua indicata come **IT / EN** e font solo di sistema (nessun font di terze parti). Vedi [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

**Laboratori** (ex Capisci) propone quattro esperimenti con previsione, difesa modificabile, quiz e scheda scaricabile. **Strumenti** (ex Progetta) misura un input sintetico con parametri KDF regolabili ed esporta i risultati locali. Include anche un laboratorio di policy, un generatore di passphrase e una dimostrazione delle precomputazioni. **Simulazioni** aggiunge sette simulazioni pratiche guidate su soli dati sintetici (indirizzi RFC 5737, domini `.example`), raggruppate in cinque tipi di caso e tre livelli di difficoltà e filtrabili dall'indice. Ogni scenario offre un controllo reale collegato agli stessi motori e tre affermazioni da giudicare — fondata, rischiosa o da verificare altrove — con cosa si osserva, cosa significa, cosa non puoi concludere e l'azione consigliata; gli artefatti pericolosi come comandi e link sono mostrati inerti e mai eseguiti o aperti — compresi un command-builder hashcat inerte (i flag selezionabili assemblano il comando dal vivo, con uno stato simulato e illustrativo) e un ispettore di log strutturato che rende visibile il segnale del password spraying, entrambi su soli dati sintetici. **Guida** (ex Studia) aggiunge una guida allo studio a due livelli di sette moduli, ciascuno allineato a uno scenario di Simula e diviso in un binario Base e uno Avanzato, con una checklist operativa e un glossario contestuale condiviso; teoria e pratica si rimandano a vicenda nelle due direzioni e sono citati solo standard reali già presenti (NIST SP 800-63B, zxcvbn). Il **Visualizzatore di eventi di autenticazione** (in Laboratori) fa leggere eventi 4625/4624 sintetici, prevedere lo schema e confrontarlo con un motore deterministico, con un feedback in sei parti e nessuna richiesta di rete. Laboratori include anche un insieme di simulazioni di strumenti realistici — una console IAM a privilegio minimo, un telefono con richieste push MFA, una console di correlazione SIEM, un ispettore di token per l'accesso federato (SSO), un **portale di accesso** in cui si configurano un secondo fattore e un percorso di recupero, si sceglie chi accede e si osserva perché una passkey resiste al phishing mentre un codice SMS/TOTP o una push semplice no, un **vault delle password** sintetico che valuta la salute delle credenziali (riuso, debolezza, esposizione in breach, età, secondo fattore) e consente di correggere le voci, una **console di governance IAM** con directory utenti, assegnazione e revoca dei ruoli, una politica di separazione dei compiti e un audit trail, e un **taccuino del caso con replay della decisione** in cui raccogli le evidenze di un incidente sintetico, riproduci il caso passo per passo per vedere la decisione giustificata a ogni stadio, ottieni una spiegazione estesa di eventuali errori e generi un report Markdown/JSON con redazione, una **console di accesso condizionale (zero trust)** in cui attivi le policy di accesso e usi un valutatore «What If» per vedere perché una password valida viene consentita, richiede l'MFA o è bloccata a seconda del rischio dell'accesso, dello stato del dispositivo e della posizione, e un editor di **policy di blocco account** in cui imposti soglia, durata e finestra di reset e osservi come il blocco per-account ferma la forza bruta su un singolo account ma non vede il password spraying finché un blocco intelligente/globale non lo correla (e come una soglia troppo bassa blocchi gli utenti legittimi) — ciascuno guidato da un motore deterministico su dati sintetici, con feedback in sei parti e nessuna richiesta di rete. Il **Glossario** raccoglie 35 termini con rimando alla guida e la **Verifica** propone 17 esercizi basati su scenari con spiegazione di ogni opzione; in locale si salvano solo id esercizio, esito e giorno. I percorsi precedenti (`/prova/`, `/capisci/`, `/progetta/`, `/studia/`) restano validi come alias. La verifica facoltativa Pwned Passwords ha una pagina di consenso separata. Dopo la prima installazione online, i percorsi didattici funzionano offline anche quando i link alle lezioni e alle simulazioni contengono parametri o terminano senza barra finale.

Alla prima visita l’interfaccia segue la lingua del browser se è italiano o inglese. Negli altri casi usa l’italiano. Puoi cambiare lingua in ogni momento e il titolo della scheda del browser segue la tua scelta.

[Salt e prevedibilità](docs/research/salt-e-prevedibilita.md) · [Dal primo fattore alla sessione](docs/research/dal-primo-fattore-alla-sessione.md) · [Clip del confronto](assets/media/confronto.mp4) · [Clip MFA](assets/media/secondo-fattore.mp4)

## 🗺️ Diagramma dell’architettura

```mermaid
flowchart TD
    accTitle: Architettura di CRACKLAB
    accDescr: La stima di robustezza usa l’esempio inserito nel browser. Il laboratorio dei tempi usa una stringa sintetica fissa e misura le prestazioni del dispositivo locale.
    sample["Esempio inventato"] --> z["zxcvbn-ts"]
    z --> guesses["Tentativi stimati"]
    guesses --> model["Modello di stima"]
    scenario["Ipotesi dello scenario"] --> model
    model --> range["Tempo e costo stimati"]
    fixed["Stringa sintetica fissa"] --> worker["Worker KDF locale"]
    worker --> measured["Tempi misurati sul dispositivo"]

    classDef core fill:#23313a,stroke:#7193a7,color:#f4f7f8;
    classDef output fill:#2b3035,stroke:#8b959e,color:#f4f7f8;
    class z,model,worker core;
    class range,measured output;
```

La stima di robustezza usa l’esempio inserito nel browser. Il laboratorio dei tempi usa una stringa sintetica fissa e misura le prestazioni del dispositivo locale.

## Il modello di stima

Il modello è il cuore contestabile e trasparente del progetto. Per ogni _esempio × algoritmo × scenario_:

```
tentativi_stimati = guesses di zxcvbn (NON 2^entropia, NON l'intero spazio delle chiavi)
hashrate          = benchmark per algoritmo/parametri/hardware (data/benchmarks.json)
tempo_stimato     = tentativi_stimati / hashrate
costo_stimato     = (tempo in ore) × prezzo_orario_istanza (data/pricing.json, illustrativo, datato)
```

Tre **scenari dichiarati** (prudente / centrale / aggressivo) fissano l'hardware. I dataset sono versionati e ogni voce
ha `source`, `date` e un `kind` tra `measured`, `derived` o `assumption`; la CI li valida e avvisa quando un benchmark
supera i 12 mesi. Vedi [docs/MODEL.md](docs/MODEL.md).

## Privacy verificabile

La password non lascia il dispositivo — ed è **testato**, non solo dichiarato:

- La stima viene calcolata localmente in un Web Worker. Un [test Playwright](e2e/network-privacy.spec.ts) verifica che le richieste
  restino sulla stessa origine e che nessuna contenga il campione durante la digitazione e il calcolo.
- L'input non finisce mai in URL, `localStorage`, report o share card. ESLint rende `fetch`, i sink DOM-HTML e lo storage
  del browser un errore di build fuori dall'unico confine rivisto (`src/store.ts`).
- CSP stringente e header di sicurezza (`vercel.json`), asset self-hosted, nessuno script o font di terze parti.

Vedi [docs/PRIVACY.md](docs/PRIVACY.md) e [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

## Stack tecnologico

TypeScript · React 19 · Vite 8 · Tailwind CSS 4 · Zustand (sole preferenze, allowlist) · @zxcvbn-ts/core (dizionari IT/EN lazy) · hash-wasm + WebCrypto in Web Worker · Motion · Vitest + fast-check · Playwright + axe · Vercel.

## Struttura del progetto

```
src/
├─ model/       formule di stima pure + data/ (benchmarks.json, pricing.json) + test
├─ strength/    integrazione zxcvbn-ts (stima di prevedibilità)
├─ sim/         confronti didattici sintetici e gestore dei benchmark locali
├─ lessons/     scenari guidati bilingui e materiali didattici
├─ components/  UI (StrengthMeter, …)
├─ i18n/        cataloghi tipizzati IT/EN
├─ store.ts     stato — unico confine di persistenza; l'input non è mai persistito
└─ App.tsx
```

## Avvio rapido

Richiede Node.js 22.12+ oppure 24.15+ (consigliato 24 LTS, vedi `.nvmrc`) e npm.

```bash
npm ci                # installa le versioni esatte di package-lock.json
npm run dev           # avvia solo su loopback: http://127.0.0.1:3000
npm run build         # build di produzione
npm test              # test unitari (Vitest)
npm run test:coverage # test + coverage bloccante su model/ e sim/
npm run test:e2e      # suite Playwright (privacy, shell, axe) sulla build di produzione
npm run verify        # l'intero gate di CI in locale
```

Esegui `npx playwright install chromium` una volta prima di `npm run test:e2e`.

## Release verificabili

Le release da tag seguono il versionamento semantico e includono un archivio deterministico con checksum SHA-256 e note
estratte dal changelog. Consulta [CHANGELOG.md](CHANGELOG.md) e [docs/RELEASING.md](docs/RELEASING.md).

## Licenza e termini d'uso

Distribuito con [licenza GNU GPL-3.0](LICENSE). Il progetto può essere utilizzato, studiato, modificato e ridistribuito
mantenendo l'avviso di copyright e licenza.

---

© Chiara Berti — 2026

## Trasparenza delle stime

Espandi **Parametri e fonti** accanto a ogni algoritmo per consultare configurazione KDF, hardware, velocità ipotizzata, provenienza, data e tariffa oraria. I dettagli seguono lo scenario selezionato. Le formule sono esplicite; i dati attuali sono ipotesi, non misurazioni né previsioni.

## Comunità e collaborazione

- [Come contribuire](CONTRIBUTING.md)
- [Codice di condotta](CODE_OF_CONDUCT.md)
- [Segnalazioni di sicurezza](SECURITY.md)
- [Accessibilità e limiti delle verifiche](docs/ACCESSIBILITY.md)
- [Design system (token condivisi, header, temi)](docs/DESIGN_SYSTEM.md)
- [Segnalare un problema o proporre un miglioramento](https://github.com/chiaraberti13/CRACKLAB/issues/new/choose)
- [Licenza del progetto](LICENSE)
