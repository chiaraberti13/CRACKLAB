# Performance budgets

Initial and lazy-route JavaScript are protected by a versioned budget so the bundle cannot regress silently.

## Budgets

- `performance-budgets.json` — the source-of-truth budget (initial JS gzip, route chunk gzip), with a measured
  baseline (date + commit). `scripts/performance-budget.mjs` resolves the entry and the Learn, Design and Breach Check chunks from stable Vite manifest keys, gzips them and checks their individual budgets. The initial budget includes shared static imports once and excludes lazy imports. Each route budget includes its static dependencies and excludes files already counted in the initial budget.
- **Size Limit** (`size-limit` in `package.json`) covers the same entry independently.
- **Lighthouse CI** (`lighthouserc.json`, `lighthouse-budget.json`) checks build output for Prova, the salt lesson in Capisci and Progetta against accessibility and performance thresholds.

## Route and dictionary loading

The browser loads Learn, Design and Breach Check as separate JavaScript chunks. The offline cache still includes all three.

The zxcvbn Italian/English dictionaries are large, so they are imported on demand (`src/strength/strength.ts`) and
land in their own lazy chunks. The strength worker starts on the first estimate and loads the dictionaries off the main thread. It reuses them for subsequent estimates. The offline installation precaches the worker and its dictionaries.

## Updating the baseline

Re-measure after an intended change, update `performance-budgets.json` (date + commit), and explain the change in the delivery commit. A budget increase is a decision, not a default.

## Physical device check

Use the public production build over HTTPS so the service worker can install. Record the commit or entry asset hash, phone model, OS, browser version and network type. Use only the preloaded **Weak** example on each run.

1. Clear site data, open the home page and measure from tapping **Weak** to seeing **Estimated guesses (zxcvbn)**. Repeat three times with storage cleared before each run.
2. During another cold estimate, type in the sample field and note any visible lag. If remote browser debugging is available, capture a Performance trace and record the longest main-thread task after submitting the example.
3. Restore connectivity and wait for the page to be controlled by its installed service worker. Switch the device offline, reload the home page and verify that an estimate still appears. Open an unvisited lesson from **Learn** while still offline.

Record the three times, any input lag and both offline outcomes. Keep physical-device evidence separate from CPU-throttled desktop measurements.

## Verifica su dispositivo fisico

Usa la build pubblica in HTTPS, così il service worker può installarsi. Annota il commit o l’hash del file JavaScript iniziale, il modello del telefono, il sistema operativo, la versione del browser e il tipo di rete. Usa soltanto l’esempio precaricato **Debole** per le misure.

1. Cancella i dati del sito, apri la home e misura il tempo tra il tocco su **Debole** e la comparsa di **Tentativi stimati (zxcvbn)**. Ripeti tre volte, cancellando i dati prima di ogni prova.
2. Durante un’altra stima a cache fredda, digita nel campo di esempio e annota eventuali ritardi percepibili. Se puoi usare il debug remoto, registra una traccia Performance e rileva l’attività più lunga del thread principale dopo l’avvio della stima.
3. Ripristina la connessione e attendi che il service worker installato controlli la pagina. Disattiva la rete, ricarica la home e verifica che la stima compaia. Sempre offline, apri da **Capisci** una lezione mai visitata.

Registra i tre tempi, eventuali ritardi di digitazione e l’esito delle due prove offline. Tieni distinti i risultati sul dispositivo fisico dalle misure desktop con CPU rallentata.
