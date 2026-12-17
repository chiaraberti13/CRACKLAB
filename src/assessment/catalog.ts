import type { Language } from '../store';
import { exerciseIds, type ExerciseId } from './ids';
import type { StudyModuleId } from '../study/catalog';

/**
 * Scenario-based assessment ("Verifica" / "Assessment"). Each exercise belongs to a study
 * module (or to the authentication-events lab), has three options and a short explanation
 * for EVERY option, so a wrong choice teaches as much as the right one. Declaring both
 * languages with the same types keeps them in parity; unit tests check counts, the single
 * correct answer, module links and that every example only uses documentation ranges.
 */

export const exerciseGroups = [
  'storage-and-salt',
  'online-attacks',
  'time-and-cost',
  'breach-exposure',
  'password-policy',
  'incident-artifacts',
  'auth-events',
  'iam',
  'iam-detection'
] as const;
export type ExerciseGroup = (typeof exerciseGroups)[number];

export { exerciseIds, type ExerciseId };

/** Which guide module (or lab) each exercise reviews. */
export const exerciseGroup: Record<ExerciseId, ExerciseGroup> = {
  'same-hash': 'storage-and-salt',
  'slow-kdf': 'storage-and-salt',
  'spray-shape': 'online-attacks',
  'lockout-limit': 'online-attacks',
  'time-estimate': 'time-and-cost',
  'k-anonymity': 'breach-exposure',
  'composition-rules': 'password-policy',
  'forced-expiry': 'password-policy',
  'leaked-hashes': 'incident-artifacts',
  'status-bad-password': 'auth-events',
  'success-after-failures': 'auth-events',
  'iam-minimum': 'iam',
  'iam-denied': 'iam',
  'iam-scope': 'iam',
  'triage-role-name': 'iam-detection',
  'triage-adjacent-events': 'iam-detection',
  'triage-escalate': 'iam-detection'
};

/** Guide module a group points to (the lab group points to the online-attacks module). */
export const groupModule: Record<ExerciseGroup, StudyModuleId | null> = {
  'storage-and-salt': 'storage-and-salt',
  'online-attacks': 'online-attacks',
  'time-and-cost': 'time-and-cost',
  'breach-exposure': 'breach-exposure',
  'password-policy': 'password-policy',
  'incident-artifacts': 'incident-artifacts',
  'auth-events': 'online-attacks',
  iam: null,
  'iam-detection': 'iam-detection'
};

export interface Option {
  text: string;
  /** Why this option is right or wrong. */
  why: string;
}

export interface Exercise {
  scenario: string;
  question: string;
  options: [Option, Option, Option];
}

/** Index of the correct option, identical in both languages. */
export const answers: Record<ExerciseId, 0 | 1 | 2> = {
  'same-hash': 1,
  'slow-kdf': 0,
  'spray-shape': 2,
  'lockout-limit': 1,
  'time-estimate': 2,
  'k-anonymity': 0,
  'composition-rules': 1,
  'forced-expiry': 2,
  'leaked-hashes': 0,
  'status-bad-password': 1,
  'success-after-failures': 2,
  'iam-minimum': 1,
  'iam-denied': 0,
  'iam-scope': 2,
  'triage-role-name': 2,
  'triage-adjacent-events': 0,
  'triage-escalate': 1
};

/**
 * Controlled vocabulary of the conceptual errors each distractor is built on (DF-02).
 * The first seven are the misconceptions AGENTS.md requires to be represented; AGENTS.md
 * lists them as examples ("quali"), so the remaining five name the domain-specific errors
 * the identity/authentication scenarios also need. `canonicalMisconceptions` is asserted to
 * be fully covered by `catalog.test.ts`.
 */
export const misconceptions = [
  'hashing-vs-encryption',
  'authn-vs-authz',
  'complex-vs-unpredictable',
  'correlation-vs-causation',
  'mfa-vs-absolute',
  'excessive-privilege',
  'event-misinterpretation',
  'estimate-as-certainty',
  'channel-vs-exposure',
  'least-privilege-vs-function',
  'scope-overgeneralization',
  'dismiss-exposure'
] as const;
export type Misconception = (typeof misconceptions)[number];

/** The seven conceptual errors AGENTS.md requires every exercise set to represent. */
export const canonicalMisconceptions: readonly Misconception[] = [
  'hashing-vs-encryption',
  'authn-vs-authz',
  'complex-vs-unpredictable',
  'correlation-vs-causation',
  'mfa-vs-absolute',
  'excessive-privilege',
  'event-misinterpretation'
];

