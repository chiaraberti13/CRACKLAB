import type { Language } from '../store';
import type { PolicyFindingKey } from './probes';
import type { AttackMode, HashMode } from './mockups';

/**
 * Typed bilingual catalog for the practice simulations ("Simula" / "Simulate").
 *
 * Each scenario places the learner in a realistic but entirely synthetic
 * situation, gives them a live control to operate (a "probe", wired to the real
 * pure engines in `teachingCases`, `model/estimate` and `probes`), and a set of
 * claims to judge. Every claim carries the same four fields — what you observe,
 * what it means, what you cannot conclude, and the recommended action — because
 * the point of the app is teaching the limits of the tool, not only its outputs.
 *
 * Declaring both `it` and `en` as the same types makes TypeScript reject a key
 * present in one language and missing in the other. The unit tests add the checks
 * that types cannot express: equal case counts, full verdict coverage, and that
 * every datum is synthetic (RFC 5737 addresses and `.example` domains only).
 */

export const scenarioIds = [
  'stolen-forum-db',
  'sso-failed-logins',
  'time-and-cost',
  'pwned-example',
  'app-password-policy',
  'incident-artifacts',
  'identity-triage'
] as const;
export type ScenarioId = (typeof scenarioIds)[number];

export type Difficulty = 'base' | 'intermediate' | 'advanced';
export const difficulties: readonly Difficulty[] = ['base', 'intermediate', 'advanced'] as const;

export type CaseType = 'cracking' | 'online' | 'exposure' | 'policy' | 'artifact';
export const caseTypes: readonly CaseType[] = ['cracking', 'online', 'exposure', 'policy', 'artifact'] as const;

/** Which live control a scenario shows. Each maps to a real pure engine. */
export type ProbeKind = 'offline' | 'log' | 'estimate' | 'exposure' | 'policy' | 'inert' | 'triage';

/** A judged claim can be well founded, risky/dangerous, or only verifiable elsewhere. */
export type Verdict = 'sound' | 'risky' | 'ambiguous';
export const verdicts: readonly Verdict[] = ['sound', 'risky', 'ambiguous'] as const;

/** Language-independent scenario metadata (shared by both languages). */
export interface ScenarioMeta {
  type: CaseType;
  difficulty: Difficulty;
  probe: ProbeKind;
  /** Synthetic, fixed guess count for the `estimate` probe (declared as an assumption). */
  guesses?: number;
}

export const scenarioMeta: Record<ScenarioId, ScenarioMeta> = {
  'stolen-forum-db': { type: 'cracking', difficulty: 'base', probe: 'offline' },
  'sso-failed-logins': { type: 'online', difficulty: 'intermediate', probe: 'log' },
  'time-and-cost': { type: 'cracking', difficulty: 'advanced', probe: 'estimate', guesses: 3e11 },
  'pwned-example': { type: 'exposure', difficulty: 'base', probe: 'exposure' },
  'app-password-policy': { type: 'policy', difficulty: 'intermediate', probe: 'policy' },
  'incident-artifacts': { type: 'artifact', difficulty: 'advanced', probe: 'inert' },
  'identity-triage': { type: 'online', difficulty: 'advanced', probe: 'triage' }
};

/**
 * The Study module each scenario links back to (slug only, to keep this module
 * free of any import from `study/`). The Study catalog holds the forward map
 * (`moduleScenario`); a unit test checks the two maps invert each other, so the
 * theory ↔ practice links stay consistent.
 */
export const studyModuleFor: Record<ScenarioId, string> = {
  'stolen-forum-db': 'storage-and-salt',
  'sso-failed-logins': 'online-attacks',
  'time-and-cost': 'time-and-cost',
  'pwned-example': 'breach-exposure',
  'app-password-policy': 'password-policy',
  'incident-artifacts': 'incident-artifacts',
  'identity-triage': 'iam-detection'
};

export interface SimCase {
  verdict: Verdict;
  /** The statement the learner judges. */
  claim: string;
  /** What is actually visible in the probe. */
  observe: string;
  /** What that observation means. */
  meaning: string;
  /** What the observation does NOT let you conclude. */
  cannot: string;
  /** The recommended next step. */
  action: string;
}

export interface Scenario {
  title: string;
  /** One line for the index card. */
  summary: string;
  /** The realistic, synthetic situation. */
  context: string;
  /** Declares exactly what is synthetic or simulated in this scenario. */
  dataNote: string;
  /** Explains what the live control does. */
  probeIntro: string;
  cases: SimCase[];
}

/**
 * Inert, synthetic artifacts for the `incident-artifacts` scenario. They are
 * rendered as plain text — never an executable command or a real link. The visible
 * label and the real host differ on purpose, to teach lookalike detection. The only
 * address is in RFC 5737's 203.0.113.0/24 documentation range.
 */
export const inertArtifacts = {
  command: 'hashcat -m 0 -a 3 arcadia-forum.example.dump ?u?l?l?l?l?d?d?d?d',
  linkLabel: 'arcadia-forum.example/reset',
  linkHost: 'login-verify.example',
  linkFull: 'https://login-verify.example/reset?shows=arcadia-forum.example&ref=203.0.113.7'
} as const;

