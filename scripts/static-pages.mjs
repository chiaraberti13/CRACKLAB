// Build a directly addressable document per lesson and a deterministic offline bundle.
import { relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { lessons, lessonIds } from '../src/lessons/catalog.ts';
import { scenarios, scenarioIds } from '../src/sim/catalog.ts';
import { studyModules, studyModuleIds } from '../src/study/catalog.ts';

const root = new URL('../dist/', import.meta.url);
const shell = await readFile(new URL('index.html', root), 'utf8');
const routes = [
  ['guida', 'Guida', 'Teoria a due livelli collegata alle simulazioni, con checklist.'],
  ['pratica', 'Laboratori', 'Il punto di partenza per esercitarsi: strumenti, esperimenti e simulazioni in un unico catalogo.'],
  ['strumenti', 'Strumenti', 'Misura il costo delle verifiche sul tuo dispositivo e progetta una policy.'],
  ['laboratori', 'Laboratori', 'Esperimenti guidati e visualizzatore di eventi di autenticazione sintetici.'],
  ['simula', 'Simulazioni pratiche', 'Prova casi realistici su dati sintetici e impara cosa non puoi concludere.'],
  ['glossario', 'Glossario', 'Termini di identità e autenticazione con definizioni esatte.'],
  ['verifica', 'Verifica', 'Esercizi basati su scenari con spiegazione di ogni opzione e ripasso.'],
  ['hibp', 'Pwned Passwords', 'Verifica facoltativa di un esempio con k-anonymity.'],
  [
    'laboratori/eventi-autenticazione',
    'Visualizzatore di eventi di autenticazione',
    'Eventi 4625/4624 sintetici: prevedi lo schema e confronta con il motore.'
  ],
  ['laboratori/privilegi-iam', 'IAM: privilegio minimo', 'Valuta ruoli e permessi su una missione sintetica.'],
  [
    'laboratori/richieste-mfa',
    'Richieste di approvazione MFA',
    'Richieste push sintetiche su un telefono: decidi l’azione più sicura e confronta con il motore.'
  ],
  [
    'laboratori/correlazione-siem',
    'Correlazione eventi SIEM',
    'Flusso sintetico di accessi in una console SIEM: correla per sorgente e individua il password spraying.'
  ],
  [
    'laboratori/accesso-federato',
    'Ispezione accesso federato (SSO)',
    'Token di identità sintetico in un ispettore browser: valuta emittente, audience, scadenza, firma e replay.'
  ],
  [
    'laboratori/portale-accessi',
    'Portale di accesso: fattori e resistenza al phishing',
    'Portale di accesso sintetico: configura fattori e recupero, scegli chi accede e osserva perché una passkey resiste al phishing.'
  ],
  [
    'laboratori/vault-password',
    'Vault: salute delle credenziali',
    'Password manager sintetico: individua password riutilizzate, deboli, esposte o vecchie e correggile osservando il punteggio di salute.'
  ],
  [
    'laboratori/console-iam',
    'Console IAM: ruoli e separazione dei compiti',
    'Console di governance sintetica: esamina utenti e ruoli, individua le combinazioni tossiche e correggile con assegnazioni e revoche tracciate.'
  ],
  [
    'laboratori/taccuino-caso',
    'Taccuino del caso e replay della decisione',
    'Raccogli le evidenze di un incidente sintetico, riproduci il caso passo per passo e genera un report Markdown/JSON con redazione.'
  ],
  [
    'laboratori/accesso-condizionale',
    'Accesso condizionale: zero trust e strumento «What If»',
    'Console sintetica di accesso condizionale: attiva le policy, simula un accesso con lo strumento «What If» e osserva perché la password non basta.'
  ],
  [
    'laboratori/blocco-account',
    'Policy di blocco account: soglia, durata e spraying',
    'Editor sintetico della policy di blocco: imposta soglia e durata, scegli un attacco e osserva quando il blocco scatta, quando è aggirato e quando danneggia un utente.'
  ],
  ...lessonIds.map((id) => ['laboratori/' + id, lessons.it[id].title, lessons.it[id].explanation]),
  ...scenarioIds.map((id) => ['simula/' + id, scenarios.it[id].title, scenarios.it[id].summary]),
  ...studyModuleIds.map((id) => ['guida/' + id, studyModules.it[id].title, studyModules.it[id].summary])
];
// Previous paths stay directly addressable (aliases): each legacy segment gets the same documents.
const legacy = { capisci: 'laboratori', progetta: 'strumenti', studia: 'guida', prova: 'strumenti' };
for (const [from, to] of Object.entries(legacy)) {
  for (const [route, title, summary] of [...routes]) {
    if (route === to || route.startsWith(to + '/')) routes.push([from + route.slice(to.length), title, summary]);
  }
}
for (const [route, title, summary] of routes) {
  const dir = new URL(route + '/', root);
  await mkdir(dir, { recursive: true });
  await writeFile(
    new URL('index.html', dir),
    shell
      .replace(/<title>.*?<\/title>/, '<title>' + title + ' · CrackLab</title>')
      .replace(/(<meta\s+name="description"\s+content=")[^"]*/, '$1' + summary)
      .replace(
        '<div id="root"></div>',
        '<div id="root"><main><h1>' + title + '</h1><p>' + summary + '</p></main></div>'
      )
  );
}
const paths = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => '/' + relative(fileURLToPath(root), join(f.parentPath, f.name)).split('\\').join('/'))
  .filter((p) => !p.startsWith('/.') && p !== '/sw.js' && !p.endsWith('bundle-report.html'))
  .sort();
const hash = createHash('sha256');
for (const path of paths) {
  hash.update(path);
  hash.update(await readFile(new URL('.' + path, root)));
}
const cache = 'cracklab-static-' + hash.digest('hex').slice(0, 20);
await writeFile(
  new URL('sw.js', root),
  `
const key=${JSON.stringify(cache)}, paths=${JSON.stringify(paths)};
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(paths))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cracklab-static-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  let path=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;
  if(event.request.mode==='navigate'){
    const indexPath=(url.pathname.endsWith('/')?url.pathname.slice(0,-1):url.pathname)+'/index.html';
    if(paths.includes(indexPath))path=indexPath;
    else if(url.search)return;
  }else if(url.search)return;
  if(paths.includes(path))event.respondWith(caches.open(key).then(cache=>cache.match(path)).then(hit=>hit||fetch(event.request)));
});
`
);