/**
 * Language-independent map of every DISTRACTOR option (never the correct index) to the
 * conceptual error it embodies, so the mapping cannot drift between IT and EN. Used to
 * surface the error type in feedback and to measure misconception coverage in tests.
 */
export const distractorMisconceptions: Record<ExerciseId, Partial<Record<0 | 1 | 2, Misconception>>> = {
  'same-hash': { 0: 'event-misinterpretation', 2: 'hashing-vs-encryption' },
  'slow-kdf': { 1: 'hashing-vs-encryption', 2: 'hashing-vs-encryption' },
  'spray-shape': { 0: 'event-misinterpretation', 1: 'event-misinterpretation' },
  'lockout-limit': { 0: 'correlation-vs-causation', 2: 'mfa-vs-absolute' },
  'time-estimate': { 0: 'estimate-as-certainty', 1: 'estimate-as-certainty' },
  'k-anonymity': { 1: 'channel-vs-exposure', 2: 'channel-vs-exposure' },
  'composition-rules': { 0: 'complex-vs-unpredictable', 2: 'complex-vs-unpredictable' },
  'forced-expiry': { 0: 'complex-vs-unpredictable', 1: 'complex-vs-unpredictable' },
  'leaked-hashes': { 1: 'scope-overgeneralization', 2: 'dismiss-exposure' },
  'status-bad-password': { 0: 'event-misinterpretation', 2: 'event-misinterpretation' },
  'success-after-failures': { 0: 'correlation-vs-causation', 1: 'event-misinterpretation' },
  'iam-minimum': { 0: 'excessive-privilege', 2: 'least-privilege-vs-function' },
  'iam-denied': { 1: 'authn-vs-authz', 2: 'authn-vs-authz' },
  'iam-scope': { 0: 'scope-overgeneralization', 1: 'scope-overgeneralization' },
  'triage-role-name': { 0: 'event-misinterpretation', 1: 'event-misinterpretation' },
  'triage-adjacent-events': { 1: 'correlation-vs-causation', 2: 'event-misinterpretation' },
  'triage-escalate': { 0: 'correlation-vs-causation', 2: 'event-misinterpretation' }
};

/** Short, learner-facing name of each conceptual error, shown next to a wrong option. */
export const misconceptionLabels: Record<Language, Record<Misconception, string>> = {
  it: {
    'hashing-vs-encryption': 'Hashing confuso con cifratura',
    'authn-vs-authz': 'Autenticazione confusa con autorizzazione',
    'complex-vs-unpredictable': 'Password complessa confusa con imprevedibile',
    'correlation-vs-causation': 'Correlazione scambiata per causa',
    'mfa-vs-absolute': 'MFA considerata protezione assoluta',
    'excessive-privilege': 'Privilegi eccessivi',
    'event-misinterpretation': 'Interpretazione errata dell’evidenza',
    'estimate-as-certainty': 'Stima scambiata per previsione certa',
    'channel-vs-exposure': 'Canale cifrato confuso con dato non esposto',
    'least-privilege-vs-function': 'Privilegio minimo che però non consente la missione',
    'scope-overgeneralization': 'Conclusione oltre l’ambito dell’evidenza',
    'dismiss-exposure': 'Esposizione reale minimizzata'
  },
  en: {
    'hashing-vs-encryption': 'Hashing confused with encryption',
    'authn-vs-authz': 'Authentication confused with authorization',
    'complex-vs-unpredictable': 'Complex password confused with unpredictable',
    'correlation-vs-causation': 'Correlation mistaken for cause',
    'mfa-vs-absolute': 'MFA treated as absolute protection',
    'excessive-privilege': 'Excessive privilege',
    'event-misinterpretation': 'Misreading the evidence',
    'estimate-as-certainty': 'Estimate mistaken for a certain forecast',
    'channel-vs-exposure': 'Encrypted channel confused with unexposed data',
    'least-privilege-vs-function': 'Least privilege that fails the task',
    'scope-overgeneralization': 'Conclusion beyond the evidence scope',
    'dismiss-exposure': 'A real exposure dismissed'
  }
};