const it: Record<ScenarioId, Scenario> = {
  'stolen-forum-db': {
    title: 'Un database sottratto da un forum',
    summary: 'Leggi quanto conta il modo in cui le password erano conservate.',
    context:
      'Il forum di hobbisti arcadia-forum.example ha subito una fuga di dati: qualcuno ha pubblicato il database con i verificatori delle password. Vuoi capire quanto pesa il modo in cui erano conservate.',
    dataNote:
      'Database e dominio sono inventati. Lo spazio di ricerca è ridotto a numeri didattici (poche possibilità per record), non è un attacco reale.',
    probeIntro:
      'Scegli lo spazio di ricerca e le difese lato server, poi osserva come cambia il lavoro per verificare due record.',
    cases: [
      {
        verdict: 'sound',
        claim: 'Con salt unici per record l’attaccante non può riusare lo stesso lavoro su più account.',
        observe: 'Attivando «salt distinti» le verifiche complessive raddoppiano, da N a 2N, per due record.',
        meaning:
          'Il salt unico impedisce di condividere il lavoro tra record: ogni account va attaccato per conto suo.',
        cannot:
          'Non puoi concludere che il salt renda forte una password debole: cambia il costo di riuso, non l’indovinabilità.',
        action: 'Genera un salt casuale per ogni record e conservalo insieme al verificatore.'
      },
      {
        verdict: 'risky',
        claim: 'Le «unità di lavoro» mostrate sono il tempo reale necessario a forzare queste password.',
        observe: 'Le unità sono un conteggio illustrativo (1 oppure 10 per verifica), senza secondi né hardware.',
        meaning: 'È un modello relativo per confrontare scelte di conservazione, non una stima temporale.',
        cannot: 'Non puoi concludere una durata in ore o giorni da questi numeri.',
        action: 'Per ordini di grandezza temporali usa il percorso Prova, che dichiara hardware e assunzioni.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Se lo spazio esaustivo 4³ costa poco, anche le password reali del forum cadranno subito.',
        observe: 'Lo spazio è fissato a 64 possibilità solo per la didattica.',
        meaning: 'Serve a mostrare il rapporto tra dimensione dello spazio e costo, non la realtà del forum.',
        cannot:
          'Non puoi concludere nulla sulle password vere: il loro spazio dipende da lunghezza e casualità sconosciute.',
        action: 'Verifica la robustezza di un esempio inventato nel percorso Prova prima di trarre conclusioni.'
      }
    ]
  },
  'sso-failed-logins': {
    title: 'Accessi falliti sul portale SSO',
    summary: 'Distingui un attacco da un disservizio leggendo i registri.',
    context:
      'Sei nel centro operativo di sicurezza di sso.northwind.example. Nei log vedi raffiche di accessi falliti provenienti da 198.51.100.23 e vuoi distinguere un attacco da un disservizio.',
    dataNote:
      'Log, dominio e indirizzi IP (198.51.100.0/24, intervallo riservato alla documentazione dalla RFC 5737) sono sintetici.',
    probeIntro: 'Scegli il registro sintetico e il controllo applicato, poi osserva cosa viene bloccato o segnalato.',
    cases: [
      {
        verdict: 'sound',
        claim: 'Il password spraying si riconosce meglio correlando gli errori su molti account distinti.',
        observe: 'Con «spraying» e «avviso da 4 account distinti» il segnale trasversale diventa «sì».',
        meaning:
          'Pochi errori su tanti account sfuggono al contatore del singolo account ma emergono dalla correlazione.',
        cannot: 'Non puoi concludere l’identità dell’attaccante dal solo segnale trasversale.',
        action: 'Correla gli errori tra account e servizi e indaga il contesto prima di intervenire.'
      },
      {
        verdict: 'risky',
        claim: 'Il blocco dopo 5 errori sul singolo account ferma da solo lo spraying.',
        observe: 'Con «spraying» e «blocco dopo 5 errori» gli eventi bloccati restano 0.',
        meaning: 'Lo spraying fa un solo errore per account: non supera mai la soglia del singolo account.',
        cannot: 'Non puoi concludere di essere protetto dallo spraying con il solo blocco per account.',
        action: 'Affianca al blocco un limite globale e la correlazione trasversale tra account.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Quattro errori su quattro account distinti significano certamente un attacco in corso.',
        observe: 'Il registro mostra la distribuzione degli errori, non la loro causa.',
        meaning: 'La stessa forma può nascere da un disservizio, da un client mal configurato o da una prova.',
        cannot: 'Non puoi concludere l’intento da soli numeri.',
        action: 'Verifica orari, user-agent e stato dei servizi prima di classificarlo come attacco.'
      }
    ]
  },
  'time-and-cost': {
    title: 'Quanto tempo e quanto costa?',
    summary: 'Leggi tempo e costo di un attacco senza scambiarli per una previsione.',
    context:
      'Un collega chiede: «quanto tempo e quanto denaro servono per forzare questa password?». Usi la stima di CrackLab su un esempio con circa 3×10¹¹ tentativi stimati.',
    dataNote:
      'Il numero di tentativi (≈3×10¹¹) è un’ipotesi illustrativa fissa; tempo e costo derivano dal dataset dichiarato, non da una misura locale.',
    probeIntro:
      'Scegli lo scenario di attaccante e osserva come cambiano l’ordine di grandezza del tempo e il costo illustrativo per i quattro algoritmi.',
    cases: [
      {
        verdict: 'sound',
        claim:
          'A parità di tentativi, un KDF lento come Argon2id sposta il tempo di molti ordini di grandezza rispetto a MD5.',
        observe: 'Nella tabella il tempo per Argon2id è enormemente maggiore di quello per MD5.',
        meaning: 'L’algoritmo di conservazione moltiplica il costo di ogni singolo tentativo.',
        cannot:
          'Non puoi concludere che Argon2id renda sicura una password prevedibile: i tentativi stimati restano gli stessi.',
        action: 'Combina Argon2id lato server con password generate da un gestore.'
      },
      {
        verdict: 'risky',
        claim: 'Il costo in dollari mostrato è il prezzo che un attaccante pagherà davvero.',
        observe: 'Il costo deriva da un prezzo orario dichiarato come «ipotesi».',
        meaning: 'È un confronto relativo tra scenari, basato su un prezzo illustrativo.',
        cannot: 'Non puoi concludere una spesa reale né un budget d’attacco.',
        action: 'Tratta il costo come ordine di grandezza relativo, non come preventivo.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Lo scenario «Aggressivo» indica quando cadrà questa password.',
        observe: 'Gli scenari cambiano velocità e prezzo assunti, non il numero di tentativi.',
        meaning: 'Sono tre ipotesi di attaccante, non un intervallo di confidenza.',
        cannot: 'Non puoi concludere una data: la posizione reale della password tra i tentativi è incerta.',
        action: 'Verifica la robustezza dell’esempio e le assunzioni dichiarate prima di comunicare una stima.'
      }
    ]
  },
  'pwned-example': {
    title: 'Un esempio nel corpus delle password note',
    summary: 'Impara a leggere «presente» e «assente» senza conclusioni affrettate.',
    context:
      'Vuoi insegnare a un utente come leggere il risultato di una verifica tipo «Pwned Passwords» su un esempio inventato, senza trarre conclusioni sbagliate.',
    dataNote: 'Corpus, esempi e conteggi sono simulati in locale: qui non viene inviata alcuna richiesta di rete.',
    probeIntro:
      'Scegli un esempio inventato e osserva il risultato simulato (presente o assente) e il conteggio illustrativo.',
    cases: [
      {
        verdict: 'sound',
        claim: '«Presente nel corpus» significa che quell’esempio è già comparso in raccolte note e va evitato.',
        observe: 'Per «summer-2021» il risultato è «presente» con un conteggio simulato elevato.',
        meaning: 'Una password già circolata è esposta al credential stuffing e non va usata.',
        cannot: 'Non puoi concludere da quale sito o violazione provenga.',
        action: 'Scartala e scegli una password nuova, lunga e casuale.'
      },
      {
        verdict: 'risky',
        claim: '«Assente nel corpus» significa che la password è sicura.',
        observe: 'Per «fiore-lago-remo-dado» il risultato è «assente».',
        meaning: 'Assente vuol dire soltanto «non presente in questa raccolta».',
        cannot: 'Non puoi concludere robustezza né unicità: anche una password debole può essere assente.',
        action: 'Valuta la robustezza separatamente nel percorso Prova e attiva l’MFA.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Un conteggio basso (per esempio 6) significa che la password è quasi sicura.',
        observe: 'Per «company2024» il risultato è «presente» con conteggio 6.',
        meaning: 'Anche una sola comparsa indica esposizione.',
        cannot: 'Non puoi concludere una soglia di sicurezza dal valore del conteggio.',
        action: 'Tratta qualsiasi presenza come motivo per cambiare la password e verifica l’account altrove.'
      }
    ]
  },
  'app-password-policy': {
    title: 'La policy password di una web app',
    summary: 'Valuta una policy a fattore unico e i suoi limiti.',
    context:
      'Devi rivedere la policy delle password di una web app, app.meridian.example, in cui la password è l’unico fattore di autenticazione.',
    dataNote: 'App e dominio sono inventati. Le indicazioni seguono NIST SP 800-63B, già citato nel percorso Progetta.',
    probeIntro: 'Imposta lunghezza minima, blocklist e simbolo obbligatorio, poi osserva come cambiano i riscontri.',
    cases: [
      {
        verdict: 'sound',
        claim: 'Lunghezza minima 15 più una blocklist di password note è una base coerente per un fattore unico.',
        observe: 'Con minimo 15 e blocklist attiva entrambi i riscontri risultano positivi.',
        meaning: 'Lunghezza e controllo contro scelte note alzano il costo degli attacchi più comuni.',
        cannot: 'Non puoi concludere che ogni password accettata sia forte.',
        action: 'Affianca l’MFA dove possibile e consenti i gestori di password (incolla incluso).'
      },
      {
        verdict: 'risky',
        claim: 'Rendere obbligatorio un simbolo aumenta sempre la robustezza.',
        observe: 'Attivando «simbolo obbligatorio» compare un avviso, non un riscontro positivo.',
        meaning: 'Il vincolo spinge verso sostituzioni prevedibili (a→@, o→0) che gli attaccanti conoscono.',
        cannot: 'Non puoi concludere che la composizione forzata riduca le password indovinabili.',
        action: 'Preferisci lunghezza e blocklist alle regole di composizione obbligatoria.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Se la policy risulta a posto, nessuna password degli utenti sarà indovinabile.',
        observe: 'I riscontri valutano le regole, non le password realmente scelte dagli utenti.',
        meaning: 'Una regola soddisfatta non misura le scelte effettive.',
        cannot: 'Non puoi concludere l’assenza di password deboli dal solo stato della policy.',
        action: 'Verifica con un audit su dati reali nel rispetto della privacy e monitora le compromissioni.'
      }
    ]
  },
  'incident-artifacts': {
    title: 'Artefatti trovati in un report di incidente',
    summary: 'Interpreta un comando e un link senza mai eseguirli.',
    context:
      'In un report di incidente trovi due artefatti: un comando e un link. Devi interpretarli senza eseguirli e senza aprirli.',
    dataNote:
      'Comando e link sono inerti e sintetici: qui non si aprono e non vengono eseguiti. Il dominio .example e l’IP 203.0.113.0/24 sono riservati alla documentazione.',
    probeIntro: 'Osserva gli artefatti simulati. Nessun pulsante qui apre un link o lancia un comando.',
    cases: [
      {
        verdict: 'sound',
        claim:
          'Il comando rivela i parametri dell’attacco ipotizzato: un algoritmo veloce e una maschera di caratteri.',
        observe: 'Il comando mostra «-m 0» (MD5) e una maschera «?u?l?l?l?l?d?d?d?d».',
        meaning: 'Descrive un tentativo su hash veloci con password di forma prevedibile.',
        cannot: 'Non puoi concludere che l’attacco sia riuscito né quali password siano cadute.',
        action: 'Documenta i parametri e correla con i log; non eseguire il comando su dati reali.'
      },
      {
        verdict: 'risky',
        claim: 'Eseguo il comando così com’è per verificare se funziona.',
        observe: 'Il comando fa riferimento a un file di dump e lancerebbe hashcat in locale.',
        meaning: 'Eseguirlo tratterebbe credenziali reali e potrebbe violare policy e legge.',
        cannot: 'Non puoi concludere nulla di legittimo eseguendolo fuori da un ambiente autorizzato.',
        action: 'Agisci solo in ambienti isolati e autorizzati, con dati sintetici e uno scope scritto.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Il link porta al vero sito di login indicato nel testo.',
        observe: 'Il testo mostra «arcadia-forum.example» ma l’host reale è «login-verify.example».',
        meaning: 'È un classico lookalike: l’etichetta visibile non coincide con la destinazione.',
        cannot: 'Non puoi concludere che sia il sito legittimo dalla sola etichetta.',
        action: 'Verifica il dominio reale fuori banda e non aprire il link.'
      }
    ]
  },
  'identity-triage': {
    title: 'Triage di identità: raffica di errori e un accesso',
    summary: 'Filtra gli eventi, controlla il ruolo e scegli un passo proporzionato.',
    context:
      'Sul PC-HR-07 del dominio corp.example il registro mostra molti errori di accesso e un accesso riuscito. Devi capire se chiudere il caso, verificare ed escalare o altro, leggendo eventi e ruoli.',
    dataNote:
      'Eventi, account (@corp.example), host e indirizzi (RFC 5737) sono sintetici. Nessun sistema reale è letto o contattato; la regola valuta la forma dei dati, non l’intento.',
    probeIntro:
      'Scegli il caso, filtra per account, sorgente, host e tipo di accesso, consulta la matrice dei ruoli, poi decidi e confronta con la regola.',
    cases: [
      {
        verdict: 'sound',
        claim:
          'Una raffica di errori seguita da un accesso, su un account con ruolo elevato, va verificata ed escalata con le evidenze.',
        observe:
          'Nel caso «Raffica poi accesso» sei errori in rete dalla stessa sorgente precedono un 4624 e l’account ha privilegi elevati.',
        meaning: 'La forma è sospetta e l’impatto potenziale è alto: la confidenza è media, non conclusiva.',
        cannot: 'Non puoi concludere una compromissione: mancano stato MFA, conferma dell’utente e gruppi reali.',
        action:
          'Contatta l’utente, controlla il secondo fattore e l’appartenenza ai gruppi, poi escala con evidenze e lacune.'
      },
      {
        verdict: 'risky',
        claim: 'Un accesso riuscito dopo molti errori dimostra che l’account è compromesso.',
        observe:
          'Il registro mostra la sequenza 4625…4624 ma non dice chi ha digitato la password né se c’era un secondo fattore.',
        meaning: 'Il successo dopo gli errori è un indizio che merita verifica, non una prova.',
        cannot: 'Non puoi concludere intento, attore o compromissione dai soli eventi.',
        action: 'Raccogli le evidenze mancanti e dichiara solo ciò che i dati sostengono.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Tre errori interattivi e poi un accesso dalla stessa postazione sono un errore di digitazione.',
        observe:
          'Nel caso «Errori di digitazione» i tre 4625 sono di tipo 2 dalla stessa sorgente, seguiti da un 4624.',
        meaning: 'È la forma tipica di un errore dell’utente, compatibile anche con altre cause.',
        cannot: 'Non puoi escludere un abuso senza la conferma dell’utente.',
        action: 'Chiudi come errore probabile e annota il falso positivo; riapri se emergono altri segnali.'
      }
    ]
  }
};

