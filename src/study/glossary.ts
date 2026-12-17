import type { Language } from '../store';

/**
 * Shared, typed bilingual glossary for the Study path ("Studia" / "Study").
 *
 * Terms are referenced by id from the study modules and shown inline as
 * dismissible tooltips. Declaring both languages as the same `Record` type makes
 * TypeScript reject a term defined in one language and missing in the other; the
 * unit tests add the checks types cannot express (equal counts, non-empty fields,
 * and that every id a module references resolves here).
 *
 * Definitions describe only what is real and, where a standard is named, only
 * standards already cited in the project (NIST SP 800-63B, zxcvbn, the RFCs).
 */

export const glossaryIds = [
  'hash',
  'salt',
  'kdf',
  'bcrypt',
  'argon2id',
  'zxcvbn',
  'guesses',
  'hashrate',
  'credential-stuffing',
  'password-spraying',
  'rate-limiting',
  'lockout',
  'mfa',
  'blocklist',
  'k-anonymity',
  'order-of-magnitude',
  'provenance',
  'lookalike',
  'documentation-range',
  'event-4625',
  'event-4624',
  'logon-type',
  'false-positive',
  'passkey',
  'webauthn',
  'phishing-resistant',
  'session-revocation',
  'iam',
  'authorization',
  'siem',
  'correlation',
  'baseline',
  'least-privilege',
  'separation-of-duties',
  'escalation'
] as const;
export type GlossaryId = (typeof glossaryIds)[number];

export interface GlossaryEntry {
  /** Short display term. */
  term: string;
  /** One or two sentences: accessible but technically exact. */
  definition: string;
}