const it: Record<ExerciseId, Exercise> = {
  'triage-role-name': {
    scenario:
      'In un registro compare l’account admin.stampe@corp.example. Un collega dice: «Con quel nome ha di sicuro privilegi da amministratore».',
    question: 'Come stabilisci i suoi privilegi?',
    options: [
      {
        text: 'Dal nome: contiene «admin», quindi è amministratore',
        why: 'Il nome non è una prova: può essere fuorviante o un’eredità storica.'
      },
      {
        text: 'Dal numero di accessi che ha effettuato di recente',
        why: 'La frequenza d’uso non indica i permessi assegnati.'
      },
      {
        text: 'Dalla directory: i gruppi di cui è membro',
        why: 'Ruolo e gruppi si verificano nella fonte autorevole, non si deducono dal nome.'
      }
    ]
  },
  'triage-adjacent-events': {
    scenario:
      'Mentre analizzi sei errori di accesso di un account, nella stessa finestra compare un errore di un altro account da un host diverso e un indirizzo diverso.',
    question: 'Come tratti quell’evento?',
    options: [
      {
        text: 'Lo tieni separato finché non emerge un nesso',
        why: 'La vicinanza nel tempo da sola non basta per correlare.'
      },
      {
        text: 'Lo includi nel caso perché cade nella stessa finestra',
        why: 'Eventi ravvicinati non sono automaticamente collegati.'
      },
      {
        text: 'Lo scarti perché riguarda un altro account',
        why: 'Va annotato: potrebbe diventare rilevante con nuove evidenze.'
      }
    ]
  },
  'triage-escalate': {
    scenario:
      'Sei errori in rete da una stessa sorgente precedono un accesso riuscito su un account con ruolo elevato. Non conosci lo stato dell’MFA né la versione dei fatti dell’utente.',
    question: 'Qual è il passo più proporzionato?',
    options: [
      {
        text: 'Dichiarare compromesso l’account e avviare il ripristino',
        why: 'Le evidenze non dimostrano la compromissione: mancano MFA, utente e gruppi.'
      },
      {
        text: 'Verificare utente e ruolo, poi escalare con le lacune',
        why: 'Il ruolo elevato aumenta l’impatto potenziale; si verifica senza affermare più del dimostrato.'
      },
      {
        text: 'Chiudere il caso come errore dell’utente e annotarlo',
        why: 'Troppo leggero per un ruolo elevato e una raffica in rete dalla stessa sorgente.'
      }
    ]
  },
  'iam-minimum': {
    scenario:
      'Un analista deve assegnare ticket. Il ruolo Analista consente lettura e assegnazione; Amministratore aggiunge gestione utenti.',
    question: 'Quale ruolo assegni?',
    options: [
      { text: 'Amministratore', why: 'Aggiunge privilegi non necessari.' },
      { text: 'Analista', why: 'È il ruolo minimo disponibile che consente la missione.' },
      { text: 'Lettore', why: 'Non consente di assegnare ticket.' }
    ]
  },
  'iam-denied': {
    scenario: 'Un lettore prova ad assegnare un ticket. Il sistema applica solo concessioni esplicite.',
    question: 'Quale esito è appropriato?',
    options: [
      { text: 'Operazione negata', why: 'Il ruolo non possiede il permesso richiesto.' },
      {
        text: 'Operazione consentita: l’utente è autenticato',
        why: 'Essere autenticati non basta: l’autorizzazione dipende dai permessi del ruolo, non dall’identità.'
      },
      {
        text: 'Consentita, perché il lettore può già vedere quei ticket',
        why: 'Vedere (lettura) non implica modificare (assegnazione): sono permessi distinti.'
      }
    ]
  },
  'iam-scope': {
    scenario:
      'Un analista può assegnare ticket nel modello sintetico; non sono documentati ambito e condizioni della policy reale.',
    question: 'Puoi concludere che può assegnare qualsiasi ticket reale?',
    options: [
      {
        text: 'Sì, qualunque ticket dell’azienda',
        why: 'Il modello non dimostra accessi fuori ambito.'
      },
      {
        text: 'No, nessun ticket oltre al modello',
        why: 'La mancanza di informazioni non prova un divieto assoluto.'
      },
      {
        text: 'Dati insufficienti per concludere',
        why: 'Corretto: occorre verificare ambito, condizioni e policy effettiva.'
      }
    ]
  },
  'same-hash': {
    scenario:
      'In una tabella di prova due utenti, user01@corp.example e user02@corp.example, hanno lo stesso valore nel campo dell’hash.',
    question: 'Cosa suggerisce questo dato?',
    options: [
      {
        text: 'Le due password sono robuste, perché l’hash è identico',
        why: 'Due valori uguali non misurano la robustezza: dicono solo che input e metodo di calcolo erano gli stessi.'
      },
      {
        text: 'Il salt manca o è riusato: le password potrebbero coincidere',
        why: 'Corretto: con un salt unico per account due password uguali darebbero valori diversi. L’uguaglianza è il segnale da investigare.'
      },
      {
        text: 'Gli hash sono cifrati con la stessa chiave dell’applicazione',
        why: 'Un hash non è cifratura e non ha una chiave da riusare: l’uguaglianza nasce da input e salt, non da una chiave.'
      }
    ]
  },
  'slow-kdf': {
    scenario: 'Un team deve scegliere come conservare le password degli utenti di un servizio.',
    question: 'Perché si preferisce un KDF lento a un hash veloce?',
    options: [
      {
        text: 'Moltiplica il costo di ogni tentativo di chi indovina',
        why: 'Corretto: la lentezza (tempo e memoria) è voluta e rende costoso provare molte password.'
      },
      {
        text: 'Un hash veloce è matematicamente rotto e produce collisioni',
        why: 'Non è questo il motivo: un hash veloce è adatto ad altri usi, ma è troppo economico da provare in massa per le password.'
      },
      {
        text: 'Permette di recuperare la password se l’utente la dimentica',
        why: 'Un KDF non è reversibile e non deve esserlo: si reimposta la credenziale, non la si recupera.'
      }
    ]
  },
  'spray-shape': {
    scenario:
      'Nei log di prova compare un solo tentativo fallito su dodici account diversi, tutti da un indirizzo 203.0.113.40 in mezz’ora.',
    question: 'Quale schema descrive meglio ciò che vedi?',
    options: [
      {
        text: 'Un utente che ha sbagliato più volte la propria password',
        why: 'Un utente sbaglia sul proprio account; qui gli account sono dodici.'
      },
      {
        text: 'Forza bruta concentrata su un solo account bersaglio',
        why: 'La forza bruta concentra molti tentativi su un account; qui ce n’è uno per account.'
      },
      {
        text: 'Una forma compatibile con lo spraying, da confermare',
        why: 'Corretto: un tentativo per account resta sotto le soglie di blocco. È una forma, non una prova: potrebbe essere anche un client mal configurato.'
      }
    ]
  },
  'lockout-limit': {
    scenario:
      'Il servizio blocca un account dopo cinque tentativi falliti. Nei log vedi un tentativo per account su centinaia di account.',
    question: 'Il solo blocco per account basta contro questo schema?',
    options: [
      {
        text: 'Sì: ogni account è protetto dal proprio contatore locale di errori',
        why: 'Il blocco non scatta mai: nessun account supera la soglia.'
      },
      {
        text: 'No: servono limiti globali, correlazione e un secondo fattore',
        why: 'Corretto: i contatori locali non vedono il segnale che emerge solo mettendo insieme account diversi.'
      },
      {
        text: 'No, ma basta imporre l’MFA: da sola elimina del tutto il rischio',
        why: 'L’MFA riduce molto il rischio ma non è assoluta (phishing del codice, push bombing, fatica da notifiche): resta un livello, non la soluzione unica.'
      }
    ]
  },
  'time-estimate': {
    scenario: 'Il modello di CrackLab mostra «circa 3 anni» per un insieme di ipotesi sintetiche.',
    question: 'Come va letta questa cifra?',
    options: [
      {
        text: 'Il tempo reale che servirà a un attaccante per riuscirci',
        why: 'Non è una previsione: dipende da hardware, algoritmo e ipotesi che l’attaccante può non rispettare.'
      },
      {
        text: 'Una garanzia che la password resisterà per tre anni',
        why: 'Nessuna garanzia: una password esposta o riusata può cadere subito.'
      },
      {
        text: 'Un ordine di grandezza valido solo nelle ipotesi dichiarate',
        why: 'Corretto: il modello confronta scenari, non predice eventi.'
      }
    ]
  },
  'k-anonymity': {
    scenario: 'Un servizio facoltativo controlla se un esempio compare in una raccolta di password esposte.',
    question: 'Cosa viene inviato con la k-anonymity?',
    options: [
      {
        text: 'Solo i primi cinque caratteri dell’hash, non la password',
        why: 'Corretto: il servizio restituisce molti suffissi e il confronto avviene sul dispositivo.'
      },
      {
        text: 'La password in chiaro, protetta dal canale HTTPS',
        why: 'Anche con HTTPS la password lascerebbe il dispositivo: il protocollo è pensato per evitarlo.'
      },
      {
        text: 'L’hash completo, così il servizio risponde direttamente',
        why: 'L’hash completo identificherebbe la password; il protocollo invia solo un prefisso.'
      }
    ]
  },
  'composition-rules': {
    scenario: 'Una policy impone maiuscole, numeri e simboli ma accetta «Password1!».',
    question: 'Cosa indica NIST SP 800-63B sulle regole di composizione?',
    options: [
      {
        text: 'Sono obbligatorie e vanno imposte a tutti i sistemi',
        why: 'Il documento sconsiglia di imporle: producono schemi prevedibili.'
      },
      {
        text: 'Si sconsiglia di imporle: meglio lunghezza e blocklist',
        why: 'Corretto: le regole di composizione spingono verso schemi prevedibili come «Password1!».'
      },
      {
        text: 'La lunghezza è irrilevante se la password ha simboli',
        why: 'La lunghezza è invece uno dei fattori principali; i simboli prevedibili aggiungono poco.'
      }
    ]
  },
  'forced-expiry': {
    scenario: 'Una policy obbliga tutti a cambiare password ogni 60 giorni.',
    question: 'Cosa raccomanda NIST SP 800-63B?',
    options: [
      {
        text: 'Il cambio periodico resta il controllo più efficace',
        why: 'Spesso porta a varianti prevedibili della stessa password.'
      },
      {
        text: 'Imporre un cambio mensile per proteggere le password forti',
        why: 'Non è indicato: aumenta il carico senza un beneficio dimostrato.'
      },
      {
        text: 'Chiedere il cambio solo con evidenza di compromissione',
        why: 'Corretto: il cambio si richiede in base a un’evidenza, non per calendario.'
      }
    ]
  },
  'leaked-hashes': {
    scenario: 'In un log di prova trovi per errore una colonna di hash di password di un sistema interno.',
    question: 'Qual è la risposta professionale?',
    options: [
      {
        text: 'Contenere e ruotare le credenziali, senza recuperare le password',
        why: 'Corretto: provare a recuperarle amplia l’esposizione e non è nel mandato.'
      },
      {
        text: 'Recuperare le password per capire quali siano deboli',
        why: 'Recuperare password da hash di terzi non è ciò che fa CrackLab né una pratica difensiva appropriata qui.'
      },
      {
        text: 'Ignorarlo: sono solo hash e non rivelano le password in chiaro',
        why: 'Gli hash, soprattutto se deboli, restano un’esposizione da gestire.'
      }
    ]
  },
  'status-bad-password': {
    scenario: 'Un evento 4625 sintetico riporta lo stato 0xC000006A per user01@corp.example.',
    question: 'Cosa significa quello stato?',
    options: [
      { text: 'L’account è stato bloccato.', why: 'Il blocco è un altro stato (0xC0000234).' },
      {
        text: 'Password errata per un account esistente.',
        why: 'Corretto: 0xC000006A indica password errata; 0xC0000064 indicherebbe un utente inesistente.'
      },
      { text: 'L’accesso è riuscito con un secondo fattore.', why: 'Un 4625 è sempre un accesso fallito.' }
    ]
  },
  'success-after-failures': {
    scenario:
      'Dopo quaranta eventi 4625 su user07@corp.example da 203.0.113.40 compare un 4624 di tipo rete dalla stessa origine.',
    question: 'Cosa puoi affermare?',
    options: [
      {
        text: 'L’account è sicuramente compromesso e va disabilitato',
        why: 'Non è dimostrato: serve altra evidenza (origine nota, MFA, attività successiva).'
      },
      {
        text: 'Non c’è nulla da verificare: l’accesso è andato a buon fine',
        why: 'Il successo dopo molti fallimenti è un segnale che merita verifica.'
      },
      {
        text: 'Compatibile con un tentativo riuscito, da confermare',
        why: 'Corretto: l’evento non prova la compromissione; servono contesto e conferme.'
      }
    ]
  }
};