const en: Record<ScenarioId, Scenario> = {
  'stolen-forum-db': {
    title: 'A stolen forum database',
    summary: 'Read how much the way passwords were stored really matters.',
    context:
      'The hobby forum arcadia-forum.example suffered a breach: someone posted the database with the password verifiers. You want to understand how much their storage choices matter.',
    dataNote:
      'The database and domain are invented. The search space is reduced to teaching numbers (a few possibilities per record); this is not a real attack.',
    probeIntro:
      'Pick the search space and the server-side defenses, then watch how the work to verify two records changes.',
    cases: [
      {
        verdict: 'sound',
        claim: 'With unique per-record salts, the attacker cannot reuse the same work across accounts.',
        observe: 'Turning on “distinct salts” doubles the total verifications, from N to 2N, for two records.',
        meaning: 'A unique salt prevents sharing work across records: each account has to be attacked on its own.',
        cannot: 'You cannot conclude that salt makes a weak password strong: it changes reuse cost, not guessability.',
        action: 'Generate a random salt for each record and store it alongside the verifier.'
      },
      {
        verdict: 'risky',
        claim: 'The “work units” shown are the real time it will take to crack these passwords.',
        observe: 'The units are an illustrative count (1 or 10 per verification), with no seconds and no hardware.',
        meaning: 'It is a relative model for comparing storage choices, not a time estimate.',
        cannot: 'You cannot conclude a duration in hours or days from these numbers.',
        action: 'For time orders of magnitude use the Try path, which declares hardware and assumptions.'
      },
      {
        verdict: 'ambiguous',
        claim: 'If the exhaustive 4³ space is cheap, the forum’s real passwords will fall just as fast.',
        observe: 'The space is fixed at 64 possibilities purely for teaching.',
        meaning: 'It illustrates the relationship between space size and cost, not the forum’s reality.',
        cannot:
          'You cannot conclude anything about the real passwords: their space depends on unknown length and randomness.',
        action: 'Check the strength of an invented example in the Try path before drawing conclusions.'
      }
    ]
  },
  'sso-failed-logins': {
    title: 'Failed sign-ins on the SSO portal',
    summary: 'Tell an attack from an outage by reading the logs.',
    context:
      'You are in the security operations center for sso.northwind.example. The logs show bursts of failed sign-ins from 198.51.100.23 and you want to tell an attack from an outage.',
    dataNote: 'Logs, domain and IP addresses (198.51.100.0/24, the RFC 5737 documentation range) are synthetic.',
    probeIntro: 'Pick the synthetic log and the applied control, then watch what gets blocked or flagged.',
    cases: [
      {
        verdict: 'sound',
        claim: 'Password spraying is best spotted by correlating failures across many distinct accounts.',
        observe: 'With “spraying” and “alert at 4 distinct accounts”, the cross-account signal turns to “yes”.',
        meaning: 'A few failures across many accounts escape the per-account counter but surface under correlation.',
        cannot: 'You cannot conclude the attacker’s identity from the cross-account signal alone.',
        action: 'Correlate failures across accounts and services and investigate the context before acting.'
      },
      {
        verdict: 'risky',
        claim: 'Locking after 5 failures per account stops spraying on its own.',
        observe: 'With “spraying” and “lock after 5 failures”, blocked events stay at 0.',
        meaning: 'Spraying makes one failure per account: it never crosses the per-account threshold.',
        cannot: 'You cannot conclude you are protected from spraying with per-account lockout alone.',
        action: 'Pair lockout with a global cap and cross-account correlation.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Four failures across four distinct accounts certainly mean an attack in progress.',
        observe: 'The log shows the distribution of failures, not their cause.',
        meaning: 'The same shape can come from an outage, a misconfigured client or a test.',
        cannot: 'You cannot conclude intent from numbers alone.',
        action: 'Check timestamps, user agents and service status before classifying it as an attack.'
      }
    ]
  },
  'time-and-cost': {
    title: 'How long and how much?',
    summary: 'Read attack time and cost without mistaking them for a prediction.',
    context:
      'A colleague asks: “how much time and money does it take to crack this password?”. You use CrackLab’s estimate on an example with about 3×10¹¹ estimated guesses.',
    dataNote:
      'The guess count (≈3×10¹¹) is a fixed illustrative assumption; time and cost come from the declared dataset, not a local measurement.',
    probeIntro:
      'Pick the attacker scenario and watch how the order of magnitude of time and the illustrative cost change across the four algorithms.',
    cases: [
      {
        verdict: 'sound',
        claim: 'For the same guess count, a slow KDF like Argon2id shifts time by many orders of magnitude versus MD5.',
        observe: 'In the table, the time for Argon2id is vastly larger than the time for MD5.',
        meaning: 'The storage algorithm multiplies the cost of every single guess.',
        cannot: 'You cannot conclude Argon2id makes a predictable password safe: the estimated guesses stay the same.',
        action: 'Combine server-side Argon2id with manager-generated passwords.'
      },
      {
        verdict: 'risky',
        claim: 'The dollar cost shown is the price an attacker will really pay.',
        observe: 'The cost comes from an hourly price declared as an “assumption”.',
        meaning: 'It is a relative comparison across scenarios, built on an illustrative price.',
        cannot: 'You cannot conclude a real spend or an attack budget.',
        action: 'Treat the cost as a relative order of magnitude, not a quote.'
      },
      {
        verdict: 'ambiguous',
        claim: 'The “Aggressive” scenario tells you when this password will fall.',
        observe: 'Scenarios change the assumed speed and price, not the number of guesses.',
        meaning: 'They are three attacker assumptions, not a confidence interval.',
        cannot: 'You cannot conclude a date: the password’s real rank among the guesses is uncertain.',
        action: 'Check the example’s strength and the declared assumptions before communicating an estimate.'
      }
    ]
  },
  'pwned-example': {
    title: 'An example in the known-password corpus',
    summary: 'Learn to read “found” and “absent” without jumping to conclusions.',
    context:
      'You want to teach a user how to read the result of a “Pwned Passwords”-style check on an invented example, without drawing the wrong conclusions.',
    dataNote: 'The corpus, examples and counts are simulated locally: no network request is sent here.',
    probeIntro: 'Pick an invented example and watch the simulated result (found or absent) and the illustrative count.',
    cases: [
      {
        verdict: 'sound',
        claim:
          '“Found in the corpus” means that example has already appeared in known collections and should be avoided.',
        observe: 'For “summer-2021” the result is “found” with a high simulated count.',
        meaning: 'A password that has already circulated is exposed to credential stuffing and must not be used.',
        cannot: 'You cannot conclude which site or breach it came from.',
        action: 'Discard it and choose a fresh, long, random password.'
      },
      {
        verdict: 'risky',
        claim: '“Absent from the corpus” means the password is safe.',
        observe: 'For “fiore-lago-remo-dado” the result is “absent”.',
        meaning: 'Absent only means “not in this collection”.',
        cannot: 'You cannot conclude strength or uniqueness: even a weak password can be absent.',
        action: 'Assess strength separately in the Try path and turn on MFA.'
      },
      {
        verdict: 'ambiguous',
        claim: 'A low count (say 6) means the password is almost safe.',
        observe: 'For “company2024” the result is “found” with a count of 6.',
        meaning: 'Even a single appearance signals exposure.',
        cannot: 'You cannot conclude a safety threshold from the count value.',
        action: 'Treat any appearance as a reason to change the password and check the account elsewhere.'
      }
    ]
  },
  'app-password-policy': {
    title: 'A web app’s password policy',
    summary: 'Evaluate a single-factor policy and its limits.',
    context:
      'You have to review the password policy of a web app, app.meridian.example, where the password is the only authentication factor.',
    dataNote:
      'The app and domain are invented. The guidance follows NIST SP 800-63B, already cited in the Design path.',
    probeIntro: 'Set the minimum length, the blocklist and the required symbol, then watch how the findings change.',
    cases: [
      {
        verdict: 'sound',
        claim: 'A 15-character minimum plus a blocklist of known passwords is a coherent baseline for a single factor.',
        observe: 'With a minimum of 15 and the blocklist on, both findings are positive.',
        meaning: 'Length and a check against known choices raise the cost of the most common attacks.',
        cannot: 'You cannot conclude that every accepted password is strong.',
        action: 'Add MFA where possible and allow password managers (including paste).'
      },
      {
        verdict: 'risky',
        claim: 'Requiring a symbol always increases strength.',
        observe: 'Turning on “require a symbol” raises a warning, not a positive finding.',
        meaning: 'The rule pushes users toward predictable substitutions (a→@, o→0) that attackers know.',
        cannot: 'You cannot conclude that forced composition reduces guessable passwords.',
        action: 'Prefer length and a blocklist over mandatory composition rules.'
      },
      {
        verdict: 'ambiguous',
        claim: 'If the policy reads as fine, none of the users’ passwords will be guessable.',
        observe: 'The findings judge the rules, not the passwords users actually choose.',
        meaning: 'A satisfied rule does not measure real choices.',
        cannot: 'You cannot conclude the absence of weak passwords from the policy state alone.',
        action: 'Verify with an audit on real data, respecting privacy, and monitor for compromises.'
      }
    ]
  },
  'incident-artifacts': {
    title: 'Artifacts found in an incident report',
    summary: 'Interpret a command and a link without ever running them.',
    context:
      'In an incident report you find two artifacts: a command and a link. You have to interpret them without running or opening them.',
    dataNote:
      'The command and link are inert and synthetic: here they do not open and are not executed. The .example domain and the 203.0.113.0/24 address are reserved for documentation.',
    probeIntro: 'Look at the simulated artifacts. No button here opens a link or launches a command.',
    cases: [
      {
        verdict: 'sound',
        claim: 'The command reveals the assumed attack parameters: a fast algorithm and a character mask.',
        observe: 'The command shows “-m 0” (MD5) and a mask “?u?l?l?l?l?d?d?d?d”.',
        meaning: 'It describes an attempt on fast hashes against predictably shaped passwords.',
        cannot: 'You cannot conclude that the attack succeeded or which passwords fell.',
        action: 'Document the parameters and correlate with the logs; do not run the command on real data.'
      },
      {
        verdict: 'risky',
        claim: 'I’ll run the command as-is to check whether it works.',
        observe: 'The command references a dump file and would launch hashcat locally.',
        meaning: 'Running it would handle real credentials and could breach policy and law.',
        cannot: 'You cannot conclude anything legitimate by running it outside an authorized environment.',
        action: 'Act only in isolated, authorized environments, with synthetic data and a written scope.'
      },
      {
        verdict: 'ambiguous',
        claim: 'The link goes to the real login site shown in the text.',
        observe: 'The text shows “arcadia-forum.example” but the real host is “login-verify.example”.',
        meaning: 'It is a classic lookalike: the visible label does not match the destination.',
        cannot: 'You cannot conclude it is the legitimate site from the label alone.',
        action: 'Verify the real domain out of band and do not open the link.'
      }
    ]
  },
  'identity-triage': {
    title: 'Identity triage: a burst of failures and a sign-in',
    summary: 'Filter the events, check the role and choose a proportionate step.',
    context:
      'On PC-HR-07 in the corp.example domain the log shows many failed sign-ins and one successful one. You must decide whether to close the case, verify and escalate, or something else, reading events and roles.',
    dataNote:
      'Events, accounts (@corp.example), hosts and addresses (RFC 5737) are synthetic. No real system is read or contacted; the rule judges the shape of the data, not intent.',
    probeIntro:
      'Pick the case, filter by account, source, host and logon type, read the role matrix, then decide and compare with the rule.',
    cases: [
      {
        verdict: 'sound',
        claim:
          'A burst of failures followed by a sign-in, on an account with an elevated role, should be verified and escalated with the evidence.',
        observe:
          'In the “Burst then sign-in” case six network failures from one source precede a 4624 and the account has elevated rights.',
        meaning: 'The shape is suspicious and the potential impact is high: confidence is medium, not conclusive.',
        cannot: 'You cannot conclude a compromise: MFA state, the user’s confirmation and real groups are missing.',
        action: 'Contact the user, check the second factor and group membership, then escalate with evidence and gaps.'
      },
      {
        verdict: 'risky',
        claim: 'A successful sign-in after many failures proves the account is compromised.',
        observe:
          'The log shows the 4625…4624 sequence but not who typed the password or whether a second factor applied.',
        meaning: 'Success after failures is a clue that deserves verification, not proof.',
        cannot: 'You cannot conclude intent, actor or compromise from events alone.',
        action: 'Collect the missing evidence and declare only what the data supports.'
      },
      {
        verdict: 'ambiguous',
        claim: 'Three interactive failures then a sign-in from the same workstation are a typing mistake.',
        observe: 'In the “Typing mistakes” case the three 4625 events are type 2 from one source, followed by a 4624.',
        meaning: 'It is the usual shape of a user error, though other causes fit too.',
        cannot: 'You cannot rule out misuse without the user’s confirmation.',
        action: 'Close as a probable error and note the false positive; reopen if other signals appear.'
      }
    ]
  }
};

