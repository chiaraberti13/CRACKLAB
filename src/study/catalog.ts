import type { Language } from '../store';
import type { ScenarioId } from '../sim/catalog';
import type { GlossaryId } from './glossary';

/**
 * Typed bilingual catalog for the Study path ("Studia" / "Study").
 *
 * The study guide is the theory side of the app, linked both ways to the practice
 * simulations: each module maps to one Simulate scenario (`moduleScenario`), and
 * Simulate links back through `studyModuleFor` in `sim/catalog`. Every module is
 * dual-track — a Basic level for newcomers and an Advanced level for practitioners
 * — plus a shared operational checklist and a set of glossary terms.
 *
 * Declaring both languages as the same types makes TypeScript reject a key present
 * in one language and missing in the other. The unit tests add what types cannot
 * express: a module for every scenario, consistent two-way links, non-empty
 * required fields with matching counts across languages, resolvable glossary ids,
 * and that any example only uses reserved documentation ranges.
 *
 * All type imports above are erased by `--experimental-strip-types`, so this module
 * carries no runtime dependency on `sim/catalog` or `glossary` (it only names their
 * types), which keeps the static-pages pre-render and its fixtures lightweight.
 */

export const studyModuleIds = [
  'storage-and-salt',
  'online-attacks',
  'time-and-cost',
  'breach-exposure',
  'password-policy',
  'incident-artifacts',
  'iam-detection'
] as const;
export type StudyModuleId = (typeof studyModuleIds)[number];

export type Track = 'base' | 'advanced';
export const tracks: readonly Track[] = ['base', 'advanced'] as const;

/** Each study module links to exactly one practice simulation (and back). */
export const moduleScenario: Record<StudyModuleId, ScenarioId> = {
  'storage-and-salt': 'stolen-forum-db',
  'online-attacks': 'sso-failed-logins',
  'time-and-cost': 'time-and-cost',
  'breach-exposure': 'pwned-example',
  'password-policy': 'app-password-policy',
  'incident-artifacts': 'incident-artifacts',
  'iam-detection': 'identity-triage'
};

/** A real, verified external reference. Never invented. */
export interface Reference {
  label: string;
  url: string;
}

export interface BaseTrack {
  /** Learning objectives. */
  objectives: string[];
  /** How it works and why it matters, in plain language. */
  intuition: string;
  /** A guided walk through the tool's main parameters. */
  guidedParams: { label: string; body: string }[];
  /** Beginners' common mistakes. */
  commonMistakes: string[];
}

export interface AdvancedTrack {
  /** Internal mechanism and logical architecture. */
  internals: string;
  /** Applicable standards — only real, verified ones; may be empty. */
  standards: Reference[];
  /** Edge cases. */
  edgeCases: string[];
  /** How signals correlate with the rest of the app. */
  correlation: string;
  /** Structural limits and over-interpretation risks. */
  limits: string;
}

export interface Checklist {
  before: string[];
  during: string[];
  after: string[];
  /** What NOT to do / what you cannot deduce. */
  doNot: string[];
}

export interface StudyModule {
  title: string;
  summary: string;
  base: BaseTrack;
  advanced: AdvancedTrack;
  checklist: Checklist;
  /** Glossary terms relevant to this module (ids resolve in `glossary`). */
  glossary: GlossaryId[];
}

const NIST_800_63B: Reference = {
  label: 'NIST SP 800-63B',
  url: 'https://pages.nist.gov/800-63-4/sp800-63b.html'
};
const ZXCVBN: Reference = {
  label: 'zxcvbn-ts',
  url: 'https://zxcvbn-ts.github.io/zxcvbn/'
};