const en: Record<ExerciseId, Exercise> = {
  'triage-role-name': {
    scenario:
      'A log shows the account admin.print@corp.example. A colleague says: “With that name it surely has administrator privileges”.',
    question: 'How do you establish its privileges?',
    options: [
      {
        text: 'From the name: it contains “admin”, so it is an administrator',
        why: 'The name is not proof: it can be misleading or a historical leftover.'
      },
      {
        text: 'From how many sign-ins it has made recently',
        why: 'Frequency of use does not indicate assigned permissions.'
      },
      {
        text: 'From the directory: the groups it belongs to',
        why: 'Role and groups are verified in the authoritative source, not inferred from the name.'
      }
    ]
  },
  'triage-adjacent-events': {
    scenario:
      'While analysing six failed sign-ins for one account, the same window shows a failure for another account from a different host and address.',
    question: 'How do you treat that event?',
    options: [
      {
        text: 'Keep it separate until a link emerges',
        why: 'Closeness in time alone is not enough to correlate.'
      },
      {
        text: 'Include it because it falls in the same window',
        why: 'Events close together are not automatically related.'
      },
      {
        text: 'Discard it because it concerns another account',
        why: 'It should be noted: it may become relevant with new evidence.'
      }
    ]
  },
  'triage-escalate': {
    scenario:
      'Six network failures from one source precede a successful sign-in on an account with an elevated role. You do not know the MFA state or the user’s account of events.',
    question: 'What is the most proportionate step?',
    options: [
      {
        text: 'Declare the account compromised and start recovery',
        why: 'The evidence does not show a compromise: MFA, the user and groups are missing.'
      },
      {
        text: 'Verify user and role, then escalate with the gaps',
        why: 'The elevated role raises potential impact; you verify without claiming more than is shown.'
      },
      {
        text: 'Close the case as a user error and note it',
        why: 'Too light for an elevated role and a network burst from a single source.'
      }
    ]
  },
  'iam-minimum': {
    scenario:
      'An analyst needs to assign tickets. Analyst grants read and assign; Administrator also grants user management.',
    question: 'Which role should you assign?',
    options: [
      { text: 'Administrator', why: 'It adds unnecessary privileges.' },
      { text: 'Analyst', why: 'It is the minimum available role that permits the task.' },
      { text: 'Viewer', why: 'It cannot assign tickets.' }
    ]
  },
  'iam-denied': {
    scenario: 'A viewer attempts to assign a ticket. The system applies explicit grants only.',
    question: 'Which outcome is appropriate?',
    options: [
      { text: 'Operation denied', why: 'The role lacks the required permission.' },
      {
        text: 'Operation allowed: the user is authenticated',
        why: 'Being authenticated is not enough: authorization depends on the role’s permissions, not on identity.'
      },
      {
        text: 'Allowed, because the viewer can already see those tickets',
        why: 'Seeing (read) does not imply modifying (assignment): they are distinct permissions.'
      }
    ]
  },
  'iam-scope': {
    scenario:
      'An analyst can assign tickets in the synthetic model; the real policy scope and conditions are undocumented.',
    question: 'Can you conclude they can assign any real ticket?',
    options: [
      {
        text: 'Yes, any ticket in the company',
        why: 'The model does not demonstrate out-of-scope access.'
      },
      {
        text: 'No, no tickets beyond the model',
        why: 'Missing data does not prove an absolute prohibition.'
      },
      {
        text: 'Not enough evidence to say',
        why: 'Correct: verify scope, conditions and the actual policy.'
      }
    ]
  },
  'same-hash': {
    scenario:
      'In a sample table, two users, user01@corp.example and user02@corp.example, have the same value in the hash field.',
    question: 'What does this suggest?',
    options: [
      {
        text: 'The two passwords are strong, because the hash is identical',
        why: 'Equal values do not measure strength: they only say the input and the method were the same.'
      },
      {
        text: 'The salt is missing or reused: the passwords may coincide',
        why: 'Correct: with a unique salt per account, identical passwords would give different values. The equality is the signal to investigate.'
      },
      {
        text: 'The hashes are encrypted with the same application key',
        why: 'A hash is not encryption and has no key to reuse: equality comes from input and salt, not from a key.'
      }
    ]
  },
  'slow-kdf': {
    scenario: 'A team has to choose how to store the passwords of a service’s users.',
    question: 'Why prefer a slow KDF to a fast hash?',
    options: [
      {
        text: 'It multiplies the cost of every guess an attacker makes',
        why: 'Correct: slowness (time and memory) is deliberate and makes trying many passwords expensive.'
      },
      {
        text: 'A fast hash is mathematically broken and produces collisions',
        why: 'Not the reason: a fast hash suits other uses, but it is too cheap to try at scale for passwords.'
      },
      {
        text: 'It lets the service recover the password if the user forgets it',
        why: 'A KDF is not reversible and should not be: you reset the credential, you do not recover it.'
      }
    ]
  },
  'spray-shape': {
    scenario:
      'In the sample logs there is one failed attempt on each of twelve different accounts, all from 203.0.113.40 within half an hour.',
    question: 'Which pattern best describes what you see?',
    options: [
      {
        text: 'One user who mistyped their own password several times',
        why: 'A user mistypes on their own account; here there are twelve accounts.'
      },
      {
        text: 'Brute force concentrated on a single target account',
        why: 'Brute force piles many attempts on one account; here there is one per account.'
      },
      {
        text: 'A shape consistent with spraying, to be confirmed',
        why: 'Correct: one attempt per account stays under lockout thresholds. It is a shape, not proof: a misconfigured client could also cause it.'
      }
    ]
  },
  'lockout-limit': {
    scenario:
      'The service locks an account after five failed attempts. In the logs you see one attempt per account across hundreds of accounts.',
    question: 'Is per-account lockout alone enough against this pattern?',
    options: [
      {
        text: 'Yes: each account is protected by its own local counter',
        why: 'The lockout never fires: no account crosses the threshold.'
      },
      {
        text: 'No: you need global limits, correlation and a second factor',
        why: 'Correct: local counters cannot see the signal that only appears when different accounts are put together.'
      },
      {
        text: 'No, but just enforce MFA: on its own it removes the risk entirely',
        why: 'MFA greatly reduces risk but is not absolute (code phishing, push bombing, notification fatigue): it is one layer, not the sole fix.'
      }
    ]
  },
  'time-estimate': {
    scenario: 'CrackLab’s model shows “about 3 years” for a set of synthetic assumptions.',
    question: 'How should this figure be read?',
    options: [
      {
        text: 'The real time an attacker will need to succeed',
        why: 'It is not a forecast: it depends on hardware, algorithm and assumptions an attacker may not follow.'
      },
      {
        text: 'A guarantee the password will hold for three years',
        why: 'No guarantee: an exposed or reused password can fall immediately.'
      },
      {
        text: 'An order of magnitude under the stated assumptions only',
        why: 'Correct: the model compares scenarios, it does not predict events.'
      }
    ]
  },
  'k-anonymity': {
    scenario: 'An optional service checks whether a sample appears in a collection of exposed passwords.',
    question: 'What is sent with k-anonymity?',
    options: [
      {
        text: 'Only the first five hash characters, not the password',
        why: 'Correct: the service returns many suffixes and the comparison happens on the device.'
      },
      {
        text: 'The plaintext password, protected by the HTTPS channel',
        why: 'Even over HTTPS the password would leave the device: the protocol is designed to avoid that.'
      },
      {
        text: 'The full hash, so the service can answer directly',
        why: 'The full hash would identify the password; the protocol sends only a prefix.'
      }
    ]
  },
  'composition-rules': {
    scenario: 'A policy requires uppercase, digits and symbols but accepts “Password1!”.',
    question: 'What does NIST SP 800-63B say about composition rules?',
    options: [
      {
        text: 'They are mandatory and must be enforced on every system',
        why: 'The document advises against imposing them: they produce predictable patterns.'
      },
      {
        text: 'It advises against imposing them: prefer length and a blocklist',
        why: 'Correct: composition rules push people toward predictable patterns like “Password1!”.'
      },
      {
        text: 'Length is irrelevant as long as the password has symbols',
        why: 'Length is in fact one of the main factors; predictable symbols add little.'
      }
    ]
  },
  'forced-expiry': {
    scenario: 'A policy forces everyone to change their password every 60 days.',
    question: 'What does NIST SP 800-63B recommend?',
    options: [
      {
        text: 'Periodic change remains the most effective control',
        why: 'It often leads to predictable variants of the same password.'
      },
      {
        text: 'Enforce a monthly change to protect strong passwords',
        why: 'Not advised: it adds burden without a demonstrated benefit.'
      },
      {
        text: 'Ask for a change only on evidence of compromise',
        why: 'Correct: a change is requested based on evidence, not on a calendar.'
      }
    ]
  },
  'leaked-hashes': {
    scenario: 'In a sample log you accidentally find a column of password hashes from an internal system.',
    question: 'What is the professional response?',
    options: [
      {
        text: 'Contain and rotate credentials, without recovering passwords',
        why: 'Correct: trying to recover them widens the exposure and is outside the remit.'
      },
      {
        text: 'Recover the passwords to find out which ones are weak',
        why: 'Recovering passwords from third-party hashes is not what CrackLab does, nor an appropriate defensive practice here.'
      },
      {
        text: 'Ignore it: they are only hashes and do not reveal passwords',
        why: 'Hashes, especially weak ones, remain an exposure to manage.'
      }
    ]
  },
  'status-bad-password': {
    scenario: 'A synthetic 4625 event shows status 0xC000006A for user01@corp.example.',
    question: 'What does that status mean?',
    options: [
      { text: 'The account was locked out.', why: 'Lockout is a different status (0xC0000234).' },
      {
        text: 'Wrong password for an existing account.',
        why: 'Correct: 0xC000006A means wrong password; 0xC0000064 would mean the user does not exist.'
      },
      { text: 'The logon succeeded with a second factor.', why: 'A 4625 is always a failed logon.' }
    ]
  },
  'success-after-failures': {
    scenario:
      'After forty 4625 events on user07@corp.example from 203.0.113.40, a network-type 4624 appears from the same source.',
    question: 'What can you state?',
    options: [
      {
        text: 'The account is certainly compromised and must be disabled',
        why: 'Not demonstrated: you need other evidence (known origin, MFA, later activity).'
      },
      {
        text: 'Nothing to check: the sign-in succeeded, so it is fine',
        why: 'A success after many failures is a signal worth checking.'
      },
      {
        text: 'Consistent with a successful attempt, to be confirmed',
        why: 'Correct: the event does not prove compromise; context and confirmation are needed.'
      }
    ]
  }
};