export const scenarios: Record<Language, Record<ScenarioId, Scenario>> = { it, en };

/** UI chrome for the Simulate path: index, filters, probe controls and verdict feedback. */
export interface SimulateUi {
  title: string;
  intro: string;
  missing: string;
  backToIndex: string;
  openStudy: string;
  filterDifficulty: string;
  filterType: string;
  all: string;
  count: (n: number) => string;
  noMatch: string;
  difficulty: Record<Difficulty, string>;
  type: Record<CaseType, string>;
  simulatedBanner: string;
  contextTitle: string;
  dataTitle: string;
  probeTitle: string;
  casesTitle: string;
  verdictPrompt: string;
  verdict: Record<Verdict, string>;
  verdictHint: Record<Verdict, string>;
  observe: string;
  meaning: string;
  cannot: string;
  action: string;
  pickCorrect: string;
  pickWrong: (right: string) => string;
  info: string;
  closeNote: string;
  provenance: string;
  probe: {
    offlineStrategy: string;
    offlineSpaces: { dictionary: string; mask: string; exhaustive: string };
    offlineSalts: string;
    offlineSlow: string;
    offlinePossibilities: string;
    offlineChecks: string;
    offlineUnits: string;
    logLog: string;
    logLogs: { dictionary: string; stuffing: string; spraying: string };
    logControl: string;
    logControls: Record<'observe' | 'lockout' | 'rate' | 'delay' | 'correlate' | 'mfa', string>;
    logRows: {
      total: string;
      known: string;
      firstFactor: string;
      access: string;
      blocked: string;
      detected: string;
      wait: string;
    };
    yes: string;
    no: string;
    estimateScenario: string;
    exposureSample: string;
    exposureSampleNames: Record<'summer-2021' | 'company2024' | 'fiore-lago-remo-dado', string>;
    exposureFound: (count: string) => string;
    exposureAbsent: string;
    exposureResult: string;
    policyLength: string;
    policyBlocklist: string;
    policySymbol: string;
    policyFindings: Record<PolicyFindingKey, string>;
    cmdHashMode: string;
    cmdHashModes: Record<HashMode, string>;
    cmdAttackMode: string;
    cmdAttackModes: Record<AttackMode, string>;
    cmdWorkload: string;
    cmdOptimized: string;
    cmdShow: string;
    cmdBuilt: string;
    cmdRun: string;
    cmdOutputTitle: string;
    cmdRows: Record<'session' | 'status' | 'hashMode' | 'attack' | 'recovered' | 'speed', string>;
    cmdStatus: Record<'exhausted' | 'show', string>;
    cmdSpeed: Record<'fast' | 'slow', string>;
    cmdRecovered: (recovered: string, total: string) => string;
    cmdHint: string;
    inspectorTitle: string;
    inspectorOutcome: string;
    inspectorOutcomes: Record<'all' | 'failed' | 'success', string>;
    inspectorSource: string;
    inspectorAllSources: string;
    inspectorCols: Record<'time' | 'source' | 'user' | 'outcome', string>;
    inspectorSummary: (attempts: string, users: string, sources: string) => string;
    inspectorEmpty: string;
    inspectorHint: string;
    shellTitle: string;
    consoleTitle: string;
    consolePath: string;
    simTag: string;
    inertLink: string;
    inertVisible: string;
    inertReal: string;
    inertDisabled: string;
  };
}