const it: Record<StudyModuleId, StudyModule> = {
  'storage-and-salt': {
    title: 'Conservazione e salt',
    summary: 'Come la conservazione lato server e il salt cambiano il lavoro dell’attaccante.',
    base: {
      objectives: [
        'Capire perché l’algoritmo di conservazione conta quanto la password',
        'Distinguere il ruolo del salt da quello della lentezza del KDF',
        'Leggere il «lavoro» come confronto relativo, non come tempo reale'
      ],
      intuition:
        'Quando un database viene sottratto, l’attaccante prova molte password e confronta il risultato con il verificatore conservato. Un KDF lento moltiplica il costo di ogni tentativo; un salt unico per record impedisce di riusare lo stesso lavoro su più account. Nessuno dei due rende forte una password debole: cambiano il costo dell’attacco, non la prevedibilità della password.',
      guidedParams: [
        {
          label: 'Spazio illustrativo',
          body: 'Dizionario, maschera o esaustivo: definisce quante possibilità ci sono per record. Più grande è lo spazio, più verifiche servono.'
        },
        {
          label: 'Salt distinti per record',
          body: 'Attivandolo, il lavoro non si condivide tra record: ogni account va attaccato per conto suo e il totale raddoppia per due record.'
        },
        {
          label: 'KDF con costo',
          body: 'Rappresenta la lentezza per verifica: alza le unità di lavoro di un fattore costante, senza cambiare il numero di possibilità.'
        }
      ],
      commonMistakes: [
        'Credere che il salt renda forte una password debole',
        'Scambiare le «unità di lavoro» per secondi o per un tempo reale',
        'Concludere che uno spazio piccolo didattico descriva le password vere'
      ]
    },
    advanced: {
      internals:
        'Il verificatore conservato è tipicamente KDF(salt ‖ password), con il salt in chiaro accanto. Verificare un tentativo ricalcola il KDF: con lo spazio condiviso il costo totale cresce con le possibilità, mentre con salt distinti ogni record paga il proprio spazio. Il fattore di costo del KDF moltiplica ogni verifica ma non cambia il numero di tentativi.',
      standards: [],
      edgeCases: [
        'Salt riusato o assente: tabelle precalcolate e riuso tra account tornano possibili',
        'Pepper (segreto lato server) separato dal database: fuori dal modello didattico',
        'Password identiche con salt distinti producono verificatori diversi'
      ],
      correlation:
        'Il lavoro offline va letto insieme alla prevedibilità (percorso Prova) e alle difese online (modulo Attacchi online): sono leve indipendenti che si combinano.',
      limits:
        'Lo spazio è ridotto a numeri didattici e le unità sono relative: non indicano secondi, hardware né quando cadrebbero le password reali.'
    },
    checklist: {
      before: [
        'Verifica che ogni record abbia un salt casuale e unico',
        'Scegli un KDF con memoria (Argon2id) o con costo adeguato (bcrypt)'
      ],
      during: [
        'Conserva il salt accanto al verificatore, mai la password in chiaro',
        'Non derivare conclusioni temporali dalle unità relative'
      ],
      after: ['Documenta algoritmo e parametri adottati', 'Pianifica l’aumento del costo del KDF nel tempo'],
      doNot: [
        'Non dedurre la robustezza della password dal solo schema di conservazione',
        'Non leggere le unità di lavoro come un tempo d’attacco reale'
      ]
    },
    glossary: ['salt', 'kdf', 'hash', 'order-of-magnitude']
  },
  'online-attacks': {
    title: 'Attacchi online e difese',
    summary: 'Riconoscere spraying e stuffing nei log e scegliere le difese giuste.',
    base: {
      objectives: [
        'Distinguere credential stuffing e password spraying',
        'Capire perché il blocco per account non basta',
        'Leggere un registro senza saltare alle conclusioni sull’intento'
      ],
      intuition:
        'Un attacco online prova password contro un servizio vivo. Lo stuffing riusa credenziali trapelate; lo spraying prova poche password comuni su moltissimi account, un tentativo per account. Il blocco del singolo account non vede lo spraying: servono un limite globale e la correlazione tra account distinti. Il secondo fattore (MFA) resta la difesa più forte.',
      guidedParams: [
        {
          label: 'Registro',
          body: 'Scegli il tipo di traffico sintetico: dizionario su un account, credential stuffing o password spraying.'
        },
        {
          label: 'Controllo applicato',
          body: 'Confronta sola osservazione, blocco per account, limite globale, attesa progressiva, correlazione trasversale e secondo fattore.'
        }
      ],
      commonMistakes: [
        'Pensare che il blocco dopo N errori fermi lo spraying',
        'Confondere la forma del traffico con l’intento dell’attaccante',
        'Trascurare la correlazione tra account diversi'
      ]
    },
    advanced: {
      internals:
        'La difesa giusta dipende dalla forma del traffico. Il contatore per account scatta su molti errori sullo stesso account (dizionario), ma lo spraying fa un solo errore per account e non lo supera mai. Un limite globale e una regola di correlazione («N account distinti in errore nella finestra») fanno emergere il segnale trasversale che i contatori locali perdono.',
      standards: [],
      edgeCases: [
        'IP condivisi (NAT, proxy aziendali) che gonfiano i conteggi senza un attacco',
        'Un disservizio o un client mal configurato che imita la forma di un attacco',
        'Lo stuffing che riesce al primo tentativo quando la password è riusata: nessuna raffica da bloccare',
        'Gli eventi Windows 4625 con stato 0xC0000064 indicano nomi inesistenti, non account reali; 0xC000006A è una password errata su un account esistente',
        'Un fattore resistente al phishing (passkey/WebAuthn) non è soggetto a spraying né stuffing: non c’è una password da provare, quindi la raffica non si forma'
      ],
      correlation:
        'I log vanno correlati con orari, user-agent e stato dei servizi; l’esito si lega alla policy (modulo Policy) e all’unicità delle password (modulo Esposizione). Dopo un sospetto, la revoca delle sessioni attive limita l’uso di credenziali già sottratte.',
      limits:
        'Il registro mostra la distribuzione degli errori, non la causa né l’identità: da soli numeri non si conclude un attacco in corso.'
    },
    checklist: {
      before: [
        'Definisci finestre, soglie e cosa conta come «account distinto»',
        'Prevedi un limite globale, non solo per account'
      ],
      during: [
        'Correla gli errori tra account e servizi prima di classificare',
        'Verifica orari, user-agent e stato dei servizi'
      ],
      after: [
        'Richiedi o rafforza l’MFA dove possibile, preferendo fattori resistenti al phishing (passkey/WebAuthn)',
        'Riduci la durata delle sessioni e revoca quelle attive dopo un cambio password o un sospetto',
        'Registra falsi positivi per tarare le soglie'
      ],
      doNot: [
        'Non concludere l’identità dell’attaccante dal solo segnale trasversale',
        'Non considerarti protetto dallo spraying con il solo blocco per account'
      ]
    },
    glossary: [
      'password-spraying',
      'credential-stuffing',
      'lockout',
      'rate-limiting',
      'mfa',
      'event-4625',
      'event-4624',
      'logon-type',
      'false-positive',
      'passkey',
      'webauthn',
      'phishing-resistant',
      'session-revocation'
    ]
  },
  'time-and-cost': {
    title: 'Tempo e costo di un attacco',
    summary: 'Leggere gli ordini di grandezza del modello senza scambiarli per previsioni.',
    base: {
      objectives: [
        'Capire la formula tentativi × velocità → tempo, e il costo',
        'Vedere perché un KDF lento sposta il tempo di molti ordini di grandezza',
        'Non leggere tempo e costo come una previsione'
      ],
      intuition:
        'Il modello divide i tentativi stimati per una velocità (hashrate) dichiarata e ottiene un tempo; dal tempo e da un prezzo orario ricava un costo illustrativo. A parità di tentativi, cambiare algoritmo cambia la velocità: Argon2id è lentissimo rispetto a MD5, quindi sposta il tempo di molti ordini di grandezza. I tentativi, però, restano gli stessi: l’algoritmo non rende forte una password prevedibile.',
      guidedParams: [
        {
          label: 'Scenario di attaccante',
          body: 'Prudente, centrale o aggressivo: cambiano la velocità e il prezzo ipotizzati, non il numero di tentativi.'
        },
        {
          label: 'Algoritmo',
          body: 'MD5, SHA-256, bcrypt e Argon2id: confronta l’ordine di grandezza del tempo e il costo illustrativo per ciascuno.'
        }
      ],
      commonMistakes: [
        'Leggere il costo in dollari come una spesa reale',
        'Interpretare lo scenario «aggressivo» come una data di caduta',
        'Scambiare i tentativi stimati per l’entropia o per lo spazio completo'
      ]
    },
    advanced: {
      internals:
        'tempo = tentativi_stimati / hashrate; costo = (tempo in ore) × prezzo_orario. I tentativi vengono da zxcvbn (non 2^entropia, non lo spazio completo). L’hashrate dipende da algoritmo, parametri e hardware ed è una velocità dichiarata; tre scenari fissano hardware e prezzo. Ogni cifra porta una provenienza: misurato, derivato o ipotesi.',
      standards: [ZXCVBN],
      edgeCases: [
        'Hardware molto diverso da quello ipotizzato sposta la velocità, non i tentativi',
        'Una password fuori dagli schemi di zxcvbn può avere tentativi sottostimati',
        'Prezzi datati: il costo è illustrativo e invecchia'
      ],
      correlation:
        'Il tempo dipende da due leve indipendenti: la prevedibilità (tentativi, percorso Prova) e la conservazione (velocità, modulo Conservazione). Entrambe servono.',
      limits:
        'È un confronto relativo tra scenari dichiarati, non un intervallo di confidenza: la posizione reale della password tra i tentativi è incerta e non è prevista una data.'
    },
    checklist: {
      before: [
        'Dichiara hardware, algoritmo, parametri e prezzo prima di stimare',
        'Verifica la provenienza di ogni cifra'
      ],
      during: [
        'Confronta gli ordini di grandezza, non le cifre esatte',
        'Tieni fissi i tentativi quando confronti gli algoritmi'
      ],
      after: [
        'Combina KDF lento lato server e password generate da un gestore',
        'Aggiorna i benchmark e i prezzi quando invecchiano'
      ],
      doNot: [
        'Non comunicare una data di caduta della password',
        'Non trattare il costo illustrativo come un preventivo o un budget d’attacco'
      ]
    },
    glossary: ['guesses', 'hashrate', 'kdf', 'bcrypt', 'argon2id', 'order-of-magnitude', 'provenance']
  },
  'breach-exposure': {
    title: 'Esposizione e password note',
    summary: 'Leggere «presente» e «assente» in un corpus senza conclusioni affrettate.',
    base: {
      objectives: [
        'Capire cosa dice davvero una verifica tipo «Pwned Passwords»',
        'Distinguere «assente» da «sicura»',
        'Sapere perché qualsiasi presenza è un motivo per cambiare password'
      ],
      intuition:
        'Una verifica di esposizione controlla se una password è già comparsa in raccolte note. «Presente» significa che è in circolazione ed è esposta al credential stuffing: va scartata. «Assente» significa solo «non in questa raccolta»: non dice nulla sulla robustezza o sull’unicità. Anche una password debole può essere assente.',
      guidedParams: [
        {
          label: 'Esempio inventato',
          body: 'Scegli un esempio sintetico e osserva il risultato simulato (presente o assente) e il conteggio illustrativo. Qui non parte alcuna richiesta di rete.'
        }
      ],
      commonMistakes: [
        'Leggere «assente» come «password sicura»',
        'Pensare che un conteggio basso significhi «quasi sicura»',
        'Dedurre da quale sito o violazione provenga'
      ]
    },
    advanced: {
      internals:
        'Un servizio reale di questo tipo usa la k-anonymity: il client invia solo un prefisso dell’hash della password e confronta localmente i suffissi restituiti, così il valore completo non lascia il dispositivo. In CrackLab il corpus, gli esempi e i conteggi sono simulati in locale, senza alcuna richiesta di rete.',
      standards: [],
      edgeCases: [
        'Una password nuova e forte è assente: l’assenza non è un segnale di qualità',
        'Una password debole ma non ancora raccolta risulta assente',
        'Conteggi alti o bassi indicano solo quante volte è comparsa, non una soglia di sicurezza'
      ],
      correlation:
        'L’esposizione va combinata con la robustezza (percorso Prova), l’unicità per sito e l’MFA: sono controlli diversi che misurano cose diverse.',
      limits:
        'Il risultato parla solo della raccolta consultata: non misura robustezza, unicità né l’origine della password.'
    },
    checklist: {
      before: [
        'Usa solo esempi inventati, mai una password reale',
        'Preferisci un metodo a k-anonymity che non invii la password'
      ],
      during: [
        'Tratta qualsiasi presenza come esposizione',
        'Non interpretare il conteggio come una soglia di sicurezza'
      ],
      after: ['Cambia le password esposte e attiva l’MFA', 'Valuta la robustezza separatamente nel percorso Prova'],
      doNot: [
        'Non concludere robustezza o unicità da un risultato «assente»',
        'Non dedurre il sito o la violazione di origine'
      ]
    },
    glossary: ['k-anonymity', 'credential-stuffing', 'blocklist', 'mfa']
  },
  'password-policy': {
    title: 'Policy delle password',
    summary: 'Valutare una policy a fattore unico e i suoi limiti reali.',
    base: {
      objectives: [
        'Capire perché lunghezza e blocklist battono le regole di composizione',
        'Vedere i limiti di una policy come unico fattore',
        'Distinguere «regola soddisfatta» da «password forte»'
      ],
      intuition:
        'Quando la password è l’unico fattore, la policy dovrebbe puntare su una lunghezza minima generosa e su una blocklist di scelte note, non su simboli obbligatori. I vincoli di composizione spingono verso sostituzioni prevedibili (a→@, o→0) che gli attaccanti conoscono. Una policy coerente alza il costo degli attacchi più comuni, ma non garantisce che ogni password accettata sia forte.',
      guidedParams: [
        {
          label: 'Lunghezza minima',
          body: 'La soglia consigliata per un fattore unico è alta (15): alzarla aiuta più di qualsiasi regola di composizione.'
        },
        {
          label: 'Blocca password comuni o compromesse',
          body: 'Una blocklist intercetta le scelte note: è la leva più efficace dopo la lunghezza.'
        },
        {
          label: 'Simbolo obbligatorio',
          body: 'Attivandolo compare un avviso, non un vantaggio: la composizione forzata non riduce le password indovinabili.'
        }
      ],
      commonMistakes: [
        'Imporre simboli credendo di aumentare la robustezza',
        'Vietare l’incolla, ostacolando i gestori di password',
        'Credere che una policy a posto escluda le password deboli'
      ]
    },
    advanced: {
      internals:
        'Le linee guida moderne valutano la password per lunghezza e per appartenenza a liste di scelte compromesse, non per classi di caratteri. La blocklist si applica al momento della scelta; la lunghezza minima estende lo spazio; l’MFA sposta la sicurezza fuori dal solo segreto. La policy descrive le regole, non le scelte reali degli utenti.',
      standards: [NIST_800_63B],
      edgeCases: [
        'Una passphrase lunga senza simboli è forte ma verrebbe respinta da regole di composizione',
        'Una blocklist troppo piccola o non aggiornata lascia passare scelte note',
        'Limiti di lunghezza massima troppo bassi che impediscono le passphrase'
      ],
      correlation:
        'La policy si combina con l’esposizione (blocklist di password compromesse) e con gli attacchi online (MFA e rate limiting): nessuna delle tre basta da sola.',
      limits:
        'I riscontri valutano le regole, non le password realmente scelte: dallo stato della policy non si conclude l’assenza di password deboli.'
    },
    checklist: {
      before: [
        'Fissa una lunghezza minima alta e una massima generosa',
        'Prepara una blocklist di scelte comuni e compromesse'
      ],
      during: ['Consenti i gestori di password, incolla incluso', 'Evita le regole di composizione obbligatoria'],
      after: ['Aggiungi l’MFA dove possibile', 'Aggiorna la blocklist e monitora le compromissioni'],
      doNot: [
        'Non imporre rotazioni periodiche senza motivo',
        'Non concludere l’assenza di password deboli dal solo stato della policy'
      ]
    },
    glossary: ['blocklist', 'mfa', 'zxcvbn', 'guesses']
  },
  'incident-artifacts': {
    title: 'Artefatti di un incidente',
    summary: 'Interpretare comandi e link in sicurezza, senza mai eseguirli o aprirli.',
    base: {
      objectives: [
        'Leggere un comando di attacco per capirne i parametri',
        'Riconoscere un dominio sosia da un’etichetta ingannevole',
        'Sapere perché non si esegue nulla fuori da un ambiente autorizzato'
      ],
      intuition:
        'In un report di incidente comandi e link vanno interpretati, non eseguiti. Un comando rivela i parametri dell’attacco ipotizzato (per esempio un algoritmo veloce e una maschera di caratteri), ma non dice se l’attacco è riuscito. Un link può mostrare un’etichetta che non coincide con la destinazione reale: è un classico sosia. Si verifica la destinazione fuori banda, senza aprire il link.',
      guidedParams: [
        {
          label: 'Comando simulato',
          body: 'Mostrato inerte: leggi l’algoritmo (per es. «-m 0» = MD5) e la maschera, senza eseguirlo. Qui non parte nulla.'
        },
        {
          label: 'Link simulato',
          body: 'Confronta etichetta visibile e destinazione reale: se non coincidono è un sosia. Il link non si apre.'
        }
      ],
      commonMistakes: [
        'Eseguire un comando «solo per vedere se funziona»',
        'Fidarsi dell’etichetta visibile di un link',
        'Concludere che l’attacco sia riuscito dalla sola presenza del comando'
      ]
    },
    advanced: {
      internals:
        'I parametri di un comando di cracking descrivono un piano, non un esito: l’algoritmo indica la velocità, la maschera indica la forma delle password cercate. Per i link, la destinazione reale è nell’host, non nell’etichetta: un sosia sfrutta la distanza tra ciò che si legge e dove si va davvero. Gli esempi usano solo intervalli riservati alla documentazione.',
      standards: [],
      edgeCases: [
        'Un comando corretto su dati sintetici è legittimo; lo stesso su dati reali fuori scope non lo è',
        'Un host plausibile ma diverso di un solo carattere (typosquatting)',
        'Parametri offuscati o codificati che nascondono l’intento'
      ],
      correlation:
        'Gli artefatti vanno correlati con i log (modulo Attacchi online) e documentati; i parametri dell’algoritmo rimandano al modello di tempo e costo.',
      limits:
        'Dall’artefatto non si conclude l’esito dell’attacco né quali password siano cadute: descrive un tentativo, non un risultato.'
    },
    checklist: {
      before: [
        'Lavora solo in ambienti isolati e autorizzati, con dati sintetici e uno scope scritto',
        'Non aprire link né eseguire comandi presi da un report'
      ],
      during: ['Leggi i parametri del comando e documentali', 'Verifica la destinazione reale di un link fuori banda'],
      after: ['Correla gli artefatti con i log e conserva le evidenze', 'Segnala i domini sosia ai canali competenti'],
      doNot: [
        'Non eseguire il comando su dati reali o fuori da un ambiente autorizzato',
        'Non dedurre l’esito dell’attacco dalla sola presenza degli artefatti'
      ]
    },
    glossary: ['lookalike', 'documentation-range', 'kdf']
  },
  'iam-detection': {
    title: 'Identità, privilegi e rilevamento',
    summary: 'Distinguere autenticazione e autorizzazione e leggere gli eventi di accesso senza concludere troppo.',
    base: {
      objectives: [
        'Distinguere autenticazione (chi sei) da autorizzazione (cosa puoi fare)',
        'Leggere eventi 4625/4624, tipo di accesso e ruolo di un account',
        'Scegliere un passo proporzionato: chiudere, verificare e escalare, oppure dichiarare solo con prove'
      ],
      intuition:
        'Un accesso riuscito dice che le credenziali erano accettate, non che a usarle fosse la persona giusta. Il ruolo dell’account decide quanto un abuso potrebbe pesare: per questo si consulta la matrice dei ruoli invece di dedurlo dal nome. Un sistema di raccolta eventi (SIEM) mostra evidenze e le correla, ma eventi vicini nel tempo non sono automaticamente collegati. Prima di dichiarare una compromissione si verificano utente, secondo fattore e appartenenza ai gruppi.',
      guidedParams: [
        {
          label: 'Filtri su account, sorgente, host, tipo di accesso',
          body: 'Restringono il registro per isolare una sequenza. Servono a separare gli eventi correlati da quelli solo vicini nel tempo.'
        },
        {
          label: 'Matrice dei ruoli',
          body: 'Elenca ruolo e privilegi elevati degli account. Il ruolo si legge qui, non nel nome utente.'
        },
        {
          label: 'Decisione',
          body: 'Chiudere, verificare ed escalare, o dichiarare compromissione. La regola raccomanda il passo proporzionato alle evidenze, non una verità sull’intento.'
        }
      ],
      commonMistakes: [
        'Concludere una compromissione da un solo accesso riuscito dopo errori',
        'Dedurre i privilegi dal nome dell’account',
        'Correlare eventi solo perché sono vicini nel tempo',
        'Chiudere il caso senza controllare il ruolo né sentire l’utente'
      ]
    },
    advanced: {
      internals:
        'La regola usata nella simulazione cerca almeno cinque errori su un account dalla stessa sorgente, non interattivi, in cinque minuti, seguiti da un accesso riuscito da quella sorgente. Con ruolo elevato la confidenza sale a «media», mai oltre: la raccomandazione è verificare ed escalare. Una sequenza breve, interattiva e dalla stessa postazione ha la forma di un errore di digitazione e può essere chiusa. Gli eventi di altri account, indirizzi o host nella stessa finestra restano non correlati.',
      standards: [],
      edgeCases: [
        'Account di servizio con credenziali scadute: molti errori ripetuti senza alcun attore ostile',
        'Più utenti dietro lo stesso indirizzo condiviso: la sorgente non identifica una persona',
        'Dati incompleti (timestamp o tipo di accesso mancanti): la confidenza resta bassa',
        'Riproduzione dello stesso registro: lo stesso input deve dare la stessa valutazione'
      ],
      correlation:
        'Si collega al modulo Attacchi online (spraying, stuffing, MFA), al laboratorio di correlazione SIEM e al laboratorio RBAC per ruoli e privilegio minimo.',
      limits:
        'Il registro non mostra lo stato dell’MFA, la reputazione della sorgente, la conferma dell’utente né l’appartenenza reale ai gruppi: senza questi elementi non si dichiara una compromissione, si verifica.'
    },
    checklist: {
      before: [
        'Definisci la baseline: orari, host e sorgenti normali dell’account',
        'Tieni a portata la matrice dei ruoli e un canale per contattare l’utente'
      ],
      during: [
        'Filtra per account, sorgente, host e tipo di accesso e annota cosa è correlato e cosa no',
        'Controlla ruolo e privilegi dell’account e cerca ipotesi alternative'
      ],
      after: [
        'Escala con evidenze, ipotesi e lacune; non con una conclusione',
        'Registra falsi positivi per affinare soglie e regole'
      ],
      doNot: [
        'Non dichiarare compromissione da soli numeri di eventi',
        'Non dedurre privilegi dal nome dell’account',
        'Non trattare l’assenza di prova come prova di assenza'
      ]
    },
    glossary: [
      'iam',
      'authorization',
      'siem',
      'correlation',
      'baseline',
      'least-privilege',
      'separation-of-duties',
      'escalation',
      'event-4625',
      'event-4624',
      'logon-type',
      'false-positive'
    ]
  }
};