export const exercises: Record<Language, Record<ExerciseId, Exercise>> = { it, en };

export interface AssessmentUi {
  title: string;
  intro: string;
  syntheticNote: string;
  groupNames: Record<ExerciseGroup, string>;
  answerButton: string;
  correct: string;
  wrong: string;
  explanationsTitle: string;
  misconceptionPrefix: string;
  yourChoice: string;
  reviewTitle: string;
  reviewEmpty: string;
  reviewIntro: string;
  resetButton: string;
  resetNote: string;
  progress: (done: number, total: number, correct: number) => string;
  openGuide: string;
  storageNote: string;
}

export const assessmentUi: Record<Language, AssessmentUi> = {
  it: {
    title: 'Verifica',
    intro:
      'Esercizi basati su scenari con dati sintetici. Scegli una risposta: ogni opzione ha una spiegazione, e gli errori finiscono nella lista di ripasso.',
    syntheticNote: 'Scenari e dati sintetici: nessun sistema reale, nessuna password reale.',
    groupNames: {
      'storage-and-salt': 'Hash, salt e KDF',
      'online-attacks': 'Attacchi online',
      'time-and-cost': 'Tempo e costo',
      'breach-exposure': 'Esposizione',
      'password-policy': 'Password policy',
      'incident-artifacts': 'Artefatti di incidente',
      'auth-events': 'Eventi di autenticazione',
      iam: 'IAM e privilegio minimo',
      'iam-detection': 'Identità e rilevamento'
    },
    answerButton: 'Rispondi',
    correct: 'Risposta corretta.',
    wrong: 'Risposta non corretta.',
    explanationsTitle: 'Spiegazione di ogni opzione',
    misconceptionPrefix: 'Errore concettuale',
    yourChoice: 'La tua scelta',
    reviewTitle: 'Ripasso',
    reviewEmpty: 'Nessun esercizio da ripassare: le risposte sbagliate compaiono qui.',
    reviewIntro: 'Esercizi con risposta errata più recente:',
    resetButton: 'Azzera',
    resetNote: 'Azzera i progressi di questa pagina',
    progress: (done, total, correct) => `${done} di ${total} svolti · ${correct} corretti`,
    openGuide: 'Apri la guida',
    storageNote:
      'In locale si salvano solo l’id dell’esercizio, l’esito e il giorno. Nessuna risposta libera, nessun dato personale.'
  },
  en: {
    title: 'Assessment',
    intro:
      'Scenario-based exercises on synthetic data. Pick an answer: every option is explained, and mistakes land in the review list.',
    syntheticNote: 'Synthetic scenarios and data: no real system, no real password.',
    groupNames: {
      'storage-and-salt': 'Hash, salt and KDF',
      'online-attacks': 'Online attacks',
      'time-and-cost': 'Time and cost',
      'breach-exposure': 'Exposure',
      'password-policy': 'Password policy',
      'incident-artifacts': 'Incident artifacts',
      'auth-events': 'Authentication events',
      iam: 'IAM and least privilege',
      'iam-detection': 'Identity and detection'
    },
    answerButton: 'Answer',
    correct: 'Correct answer.',
    wrong: 'Incorrect answer.',
    explanationsTitle: 'Explanation of every option',
    misconceptionPrefix: 'Conceptual error',
    yourChoice: 'Your choice',
    reviewTitle: 'Review',
    reviewEmpty: 'Nothing to review: wrong answers appear here.',
    reviewIntro: 'Exercises most recently answered wrongly:',
    resetButton: 'Reset',
    resetNote: 'Reset the progress of this page',
    progress: (done, total, correct) => `${done} of ${total} done · ${correct} correct`,
    openGuide: 'Open the guide',
    storageNote: 'Only the exercise id, the outcome and the day are stored locally. No free text, no personal data.'
  }
};