const it: Record<GlossaryId, GlossaryEntry> = {
  hash: {
    term: 'Hash',
    definition:
      'Funzione che trasforma un input in un valore di lunghezza fissa, non invertibile. Da sola è veloce: per le password serve una funzione volutamente lenta (un KDF).'
  },
  salt: {
    term: 'Salt',
    definition:
      'Valore casuale unico aggiunto a ogni password prima del calcolo del verificatore. Impedisce di riusare lo stesso lavoro tra account e rende inutili le tabelle precalcolate.'
  },
  kdf: {
    term: 'KDF',
    definition:
      'Key Derivation Function: funzione di derivazione volutamente costosa (tempo e/o memoria) usata per conservare le password. Moltiplica il costo di ogni singolo tentativo.'
  },
  bcrypt: {
    term: 'bcrypt',
    definition:
      'KDF con un parametro di costo (work factor) che ne regola la lentezza. In CrackLab è misurato con costo 12 su una stringa sintetica fissa.'
  },
  argon2id: {
    term: 'Argon2id',
    definition:
      'KDF moderno che consuma memoria oltre al tempo, per resistere all’hardware specializzato. In CrackLab è misurato con m=19 MiB, t=2, p=1.'
  },
  zxcvbn: {
    term: 'zxcvbn',
    definition:
      'Stimatore di prevedibilità di una password che restituisce un numero di tentativi stimati e un punteggio 0–4, riconoscendo schemi comuni. Non è l’entropia teorica.'
  },
  guesses: {
    term: 'Tentativi stimati',
    definition:
      'Numero di tentativi che un attaccante farebbe plausibilmente prima di indovinare, secondo zxcvbn. CrackLab lo usa al posto di 2^entropia o dello spazio completo delle chiavi.'
  },
  hashrate: {
    term: 'Hashrate',
    definition:
      'Verifiche al secondo che un hardware può calcolare per un dato algoritmo e parametri. Dipende da algoritmo, parametri e macchina; nel modello è una velocità dichiarata.'
  },
  'credential-stuffing': {
    term: 'Credential stuffing',
    definition:
      'Attacco che prova coppie utente/password già trapelate altrove, sfruttando il riuso. Poche richieste per account, molti account: lo ferma l’MFA e l’unicità delle password.'
  },
  'password-spraying': {
    term: 'Password spraying',
    definition:
      'Attacco online che prova poche password molto comuni su moltissimi account, un tentativo per account, per non far scattare il blocco del singolo account.'
  },
  'rate-limiting': {
    term: 'Rate limiting',
    definition:
      'Limite al numero di tentativi in una finestra di tempo. Un limite globale, non solo per account, è ciò che contrasta lo spraying.'
  },
  lockout: {
    term: 'Blocco (lockout)',
    definition:
      'Sospensione di un account dopo troppi errori consecutivi. Protegge il singolo account, ma non vede un tentativo per account distribuito su molti account.'
  },
  mfa: {
    term: 'MFA',
    definition:
      'Autenticazione a più fattori: oltre alla password serve un secondo fattore. App di codici o chiave di sicurezza sono più robuste degli SMS.'
  },
  blocklist: {
    term: 'Blocklist',
    definition:
      'Elenco di password comuni o già compromesse da rifiutare al momento della scelta. Più efficace delle regole di composizione obbligatoria.'
  },
  'k-anonymity': {
    term: 'k-anonymity',
    definition:
      'Tecnica per verificare l’esposizione di una password inviando solo un prefisso del suo hash, così il valore completo non lascia il dispositivo. È il modello della verifica facoltativa.'
  },
  'order-of-magnitude': {
    term: 'Ordine di grandezza',
    definition:
      'Scala approssimativa di un valore (secondi, giorni, secoli), non una cifra precisa. CrackLab comunica tempi e costi così, mai come previsione.'
  },
  provenance: {
    term: 'Provenienza',
    definition:
      'Etichetta che dichiara l’origine di una cifra: misurato (dato reale), derivato (calcolato da misure) o ipotesi (valore illustrativo). Rende contestabile ogni numero.'
  },
  lookalike: {
    term: 'Dominio sosia (lookalike)',
    definition:
      'Dominio costruito per sembrare uno legittimo, o un’etichetta visibile che non coincide con la destinazione reale di un link. Va verificata la destinazione effettiva.'
  },
  'documentation-range': {
    term: 'Intervallo per documentazione',
    definition:
      'Indirizzi e domini riservati a esempi e documentazione: IPv4 RFC 5737 (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24), IPv6 RFC 3849 (2001:db8::/32) e domini `.example`. Non puntano a sistemi reali.'
  },
  'event-4625': {
    term: 'Evento 4625',
    definition:
      'Evento di sicurezza di Windows registrato quando un accesso fallisce. Riporta account, origine, tipo di accesso e un codice di stato (per esempio 0xC000006A, password errata). Da solo non dice perché è fallito né chi ha provato.'
  },
  'event-4624': {
    term: 'Evento 4624',
    definition:
      'Evento di sicurezza di Windows registrato quando un accesso riesce. Un 4624 dopo molti 4625 merita verifica, ma non dimostra una compromissione.'
  },
  'logon-type': {
    term: 'Tipo di accesso',
    definition:
      'Campo degli eventi 4624/4625 che indica come è avvenuto l’accesso: 2 interattivo, 3 rete, 7 sblocco, 10 desktop remoto. Cambia il significato di un evento e dei controlli da applicare.'
  },
  'false-positive': {
    term: 'Falso positivo',
    definition:
      'Segnalazione che sembra un attacco ma ha una causa innocua, per esempio più utenti dietro lo stesso NAT o un servizio con credenziali scadute. Registrarli serve ad affinare le soglie.'
  },
  passkey: {
    term: 'Passkey',
    definition:
      'Credenziale basata su crittografia a chiave pubblica (WebAuthn/FIDO2) legata al dispositivo: non c’è una password da indovinare, riusare o spruzzare. Sostituisce o affianca la password con un fattore resistente al phishing.'
  },
  webauthn: {
    term: 'WebAuthn / FIDO2',
    definition:
      'Standard per l’autenticazione con chiave pubblica: il servizio conserva solo la chiave pubblica, il dispositivo custodisce la privata. Niente segreto condiviso da sottrarre da un database.'
  },
  'phishing-resistant': {
    term: 'Resistente al phishing',
    definition:
      'Proprietà di un fattore (per esempio una passkey o una chiave di sicurezza) legato all’origine del servizio: non è replicabile su un sito sosia, a differenza di un codice OTP che l’utente può digitare altrove.'
  },
  'session-revocation': {
    term: 'Revoca della sessione',
    definition:
      'Invalidazione dei token o dei cookie di sessione attivi dopo un cambio password o un sospetto di compromissione. Una durata breve e la revoca limitano l’uso di una sessione sottratta.'
  },
  iam: {
    term: 'IAM (gestione di identità e accessi)',
    definition:
      'Insieme di processi e strumenti che stabiliscono chi è un’identità, come si autentica e a cosa può accedere. Comprende ciclo di vita degli account, ruoli, revisione degli accessi e tracciamento.'
  },
  authorization: {
    term: 'Autorizzazione',
    definition:
      'Decisione su cosa un’identità già autenticata può fare. Autenticare risponde a «chi sei?», autorizzare a «cosa puoi fare?»: un account valido può comunque non avere alcun permesso.'
  },
  siem: {
    term: 'SIEM',
    definition:
      'Sistema che raccoglie e normalizza eventi da molte fonti, li correla e genera segnalazioni. Mostra evidenze e avvisi, ma l’interpretazione resta all’analista.'
  },
  correlation: {
    term: 'Correlazione',
    definition:
      'Collegamento di eventi diversi per account, sorgente, host o tempo. Eventi vicini nel tempo non sono automaticamente collegati: serve un elemento comune verificabile.'
  },
  baseline: {
    term: 'Baseline',
    definition:
      'Comportamento normale osservato per un account, un host o un servizio. Senza baseline non si distingue un’anomalia da un’abitudine insolita ma legittima.'
  },
  'least-privilege': {
    term: 'Privilegio minimo',
    definition:
      'Principio per cui un’identità riceve solo i permessi necessari al proprio compito e per il tempo necessario. Riduce l’impatto di un account compromesso o usato per errore.'
  },
  'separation-of-duties': {
    term: 'Separazione dei compiti',
    definition:
      'Controllo che impedisce a una sola identità di completare da sola un’operazione sensibile, per esempio richiedere e approvare lo stesso accesso. Riduce errori e abusi.'
  },
  escalation: {
    term: 'Escalation',
    definition:
      'Passaggio motivato di un caso a un livello con più competenza o autorità, con le evidenze raccolte e le lacune note. Si escala per verificare, non per dichiarare una colpa.'
  }
};