const en: Record<StudyModuleId, StudyModule> = {
  'storage-and-salt': {
    title: 'Storage and salt',
    summary: 'How server-side storage and salting change the attacker’s work.',
    base: {
      objectives: [
        'Understand why the storage algorithm matters as much as the password',
        'Tell the role of the salt from the slowness of the KDF',
        'Read “work” as a relative comparison, not a real time'
      ],
      intuition:
        'When a database is stolen, the attacker tries many passwords and compares the result with the stored verifier. A slow KDF multiplies the cost of each attempt; a unique per-record salt prevents reusing the same work across accounts. Neither makes a weak password strong: they change the attack’s cost, not the password’s guessability.',
      guidedParams: [
        {
          label: 'Illustrative space',
          body: 'Dictionary, mask or exhaustive: it sets how many possibilities there are per record. The larger the space, the more verifications are needed.'
        },
        {
          label: 'Distinct salts per record',
          body: 'With it on, work cannot be shared across records: each account must be attacked on its own, and the total doubles for two records.'
        },
        {
          label: 'KDF with a cost',
          body: 'It stands for the slowness per verification: it raises the work units by a constant factor, without changing the number of possibilities.'
        }
      ],
      commonMistakes: [
        'Believing a salt makes a weak password strong',
        'Mistaking the “work units” for seconds or a real time',
        'Concluding that a small teaching space describes the real passwords'
      ]
    },
    advanced: {
      internals:
        'The stored verifier is typically KDF(salt ‖ password), with the salt kept in the clear beside it. Verifying one attempt recomputes the KDF: with a shared space the total cost grows with the possibilities, while with distinct salts each record pays its own space. The KDF cost factor multiplies every verification but does not change the number of attempts.',
      standards: [],
      edgeCases: [
        'A reused or missing salt: precomputed tables and cross-account reuse become possible again',
        'A pepper (a server-side secret) kept apart from the database: outside the teaching model',
        'Identical passwords with distinct salts produce different verifiers'
      ],
      correlation:
        'Offline work should be read together with predictability (the Try path) and online defenses (the Online attacks module): they are independent levers that combine.',
      limits:
        'The space is reduced to teaching numbers and the units are relative: they do not indicate seconds, hardware, or when real passwords would fall.'
    },
    checklist: {
      before: [
        'Check that every record has a random, unique salt',
        'Choose a memory-hard KDF (Argon2id) or an adequate cost (bcrypt)'
      ],
      during: [
        'Store the salt beside the verifier, never the clear password',
        'Do not derive time conclusions from the relative units'
      ],
      after: ['Document the algorithm and parameters used', 'Plan to raise the KDF cost over time'],
      doNot: [
        'Do not infer the password’s strength from the storage scheme alone',
        'Do not read the work units as a real attack time'
      ]
    },
    glossary: ['salt', 'kdf', 'hash', 'order-of-magnitude']
  },
  'online-attacks': {
    title: 'Online attacks and defenses',
    summary: 'Spot spraying and stuffing in the logs and pick the right defenses.',
    base: {
      objectives: [
        'Tell credential stuffing from password spraying',
        'Understand why per-account lockout is not enough',
        'Read a log without jumping to conclusions about intent'
      ],
      intuition:
        'An online attack tries passwords against a live service. Stuffing replays leaked credentials; spraying tries a few common passwords across very many accounts, one attempt per account. Per-account lockout does not see spraying: you need a global cap and correlation across distinct accounts. A second factor (MFA) remains the strongest defense.',
      guidedParams: [
        {
          label: 'Log',
          body: 'Pick the type of synthetic traffic: dictionary against one account, credential stuffing, or password spraying.'
        },
        {
          label: 'Applied control',
          body: 'Compare observe-only, per-account lockout, a global cap, a progressive delay, cross-account correlation, and a second factor.'
        }
      ],
      commonMistakes: [
        'Thinking that locking after N failures stops spraying',
        'Confusing the shape of the traffic with the attacker’s intent',
        'Neglecting correlation across different accounts'
      ]
    },
    advanced: {
      internals:
        'The right defense depends on the traffic’s shape. A per-account counter trips on many failures against the same account (dictionary), but spraying makes a single failure per account and never crosses it. A global cap and a correlation rule (“N distinct accounts failing in the window”) surface the cross-account signal that local counters miss.',
      standards: [],
      edgeCases: [
        'Shared IPs (NAT, corporate proxies) that inflate counts without an attack',
        'An outage or a misconfigured client that mimics an attack’s shape',
        'Stuffing that succeeds on the first try when the password is reused: no burst to block',
        'Windows events 4625 with status 0xC0000064 point to names that do not exist, not to real accounts; 0xC000006A is a wrong password on an existing account',
        'A phishing-resistant factor (passkey/WebAuthn) is not subject to spraying or stuffing: there is no password to try, so no burst forms'
      ],
      correlation:
        'Logs should be correlated with timestamps, user agents and service status; the outcome ties to policy (Policy module) and password uniqueness (Exposure module). After a suspicion, revoking active sessions limits the use of already-stolen credentials.',
      limits:
        'The log shows the distribution of failures, not their cause or identity: numbers alone do not prove an attack in progress.'
    },
    checklist: {
      before: [
        'Define windows, thresholds and what counts as a “distinct account”',
        'Plan a global cap, not only a per-account one'
      ],
      during: [
        'Correlate failures across accounts and services before classifying',
        'Check timestamps, user agents and service status'
      ],
      after: [
        'Require or strengthen MFA where possible, preferring phishing-resistant factors (passkey/WebAuthn)',
        'Shorten session lifetimes and revoke active sessions after a password change or a suspicion',
        'Record false positives to tune the thresholds'
      ],
      doNot: [
        'Do not conclude the attacker’s identity from the cross-account signal alone',
        'Do not consider yourself protected from spraying with per-account lockout alone'
      ]
    },
    glossary: [
      'password-spraying',
      'credential-stuffing',
      'lockout',
      'rate-limiting',
      'mfa',
      'event-4625',
      'event-4624',
      'logon-type',
      'false-positive',
      'passkey',
      'webauthn',
      'phishing-resistant',
      'session-revocation'
    ]
  },
  'time-and-cost': {
    title: 'Attack time and cost',
    summary: 'Read the model’s orders of magnitude without mistaking them for predictions.',
    base: {
      objectives: [
        'Understand the guesses × rate → time formula, and the cost',
        'See why a slow KDF shifts time by many orders of magnitude',
        'Not read time and cost as a prediction'
      ],
      intuition:
        'The model divides the estimated guesses by a declared rate (hash rate) to get a time; from the time and an hourly price it derives an illustrative cost. For the same guesses, changing the algorithm changes the rate: Argon2id is far slower than MD5, so it shifts time by many orders of magnitude. The guesses, though, stay the same: the algorithm does not make a predictable password strong.',
      guidedParams: [
        {
          label: 'Attacker scenario',
          body: 'Prudent, central or aggressive: they change the assumed rate and price, not the number of guesses.'
        },
        {
          label: 'Algorithm',
          body: 'MD5, SHA-256, bcrypt and Argon2id: compare the order of magnitude of time and the illustrative cost for each.'
        }
      ],
      commonMistakes: [
        'Reading the dollar cost as a real spend',
        'Reading the “aggressive” scenario as a fall date',
        'Mistaking estimated guesses for entropy or the whole key space'
      ]
    },
    advanced: {
      internals:
        'time = estimated_guesses / hash_rate; cost = (time in hours) × hourly_price. The guesses come from zxcvbn (not 2^entropy, not the whole space). The hash rate depends on algorithm, parameters and hardware and is a declared speed; three scenarios fix hardware and price. Every figure carries a provenance: measured, derived or assumption.',
      standards: [ZXCVBN],
      edgeCases: [
        'Hardware very different from the assumed one shifts the rate, not the guesses',
        'A password outside zxcvbn’s patterns may have under-estimated guesses',
        'Dated prices: the cost is illustrative and ages'
      ],
      correlation:
        'Time depends on two independent levers: predictability (guesses, the Try path) and storage (rate, the Storage module). You need both.',
      limits:
        'It is a relative comparison across declared scenarios, not a confidence interval: the password’s real rank among the guesses is uncertain and no date is predicted.'
    },
    checklist: {
      before: [
        'Declare hardware, algorithm, parameters and price before estimating',
        'Check the provenance of every figure'
      ],
      during: ['Compare orders of magnitude, not exact figures', 'Keep the guesses fixed when comparing algorithms'],
      after: [
        'Combine a slow server-side KDF with manager-generated passwords',
        'Refresh benchmarks and prices as they age'
      ],
      doNot: [
        'Do not communicate a date when the password will fall',
        'Do not treat the illustrative cost as a quote or an attack budget'
      ]
    },
    glossary: ['guesses', 'hashrate', 'kdf', 'bcrypt', 'argon2id', 'order-of-magnitude', 'provenance']
  },
  'breach-exposure': {
    title: 'Exposure and known passwords',
    summary: 'Read “found” and “absent” in a corpus without jumping to conclusions.',
    base: {
      objectives: [
        'Understand what a “Pwned Passwords”-style check really says',
        'Tell “absent” from “safe”',
        'Know why any appearance is a reason to change the password'
      ],
      intuition:
        'An exposure check tests whether a password has already appeared in known collections. “Found” means it is in circulation and exposed to credential stuffing: discard it. “Absent” only means “not in this collection”: it says nothing about strength or uniqueness. Even a weak password can be absent.',
      guidedParams: [
        {
          label: 'Invented example',
          body: 'Pick a synthetic example and watch the simulated result (found or absent) and the illustrative count. No network request is sent here.'
        }
      ],
      commonMistakes: [
        'Reading “absent” as “safe password”',
        'Thinking a low count means “almost safe”',
        'Inferring which site or breach it came from'
      ]
    },
    advanced: {
      internals:
        'A real service of this kind uses k-anonymity: the client sends only a prefix of the password’s hash and compares the returned suffixes locally, so the full value never leaves the device. In CrackLab the corpus, examples and counts are simulated locally, with no network request.',
      standards: [],
      edgeCases: [
        'A fresh, strong password is absent: absence is not a quality signal',
        'A weak but not-yet-collected password reads as absent',
        'High or low counts only say how often it appeared, not a safety threshold'
      ],
      correlation:
        'Exposure should be combined with strength (the Try path), per-site uniqueness and MFA: they are different controls measuring different things.',
      limits:
        'The result speaks only of the collection checked: it does not measure strength, uniqueness or the password’s origin.'
    },
    checklist: {
      before: [
        'Use only invented examples, never a real password',
        'Prefer a k-anonymity method that does not send the password'
      ],
      during: ['Treat any appearance as exposure', 'Do not read the count as a safety threshold'],
      after: ['Change exposed passwords and turn on MFA', 'Assess strength separately in the Try path'],
      doNot: [
        'Do not conclude strength or uniqueness from an “absent” result',
        'Do not infer the site or breach of origin'
      ]
    },
    glossary: ['k-anonymity', 'credential-stuffing', 'blocklist', 'mfa']
  },
  'password-policy': {
    title: 'Password policy',
    summary: 'Evaluate a single-factor policy and its real limits.',
    base: {
      objectives: [
        'Understand why length and a blocklist beat composition rules',
        'See the limits of a policy as the only factor',
        'Tell “a satisfied rule” from “a strong password”'
      ],
      intuition:
        'When the password is the only factor, the policy should rely on a generous minimum length and a blocklist of known choices, not mandatory symbols. Composition rules push users toward predictable substitutions (a→@, o→0) that attackers know. A coherent policy raises the cost of the most common attacks, but does not guarantee that every accepted password is strong.',
      guidedParams: [
        {
          label: 'Minimum length',
          body: 'The recommended single-factor minimum is high (15): raising it helps more than any composition rule.'
        },
        {
          label: 'Block common or compromised passwords',
          body: 'A blocklist catches known choices: it is the most effective lever after length.'
        },
        {
          label: 'Require a symbol',
          body: 'Turning it on raises a warning, not a win: forced composition does not reduce guessable passwords.'
        }
      ],
      commonMistakes: [
        'Requiring symbols believing it increases strength',
        'Blocking paste, hindering password managers',
        'Believing a sound policy rules out weak passwords'
      ]
    },
    advanced: {
      internals:
        'Modern guidance evaluates a password by length and membership in lists of compromised choices, not by character classes. The blocklist applies at choice time; the minimum length extends the space; MFA moves security beyond the single secret. The policy describes the rules, not the users’ real choices.',
      standards: [NIST_800_63B],
      edgeCases: [
        'A long passphrase without symbols is strong but would be rejected by composition rules',
        'A blocklist that is too small or out of date lets known choices through',
        'Maximum-length caps set too low that prevent passphrases'
      ],
      correlation:
        'Policy combines with exposure (a blocklist of compromised passwords) and with online attacks (MFA and rate limiting): none of the three is enough alone.',
      limits:
        'The findings judge the rules, not the passwords actually chosen: the policy state alone does not conclude the absence of weak passwords.'
    },
    checklist: {
      before: [
        'Set a high minimum length and a generous maximum',
        'Prepare a blocklist of common and compromised choices'
      ],
      during: ['Allow password managers, paste included', 'Avoid mandatory composition rules'],
      after: ['Add MFA where possible', 'Update the blocklist and monitor for compromises'],
      doNot: [
        'Do not impose periodic rotation without cause',
        'Do not conclude the absence of weak passwords from the policy state alone'
      ]
    },
    glossary: ['blocklist', 'mfa', 'zxcvbn', 'guesses']
  },
  'incident-artifacts': {
    title: 'Incident artifacts',
    summary: 'Interpret commands and links safely, without ever running or opening them.',
    base: {
      objectives: [
        'Read an attack command to understand its parameters',
        'Spot a lookalike domain from a deceptive label',
        'Know why nothing is run outside an authorized environment'
      ],
      intuition:
        'In an incident report, commands and links are to be interpreted, not run. A command reveals the assumed attack parameters (for example a fast algorithm and a character mask), but does not say whether the attack succeeded. A link may show a label that does not match its real destination: a classic lookalike. You verify the destination out of band, without opening the link.',
      guidedParams: [
        {
          label: 'Simulated command',
          body: 'Shown inert: read the algorithm (e.g. “-m 0” = MD5) and the mask, without running it. Nothing launches here.'
        },
        {
          label: 'Simulated link',
          body: 'Compare the visible label with the real destination: if they differ it is a lookalike. The link does not open.'
        }
      ],
      commonMistakes: [
        'Running a command “just to see if it works”',
        'Trusting a link’s visible label',
        'Concluding the attack succeeded from the command’s mere presence'
      ]
    },
    advanced: {
      internals:
        'A cracking command’s parameters describe a plan, not an outcome: the algorithm indicates the rate, the mask indicates the shape of the passwords sought. For links, the real destination is in the host, not the label: a lookalike exploits the gap between what you read and where you actually go. The examples only use ranges reserved for documentation.',
      standards: [],
      edgeCases: [
        'A correct command on synthetic data is legitimate; the same on real, out-of-scope data is not',
        'A plausible host that differs by a single character (typosquatting)',
        'Obfuscated or encoded parameters that hide the intent'
      ],
      correlation:
        'Artifacts should be correlated with the logs (Online attacks module) and documented; the algorithm parameters point back to the time-and-cost model.',
      limits:
        'From the artifact you cannot conclude the attack’s outcome or which passwords fell: it describes an attempt, not a result.'
    },
    checklist: {
      before: [
        'Work only in isolated, authorized environments, with synthetic data and a written scope',
        'Do not open links or run commands taken from a report'
      ],
      during: ['Read the command’s parameters and document them', 'Verify a link’s real destination out of band'],
      after: [
        'Correlate the artifacts with the logs and preserve the evidence',
        'Report lookalike domains to the proper channels'
      ],
      doNot: [
        'Do not run the command on real data or outside an authorized environment',
        'Do not infer the attack’s outcome from the artifacts’ mere presence'
      ]
    },
    glossary: ['lookalike', 'documentation-range', 'kdf']
  },
  'iam-detection': {
    title: 'Identity, privileges and detection',
    summary: 'Tell authentication from authorization and read sign-in events without over-concluding.',
    base: {
      objectives: [
        'Tell authentication (who you are) from authorization (what you may do)',
        'Read 4625/4624 events, logon type and an account’s role',
        'Choose a proportionate step: close, verify and escalate, or declare only with proof'
      ],
      intuition:
        'A successful sign-in says the credentials were accepted, not that the right person used them. The account’s role decides how much a misuse could matter: that is why you consult the role matrix instead of inferring it from the name. An event collection system (SIEM) shows evidence and correlates it, but events close in time are not automatically related. Before declaring a compromise you verify the user, the second factor and the group membership.',
      guidedParams: [
        {
          label: 'Filters on account, source, host, logon type',
          body: 'They narrow the log to isolate a sequence. Use them to separate related events from events that are merely close in time.'
        },
        {
          label: 'Role matrix',
          body: 'Lists each account’s role and elevated rights. The role is read here, not from the username.'
        },
        {
          label: 'Decision',
          body: 'Close, verify and escalate, or declare a compromise. The rule recommends the step proportionate to the evidence, not a truth about intent.'
        }
      ],
      commonMistakes: [
        'Concluding a compromise from one successful sign-in after failures',
        'Inferring privileges from the account name',
        'Correlating events only because they are close in time',
        'Closing the case without checking the role or hearing from the user'
      ]
    },
    advanced: {
      internals:
        'The rule used in the simulation looks for at least five failures on one account from the same source, none interactive, within five minutes, followed by a successful sign-in from that source. With an elevated role confidence rises to “medium”, never higher: the recommendation is to verify and escalate. A short, interactive sequence from the same workstation has the shape of a typing mistake and can be closed. Events from other accounts, addresses or hosts in the same window stay unrelated.',
      standards: [],
      edgeCases: [
        'A service account with expired credentials: many repeated failures with no hostile actor',
        'Several users behind one shared address: the source does not identify a person',
        'Incomplete data (missing timestamp or logon type): confidence stays low',
        'Replaying the same log: the same input must give the same assessment'
      ],
      correlation:
        'It links to the Online attacks module (spraying, stuffing, MFA), the SIEM correlation lab and the RBAC lab for roles and least privilege.',
      limits:
        'The log does not show MFA state, source reputation, the user’s confirmation or the real group membership: without them you verify rather than declare a compromise.'
    },
    checklist: {
      before: [
        'Define the baseline: the account’s normal hours, hosts and sources',
        'Keep the role matrix and a way to contact the user at hand'
      ],
      during: [
        'Filter by account, source, host and logon type and note what is related and what is not',
        'Check the account’s role and privileges and look for alternative hypotheses'
      ],
      after: [
        'Escalate with evidence, hypotheses and gaps, not with a conclusion',
        'Record false positives to tune thresholds and rules'
      ],
      doNot: [
        'Do not declare a compromise from event counts alone',
        'Do not infer privileges from the account name',
        'Do not treat absence of proof as proof of absence'
      ]
    },
    glossary: [
      'iam',
      'authorization',
      'siem',
      'correlation',
      'baseline',
      'least-privilege',
      'separation-of-duties',
      'escalation',
      'event-4625',
      'event-4624',
      'logon-type',
      'false-positive'
    ]
  }
};