export const simulateUi: Record<Language, SimulateUi> = {
  it: {
    title: 'Simulazioni pratiche',
    intro:
      'Scegli un caso realistico, prova i controlli e allenati a leggere i risultati: per ciascuno vedrai cosa si osserva, cosa significa, cosa non puoi concludere e l’azione consigliata.',
    missing: 'Simulazione non trovata. Scegline una qui sotto.',
    backToIndex: 'Torna all’indice',
    openStudy: 'Apri il modulo di studio collegato',
    filterDifficulty: 'Difficoltà',
    filterType: 'Tipo di caso',
    all: 'Tutte',
    count: (n) => (n === 1 ? '1 simulazione' : n + ' simulazioni'),
    noMatch: 'Nessuna simulazione corrisponde ai filtri scelti.',
    difficulty: { base: 'Base', intermediate: 'Intermedia', advanced: 'Avanzata' },
    type: {
      cracking: 'Cracking offline',
      online: 'Attacco online',
      exposure: 'Esposizione',
      policy: 'Policy',
      artifact: 'Artefatti'
    },
    simulatedBanner:
      'Tutto in questa pagina è simulato: nessun attacco reale, nessuna richiesta di rete, nessun comando eseguito e nessun link aperto. I dati sono sintetici.',
    contextTitle: 'Il caso',
    dataTitle: 'Cosa è simulato',
    probeTitle: 'Prova i controlli',
    casesTitle: 'Valuta le affermazioni',
    verdictPrompt: 'Come giudichi questa affermazione?',
    verdict: { sound: 'Fondata', risky: 'Rischiosa', ambiguous: 'Da verificare altrove' },
    verdictHint: {
      sound: 'Conclusione corretta e supportata.',
      risky: 'Conclusione sbagliata o pericolosa.',
      ambiguous: 'Serve una verifica fuori da questo strumento.'
    },
    observe: 'Cosa si osserva',
    meaning: 'Cosa significa',
    cannot: 'Cosa non puoi concludere',
    action: 'Azione consigliata',
    pickCorrect: 'Esatto.',
    pickWrong: (right) => 'Non proprio: la risposta attesa è «' + right + '». Leggi la spiegazione qui sotto.',
    info: 'Perché?',
    closeNote: 'Chiudi la nota',
    provenance:
      'Le cifre seguono la stessa convenzione del resto dell’app: misurato, derivato o ipotesi. Gli ordini di grandezza non sono previsioni.',
    probe: {
      offlineStrategy: 'Spazio illustrativo',
      offlineSpaces: { dictionary: 'Dizionario di 8 voci', mask: 'Maschera 4 × 4', exhaustive: 'Esaustivo 4³' },
      offlineSalts: 'Salt distinti per record',
      offlineSlow: 'KDF con costo 10',
      offlinePossibilities: 'Possibilità per record',
      offlineChecks: 'Verifiche complessive',
      offlineUnits: 'Unità di lavoro',
      logLog: 'Registro',
      logLogs: { dictionary: 'Dizionario', stuffing: 'Credential stuffing', spraying: 'Password spraying' },
      logControl: 'Controllo applicato',
      logControls: {
        observe: 'Sola osservazione',
        lockout: 'Blocco dopo 5 errori',
        rate: 'Limite globale di 3 eventi',
        delay: 'Attesa progressiva per account',
        correlate: 'Avviso da 4 account distinti',
        mfa: 'Secondo fattore richiesto'
      },
      logRows: {
        total: 'Eventi nella finestra',
        known: 'Password già note',
        firstFactor: 'Primi fattori superati',
        access: 'Accessi completati',
        blocked: 'Eventi bloccati',
        detected: 'Segnale trasversale',
        wait: 'Unità di attesa aggiunte'
      },
      yes: 'sì',
      no: 'no',
      estimateScenario: 'Scenario di attaccante',
      exposureSample: 'Esempio inventato',
      exposureSampleNames: {
        'summer-2021': 'summer-2021',
        company2024: 'company2024',
        'fiore-lago-remo-dado': 'fiore-lago-remo-dado'
      },
      exposureFound: (count) => 'Presente nel corpus · conteggio simulato ' + count,
      exposureAbsent: 'Assente nel corpus consultato',
      exposureResult: 'Risultato simulato',
      policyLength: 'Lunghezza minima',
      policyBlocklist: 'Blocca password comuni o compromesse',
      policySymbol: 'Simbolo obbligatorio',
      policyFindings: {
        'length-ok': 'La soglia raggiunge i 15 caratteri indicati da NIST per un fattore unico.',
        'length-low': 'Alza il minimo a 15 caratteri per questo scenario.',
        'blocklist-on': 'La blocklist intercetta scelte note.',
        'blocklist-off': 'Aggiungi un controllo contro scelte note.',
        'symbol-warn': 'Un simbolo imposto favorisce sostituzioni prevedibili: non è un vantaggio.',
        'symbol-off': 'Sono ammesse frasi lunghe senza simboli.'
      },
      cmdHashMode: 'Tipo di hash (-m)',
      cmdHashModes: { '0': 'MD5', '100': 'SHA-1', '1400': 'SHA-256', '3200': 'bcrypt' },
      cmdAttackMode: 'Modo di attacco (-a)',
      cmdAttackModes: { '0': 'Dizionario', '3': 'Maschera' },
      cmdWorkload: 'Profilo di carico (-w)',
      cmdOptimized: 'Kernel ottimizzati (-O)',
      cmdShow: 'Solo risultati dal potfile (--show)',
      cmdBuilt: 'Comando assemblato (non eseguito)',
      cmdRun: 'Mostra l’output simulato',
      cmdOutputTitle: 'Output di stato simulato',
      cmdRows: {
        session: 'Sessione',
        status: 'Stato',
        hashMode: 'Tipo di hash',
        attack: 'Attacco',
        recovered: 'Recuperati',
        speed: 'Velocità'
      },
      cmdStatus: { exhausted: 'Esaurito (simulato)', show: 'Solo potfile (simulato)' },
      cmdSpeed: {
        fast: 'Hash veloce: molte prove per unità',
        slow: 'KDF lento: poche prove per unità'
      },
      cmdRecovered: (recovered, total) => `${recovered} su ${total} (illustrativo)`,
      cmdHint:
        'Valori illustrativi su dati sintetici: il comando viene solo assemblato, mai eseguito, e non legge file né rete.',
      inspectorTitle: 'Ispettore del log',
      inspectorOutcome: 'Esito',
      inspectorOutcomes: { all: 'Tutti', failed: 'Falliti', success: 'Riusciti' },
      inspectorSource: 'Sorgente',
      inspectorAllSources: 'Tutte',
      inspectorCols: { time: 'Istante', source: 'Sorgente', user: 'Utente', outcome: 'Esito' },
      inspectorSummary: (attempts, users, sources) =>
        `${attempts} tentativi · ${users} utenti distinti · ${sources} sorgenti`,
      inspectorEmpty: 'Nessuna voce con questi filtri.',
      inspectorHint:
        'Dati sintetici (indirizzi RFC 5737, utenti @example.com). Filtra per una singola sorgente: molti utenti distinti dalla stessa sorgente sono il segnale del password spraying.',
      shellTitle: 'cracklab · shell simulata',
      consoleTitle: 'auth.log · sso.northwind.example',
      consolePath: '/var/log/auth.log',
      simTag: 'Simulazione',
      inertLink: 'Link simulato (non si apre)',
      inertVisible: 'Etichetta visibile',
      inertReal: 'Destinazione reale',
      inertDisabled: 'Inerte a scopo didattico: qui non parte nulla.'
    }
  },
  en: {
    title: 'Practice simulations',
    intro:
      'Pick a realistic case, try the controls and practice reading the results: for each one you will see what you observe, what it means, what you cannot conclude and the recommended action.',
    missing: 'Simulation not found. Choose one below.',
    backToIndex: 'Back to the index',
    openStudy: 'Open the linked study module',
    filterDifficulty: 'Difficulty',
    filterType: 'Case type',
    all: 'All',
    count: (n) => (n === 1 ? '1 simulation' : n + ' simulations'),
    noMatch: 'No simulation matches the selected filters.',
    difficulty: { base: 'Basic', intermediate: 'Intermediate', advanced: 'Advanced' },
    type: {
      cracking: 'Offline cracking',
      online: 'Online attack',
      exposure: 'Exposure',
      policy: 'Policy',
      artifact: 'Artifacts'
    },
    simulatedBanner:
      'Everything on this page is simulated: no real attack, no network request, no command executed and no link opened. The data is synthetic.',
    contextTitle: 'The case',
    dataTitle: 'What is simulated',
    probeTitle: 'Try the controls',
    casesTitle: 'Judge the claims',
    verdictPrompt: 'How do you judge this claim?',
    verdict: { sound: 'Sound', risky: 'Risky', ambiguous: 'Verify elsewhere' },
    verdictHint: {
      sound: 'A correct, supported conclusion.',
      risky: 'A wrong or dangerous conclusion.',
      ambiguous: 'Needs a check outside this tool.'
    },
    observe: 'What you observe',
    meaning: 'What it means',
    cannot: 'What you cannot conclude',
    action: 'Recommended action',
    pickCorrect: 'Correct.',
    pickWrong: (right) => 'Not quite: the expected answer is “' + right + '”. Read the explanation below.',
    info: 'Why?',
    closeNote: 'Close the note',
    provenance:
      'Figures follow the same convention as the rest of the app: measured, derived or assumption. Orders of magnitude are not predictions.',
    probe: {
      offlineStrategy: 'Illustrative space',
      offlineSpaces: { dictionary: 'Dictionary of 8 entries', mask: 'Mask 4 × 4', exhaustive: 'Exhaustive 4³' },
      offlineSalts: 'Distinct salts per record',
      offlineSlow: 'KDF with cost 10',
      offlinePossibilities: 'Possibilities per record',
      offlineChecks: 'Total verifications',
      offlineUnits: 'Work units',
      logLog: 'Log',
      logLogs: { dictionary: 'Dictionary', stuffing: 'Credential stuffing', spraying: 'Password spraying' },
      logControl: 'Applied control',
      logControls: {
        observe: 'Observe only',
        lockout: 'Lock after 5 failures',
        rate: 'Global cap of 3 events',
        delay: 'Progressive per-account delay',
        correlate: 'Alert at 4 distinct accounts',
        mfa: 'Second factor required'
      },
      logRows: {
        total: 'Events in window',
        known: 'Passwords already known',
        firstFactor: 'First factors passed',
        access: 'Sessions granted',
        blocked: 'Events blocked',
        detected: 'Cross-account signal',
        wait: 'Added waiting units'
      },
      yes: 'yes',
      no: 'no',
      estimateScenario: 'Attacker scenario',
      exposureSample: 'Invented example',
      exposureSampleNames: {
        'summer-2021': 'summer-2021',
        company2024: 'company2024',
        'fiore-lago-remo-dado': 'fiore-lago-remo-dado'
      },
      exposureFound: (count) => 'Found in the corpus · simulated count ' + count,
      exposureAbsent: 'Absent from the corpus checked',
      exposureResult: 'Simulated result',
      policyLength: 'Minimum length',
      policyBlocklist: 'Block common or compromised passwords',
      policySymbol: 'Require a symbol',
      policyFindings: {
        'length-ok': 'The threshold meets the NIST 15-character single-factor minimum.',
        'length-low': 'Raise the minimum to 15 characters for this scenario.',
        'blocklist-on': 'A blocklist catches known choices.',
        'blocklist-off': 'Add a check against known choices.',
        'symbol-warn': 'A required symbol encourages predictable substitutions: it is not a win.',
        'symbol-off': 'Long phrases without symbols are allowed.'
      },
      cmdHashMode: 'Hash type (-m)',
      cmdHashModes: { '0': 'MD5', '100': 'SHA-1', '1400': 'SHA-256', '3200': 'bcrypt' },
      cmdAttackMode: 'Attack mode (-a)',
      cmdAttackModes: { '0': 'Dictionary', '3': 'Mask' },
      cmdWorkload: 'Workload profile (-w)',
      cmdOptimized: 'Optimized kernels (-O)',
      cmdShow: 'Potfile results only (--show)',
      cmdBuilt: 'Assembled command (not executed)',
      cmdRun: 'Show the simulated output',
      cmdOutputTitle: 'Simulated status output',
      cmdRows: {
        session: 'Session',
        status: 'Status',
        hashMode: 'Hash type',
        attack: 'Attack',
        recovered: 'Recovered',
        speed: 'Speed'
      },
      cmdStatus: { exhausted: 'Exhausted (simulated)', show: 'Potfile only (simulated)' },
      cmdSpeed: {
        fast: 'Fast hash: many guesses per unit',
        slow: 'Slow KDF: few guesses per unit'
      },
      cmdRecovered: (recovered, total) => `${recovered} of ${total} (illustrative)`,
      cmdHint:
        'Illustrative values on synthetic data: the command is only assembled, never executed, and reads no file or network.',
      inspectorTitle: 'Log inspector',
      inspectorOutcome: 'Outcome',
      inspectorOutcomes: { all: 'All', failed: 'Failed', success: 'Succeeded' },
      inspectorSource: 'Source',
      inspectorAllSources: 'All',
      inspectorCols: { time: 'Time', source: 'Source', user: 'User', outcome: 'Outcome' },
      inspectorSummary: (attempts, users, sources) =>
        `${attempts} attempts · ${users} distinct users · ${sources} sources`,
      inspectorEmpty: 'No entries for these filters.',
      inspectorHint:
        'Synthetic data (RFC 5737 addresses, @example.com users). Filter by a single source: many distinct users from the same source is the password-spraying signal.',
      shellTitle: 'cracklab · simulated shell',
      consoleTitle: 'auth.log · sso.northwind.example',
      consolePath: '/var/log/auth.log',
      simTag: 'Simulation',
      inertLink: 'Simulated link (does not open)',
      inertVisible: 'Visible label',
      inertReal: 'Real destination',
      inertDisabled: 'Inert for teaching: nothing runs here.'
    }
  }
};