const en: Record<GlossaryId, GlossaryEntry> = {
  hash: {
    term: 'Hash',
    definition:
      'A function that maps an input to a fixed-length, non-invertible value. On its own it is fast: passwords need a deliberately slow function (a KDF).'
  },
  salt: {
    term: 'Salt',
    definition:
      'A unique random value added to each password before the verifier is computed. It prevents reusing work across accounts and defeats precomputed tables.'
  },
  kdf: {
    term: 'KDF',
    definition:
      'Key Derivation Function: a deliberately costly function (in time and/or memory) used to store passwords. It multiplies the cost of every single guess.'
  },
  bcrypt: {
    term: 'bcrypt',
    definition:
      'A KDF with a cost parameter (work factor) that sets how slow it is. CrackLab measures it at cost 12 on a fixed synthetic string.'
  },
  argon2id: {
    term: 'Argon2id',
    definition:
      'A modern KDF that spends memory as well as time, to resist specialized hardware. CrackLab measures it at m=19 MiB, t=2, p=1.'
  },
  zxcvbn: {
    term: 'zxcvbn',
    definition:
      'A password predictability estimator returning an estimated guess count and a 0–4 score, recognising common patterns. It is not theoretical entropy.'
  },
  guesses: {
    term: 'Estimated guesses',
    definition:
      'The number of tries an attacker would plausibly make before guessing, per zxcvbn. CrackLab uses this instead of 2^entropy or the whole key space.'
  },
  hashrate: {
    term: 'Hash rate',
    definition:
      'Verifications per second a machine can compute for a given algorithm and parameters. It depends on algorithm, parameters and hardware; in the model it is a declared speed.'
  },
  'credential-stuffing': {
    term: 'Credential stuffing',
    definition:
      'An attack that replays username/password pairs leaked elsewhere, exploiting reuse. Few requests per account, many accounts: MFA and unique passwords stop it.'
  },
  'password-spraying': {
    term: 'Password spraying',
    definition:
      'An online attack that tries a few very common passwords across very many accounts, one try per account, to avoid tripping per-account lockout.'
  },
  'rate-limiting': {
    term: 'Rate limiting',
    definition:
      'A cap on the number of attempts in a time window. A global cap, not only per account, is what counters spraying.'
  },
  lockout: {
    term: 'Lockout',
    definition:
      'Suspending an account after too many consecutive failures. It protects a single account but misses one-try-per-account spread across many accounts.'
  },
  mfa: {
    term: 'MFA',
    definition:
      'Multi-factor authentication: a second factor on top of the password. Code apps or security keys are stronger than SMS.'
  },
  blocklist: {
    term: 'Blocklist',
    definition:
      'A list of common or already-compromised passwords to reject at choice time. More effective than mandatory composition rules.'
  },
  'k-anonymity': {
    term: 'k-anonymity',
    definition:
      'A technique to check a password’s exposure by sending only a prefix of its hash, so the full value never leaves the device. It is the model of the optional check.'
  },
  'order-of-magnitude': {
    term: 'Order of magnitude',
    definition:
      'The approximate scale of a value (seconds, days, centuries), not a precise figure. CrackLab reports times and costs this way, never as a prediction.'
  },
  provenance: {
    term: 'Provenance',
    definition:
      'A label declaring where a figure comes from: measured (real data), derived (computed from measurements) or assumption (an illustrative value). It makes every number contestable.'
  },
  lookalike: {
    term: 'Lookalike',
    definition:
      'A domain built to resemble a legitimate one, or a visible label that does not match a link’s real destination. Check the actual destination.'
  },
  'documentation-range': {
    term: 'Documentation range',
    definition:
      'Addresses and domains reserved for examples and documentation: IPv4 RFC 5737 (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24), IPv6 RFC 3849 (2001:db8::/32) and `.example` domains. They point to no real systems.'
  },
  'event-4625': {
    term: 'Event 4625',
    definition:
      'Windows security event logged when a logon fails. It carries the account, source, logon type and a status code (for example 0xC000006A, wrong password). By itself it does not say why it failed or who tried.'
  },
  'event-4624': {
    term: 'Event 4624',
    definition:
      'Windows security event logged when a logon succeeds. A 4624 after many 4625 events deserves a check, but it does not prove a compromise.'
  },
  'logon-type': {
    term: 'Logon type',
    definition:
      'Field of events 4624/4625 saying how the logon happened: 2 interactive, 3 network, 7 unlock, 10 remote desktop. It changes what an event means and which controls apply.'
  },
  'false-positive': {
    term: 'False positive',
    definition:
      'An alert that looks like an attack but has a harmless cause, for example several users behind one NAT or a service with an expired credential. Recording them tunes the thresholds.'
  },
  passkey: {
    term: 'Passkey',
    definition:
      'A public-key credential (WebAuthn/FIDO2) bound to the device: there is no password to guess, reuse or spray. It replaces or complements the password with a phishing-resistant factor.'
  },
  webauthn: {
    term: 'WebAuthn / FIDO2',
    definition:
      'Standards for public-key authentication: the service stores only the public key while the device keeps the private one. No shared secret to steal from a database.'
  },
  'phishing-resistant': {
    term: 'Phishing-resistant',
    definition:
      'A property of a factor (for example a passkey or a security key) bound to the service origin: it cannot be replayed on a lookalike site, unlike an OTP code a user can type elsewhere.'
  },
  'session-revocation': {
    term: 'Session revocation',
    definition:
      'Invalidating active session tokens or cookies after a password change or a suspected compromise. A short lifetime and revocation limit the use of a stolen session.'
  },
  iam: {
    term: 'IAM (identity and access management)',
    definition:
      'The processes and tools that establish who an identity is, how it authenticates and what it can reach. It covers the account lifecycle, roles, access reviews and tracing.'
  },
  authorization: {
    term: 'Authorization',
    definition:
      'The decision about what an already authenticated identity may do. Authentication answers “who are you?”, authorization “what may you do?”: a valid account can still hold no permission at all.'
  },
  siem: {
    term: 'SIEM',
    definition:
      'A system that collects and normalizes events from many sources, correlates them and raises alerts. It surfaces evidence and alerts, but interpretation stays with the analyst.'
  },
  correlation: {
    term: 'Correlation',
    definition:
      'Linking different events by account, source, host or time. Events close in time are not automatically related: a verifiable common element is needed.'
  },
  baseline: {
    term: 'Baseline',
    definition:
      'The normal behaviour observed for an account, host or service. Without a baseline an anomaly cannot be told from an unusual but legitimate habit.'
  },
  'least-privilege': {
    term: 'Least privilege',
    definition:
      'The principle that an identity receives only the permissions its task needs, for as long as it needs them. It limits the impact of a compromised or misused account.'
  },
  'separation-of-duties': {
    term: 'Separation of duties',
    definition:
      'A control that stops a single identity from completing a sensitive operation alone, for example requesting and approving the same access. It reduces errors and abuse.'
  },
  escalation: {
    term: 'Escalation',
    definition:
      'The reasoned hand-over of a case to a level with more expertise or authority, with the evidence gathered and the known gaps. You escalate to verify, not to assign blame.'
  }
};

export const glossary: Record<Language, Record<GlossaryId, GlossaryEntry>> = { it, en };