export const studyModules: Record<Language, Record<StudyModuleId, StudyModule>> = { it, en };

/** UI chrome for the Study path: index, dual-track view, checklist and glossary. */
export interface StudyUi {
  title: string;
  intro: string;
  missing: string;
  backToIndex: string;
  moduleCount: (n: number) => string;
  trackLabel: string;
  track: Record<Track, string>;
  objectivesTitle: string;
  intuitionTitle: string;
  guidedTitle: string;
  mistakesTitle: string;
  internalsTitle: string;
  standardsTitle: string;
  edgeCasesTitle: string;
  correlationTitle: string;
  limitsTitle: string;
  checklistTitle: string;
  before: string;
  during: string;
  after: string;
  doNot: string;
  glossaryTitle: string;
  glossaryHint: string;
  closeNote: string;
  relatedTitle: string;
  openSimulation: string;
  syntheticNote: string;
  pagerLabel: string;
  prevModule: string;
  nextModule: string;
}

export const studyUi: Record<Language, StudyUi> = {
  it: {
    title: 'Manuale',
    intro:
      'Teoria collegata alla pratica: ogni modulo spiega uno strumento del progetto su due livelli — Base e Avanzato — con una checklist operativa, un glossario e un collegamento diretto alla simulazione corrispondente.',
    missing: 'Modulo non trovato. Scegline uno qui sotto.',
    backToIndex: 'Torna all’indice',
    moduleCount: (n) => (n === 1 ? '1 modulo' : n + ' moduli'),
    trackLabel: 'Livello',
    track: { base: 'Base', advanced: 'Avanzato' },
    objectivesTitle: 'Obiettivi',
    intuitionTitle: 'Come funziona e perché conta',
    guidedTitle: 'Parametri guidati',
    mistakesTitle: 'Errori comuni',
    internalsTitle: 'Meccanismi interni',
    standardsTitle: 'Standard e riferimenti',
    edgeCasesTitle: 'Casi limite',
    correlationTitle: 'Correlazione tra segnali',
    limitsTitle: 'Limiti e sovra-interpretazione',
    checklistTitle: 'Checklist operativa',
    before: 'Prima',
    during: 'Durante',
    after: 'Dopo',
    doNot: 'Cosa NON fare / NON dedurre',
    glossaryTitle: 'Glossario',
    glossaryHint: 'Tocca un termine per leggerne la definizione.',
    closeNote: 'Chiudi la nota',
    relatedTitle: 'Metti in pratica',
    openSimulation: 'Apri la simulazione collegata',
    syntheticNote:
      'Gli esempi usano solo dati sintetici e intervalli riservati alla documentazione. Nulla qui esegue comandi, apre link o invia richieste di rete.',
    pagerLabel: 'Moduli precedente e successivo',
    prevModule: 'Modulo precedente',
    nextModule: 'Modulo successivo'
  },
  en: {
    title: 'Manual',
    intro:
      'Theory linked to practice: each module explains one of the app’s tools at two levels — Basic and Advanced — with an operational checklist, a glossary and a direct link to the matching simulation.',
    missing: 'Module not found. Choose one below.',
    backToIndex: 'Back to the index',
    moduleCount: (n) => (n === 1 ? '1 module' : n + ' modules'),
    trackLabel: 'Level',
    track: { base: 'Basic', advanced: 'Advanced' },
    objectivesTitle: 'Objectives',
    intuitionTitle: 'How it works and why it matters',
    guidedTitle: 'Guided parameters',
    mistakesTitle: 'Common mistakes',
    internalsTitle: 'Internal mechanisms',
    standardsTitle: 'Standards and references',
    edgeCasesTitle: 'Edge cases',
    correlationTitle: 'Signal correlation',
    limitsTitle: 'Limits and over-interpretation',
    checklistTitle: 'Operational checklist',
    before: 'Before',
    during: 'During',
    after: 'After',
    doNot: 'What NOT to do / NOT to deduce',
    glossaryTitle: 'Glossary',
    glossaryHint: 'Tap a term to read its definition.',
    closeNote: 'Close the note',
    relatedTitle: 'Put it into practice',
    openSimulation: 'Open the linked simulation',
    syntheticNote:
      'The examples use only synthetic data and ranges reserved for documentation. Nothing here runs commands, opens links or sends network requests.',
    pagerLabel: 'Previous and next modules',
    prevModule: 'Previous module',
    nextModule: 'Next module'
  }
};
