import type { MagnitudeKey } from '../model/estimate';
import type { Algorithm, DataKind, Scenario } from '../model/types';
import type { Language } from '../store';

/**
 * Typed bilingual UI catalog, with no runtime i18n dependency. Declaring both
 * `it` and `en` as `Catalog` makes TypeScript reject a key that is present in one
 * language and missing in the other, keeping the two in parity.
 */
export interface Catalog {
  appName: string;
  tagline: string;
  pageTitle: string;
  estimateUnavailable: string;
  retryEstimate: string;
  loadingPath: string;
  howItWorks: {
    title: string;
    try: string;
    learn: string;
    design: string;
    simulate: string;
    study: string;
    glossary: string;
    assessment: string;
    practice: string;
  };
  emptyHint: string;
  provenanceLegend: string;
  navigation: {
    label: string;
    overview: string;
    guide: string;
    practice: string;
    tools: string;
    labs: string;
    simulations: string;
    glossary: string;
    assessment: string;
    designTitle: string;
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
    themeLabel: string;
    groupLearn: string;
    groupPractice: string;
    groupTools: string;
    groupVerify: string;
    scrollTop: string;
    scrollBottom: string;
  };
  practice: {
    lead: string;
    back: string;
    crumb: string;
    open: string;
    toolsDesc: string;
    labsDesc: string;
    simulateDesc: string;
  };
  footer: {
    summary: string;
    source: string;
    license: string;
  };
  warning: string;
  hero: { primary: string; secondary: string };
  start: {
    eyebrow: string;
    title: string;
    lead: string;
    cta: string;
    stepWord: string;
    step1Name: string;
    step1Body: string;
    step1Cta: string;
    step2Name: string;
    step2Body: string;
    step2Cta: string;
    step3Name: string;
    step3Body: string;
    step3Cta: string;
    note: string;
  };
  progress: {
    title: string;
    lead: string;
    attemptedLabel: string;
    correctLabel: string;
    cta: string;
  };
  tryTitle: string;
  environmentBanner: {
    environment: string;
    storage: string;
  };
  sampleLabel: string;
  samplePlaceholder: string;
  examplesLabel: string;
  scenarioLabel: string;
  guessesLabel: string;
  scoreLabel: string;
  comparisonTitle: string;
  comparisonIntro: string;
  costLabel: string;
  timeLabel: string;
  assumptionsTitle: string;
  lessonTitle: string;
  lessonBody: string;
  adviceTitle: string;
  adviceBody: string;
  clearAll: string;
  notAPrediction: string;
  chart: {
    relativeTime: string;
    relativeCost: string;
    scaleNote: string;
  };
  magnitude: Record<MagnitudeKey, string>;
  kind: Record<DataKind, string>;
  algorithm: Record<Algorithm, string>;
  scenarios: Record<Scenario, { name: string; desc: string }>;
  examples: { id: string; label: string; value: string }[];
  kdfLab: {
    title: string;
    intro: string;
    run: string;
    running: string;
    failed: string;
    limits: string;
    factor: (n: string) => string;
  };
}

const it: Catalog = {
  estimateUnavailable: 'Stima non disponibile.',
  retryEstimate: 'Riprova la stima',
  pageTitle: 'CrackLab — simulatore di attacchi alle credenziali',
  appName: 'CrackLab',
  loadingPath: 'Caricamento del percorso…',
  howItWorks: {
    title: 'Come funziona',
    try: 'Prova un esempio e scopri come il modo di conservare la password cambia tempo e costo di un attacco.',
    learn: 'Esperimenti guidati con previsione e quiz per capire salt, blocco dei tentativi e secondo fattore.',
    design: 'Misura sul tuo dispositivo quanto gli algoritmi moderni rallentano ogni singolo tentativo.',
    simulate: 'Casi realistici su dati sintetici: provi i controlli e impari cosa non puoi concludere.',
    study: 'Guida allo studio a due livelli, Base e Avanzato, con checklist, collegata alle simulazioni.',
    glossary: 'Termini di identità e autenticazione, con definizioni esatte e il modulo della guida in cui compaiono.',
    assessment:
      'Esercizi basati su scenari: ogni opzione ha una spiegazione e gli errori finiscono in una lista di ripasso.',
    practice: 'Un unico punto di partenza per esercitarsi: strumenti, laboratori e simulazioni raccolti in un catalogo.'
  },
  emptyHint: 'Scegli un esempio qui sopra per vedere il confronto tra i quattro algoritmi.',
  provenanceLegend:
    'Ogni cifra dichiara la sua origine: misurato (dato reale), derivato (calcolato da dati e ipotesi dichiarati), ipotesi (valore illustrativo).',
  navigation: {
    label: 'Percorsi',
    overview: 'Dashboard',
    guide: 'Manuale',
    practice: 'Pratica',
    tools: 'Strumenti',
    labs: 'Esperimenti',
    simulations: 'Simulazioni',
    glossary: 'Glossario',
    assessment: 'Verifica',
    designTitle: 'Laboratorio sviluppatori · CrackLab',
    skipToContent: 'Vai al contenuto',
    openMenu: 'Apri menu',
    closeMenu: 'Chiudi menu',
    languageLabel: 'Lingua',
    themeLabel: 'Tema',
    groupLearn: 'Impara',
    groupPractice: 'Pratica',
    groupTools: 'Strumenti',
    groupVerify: 'Verifica',
    scrollTop: 'Torna su',
    scrollBottom: 'Vai in fondo'
  },
  practice: {
    lead: 'Scegli come esercitarti: misura il costo degli algoritmi con gli strumenti, osserva i meccanismi negli esperimenti o affronta un caso realistico nelle simulazioni. Ogni area si apre a tutta pagina e da lì torni qui con un clic.',
    back: 'Torna ai Laboratori',
    crumb: 'Pratica',
    open: 'Apri',
    toolsDesc:
      'Misura sul tuo dispositivo quanto gli algoritmi moderni rallentano ogni tentativo e progetta una policy.',
    labsDesc: 'Esperimenti guidati e visualizzatori di eventi sintetici: previsione, quiz e confronto con il motore.',
    simulateDesc:
      'Casi realistici su dati sintetici: provi i controlli, prendi una decisione e impari cosa non puoi concludere.'
  },
  footer: {
    summary: 'Strumento didattico a scopo educativo. Tutti i dati sono sintetici: nessun attacco reale, nessuna rete.',
    source: 'Codice sorgente',
    license: 'Licenza GPL-3.0'
  },
  tagline: 'Non predice quando cadrà la tua password. Ti mostra cosa cambia davvero il costo di un attacco.',
  warning: 'Usa un esempio o una variazione inventata, non una password che usi davvero.',
  hero: { primary: 'Inizia dal Manuale', secondary: 'Vai ai laboratori' },
  start: {
    eyebrow: 'Percorso consigliato',
    title: 'Da dove iniziare',
    lead: 'Se inizi ora, segui questi tre passi: prima le basi, poi la pratica, infine la verifica.',
    cta: 'Continua dal Manuale',
    stepWord: 'Passo',
    step1Name: 'Basi',
    step1Body: 'Leggi il Manuale e segui gli esempi.',
    step1Cta: 'Apri il Manuale',
    step2Name: 'Pratica',
    step2Body: 'Misura il costo di un attacco nei Laboratori.',
    step2Cta: 'Vai ai Laboratori',
    step3Name: 'Verifica',
    step3Body: 'Metti alla prova le tue decisioni con gli esercizi.',
    step3Cta: 'Apri la Verifica',
    note: 'I progressi sono salvati solo in questo browser.'
  },
  progress: {
    title: 'Il tuo progresso',
    lead: 'Dagli esercizi che hai già affrontato, salvati in questo browser.',
    attemptedLabel: 'esercizi provati',
    correctLabel: 'corretti',
    cta: 'Continua la Verifica'
  },
  tryTitle: 'Prova un esempio',
  environmentBanner: {
    environment: 'Ambiente didattico · Dati sintetici · Solo difesa',
    storage: 'Progressi e preferenze salvati solo nel browser'
  },
  sampleLabel: 'Password di prova',
  samplePlaceholder: 'Scrivi un esempio inventato…',
  examplesLabel: 'Oppure prova un esempio precaricato',
  scenarioLabel: 'Scenario di attacco',
  guessesLabel: 'Tentativi stimati (zxcvbn)',
  scoreLabel: 'Robustezza stimata',
  comparisonTitle: 'Stessa password, quattro algoritmi',
  comparisonIntro:
    'Con un database sottratto, ecco come cambia l’ordine di grandezza del tempo e del costo dell’attacco a seconda di come il sito conserva la password.',
  costLabel: 'Costo illustrativo',
  timeLabel: 'Tempo',
  assumptionsTitle: 'Assunzioni',
  lessonTitle: 'La lezione',
  lessonBody:
    'L’algoritmo del sito moltiplica il costo di ogni tentativo, ma una password prevedibile resta prevedibile. Servono entrambe le cose: una password non indovinabile e una conservazione corretta lato server.',
  adviceTitle: 'Cosa fare',
  adviceBody:
    'Usa un password manager per generare password lunghe e casuali, o una passphrase di parole casuali, e attiva l’MFA (meglio app o chiave di sicurezza che SMS).',
  clearAll: 'Svuota tutto',
  notAPrediction:
    'Ordine di grandezza illustrativo su assunzioni dichiarate: non è una previsione di quando la password verrà scoperta.',
  chart: {
    relativeTime: 'Tempo relativo',
    relativeCost: 'Costo relativo',
    scaleNote:
      'Barre su scala a ordini di grandezza (ogni passo è ×10): servono a confrontare, non a leggere il valore esatto, che è sempre riportato accanto.'
  },
  magnitude: {
    instant: 'istantaneo',
    seconds: 'secondi',
    minutes: 'minuti',
    hours: 'ore',
    days: 'giorni',
    months: 'mesi',
    years: 'anni',
    centuries: 'secoli'
  },
  kind: {
    measured: 'misurato',
    derived: 'derivato',
    assumption: 'ipotesi'
  },
  algorithm: {
    md5: 'MD5',
    sha256: 'SHA-256',
    bcrypt: 'bcrypt',
    argon2id: 'Argon2id'
  },
  scenarios: {
    prudent: {
      name: 'Prudente',
      desc: 'Una GPU consumer. Il numero di tentativi stimati resta uguale nei tre scenari.'
    },
    central: { name: 'Centrale', desc: 'Piccolo cluster noleggiato. Cambiano velocità e prezzo ipotizzati.' },
    aggressive: {
      name: 'Aggressivo',
      desc: 'Cluster con più GPU di fascia alta. Il confronto usa lo stesso esempio e lo stesso numero di tentativi.'
    }
  },
  examples: [
    { id: 'weak', label: 'Debole', value: 'password123' },
    { id: 'word-numbers', label: 'Parola + numeri', value: 'Giulia2015!' },
    { id: 'passphrase', label: 'Passphrase', value: 'tavolo-brezza-quaranta-ruggine' }
  ],
  kdfLab: {
    title: 'Laboratorio sviluppatori: costo reale su questo dispositivo',
    intro:
      'Esegue davvero MD5, SHA-256, bcrypt e Argon2id con i parametri selezionati in un Web Worker, su una stringa sintetica fissa: ogni misura usa lo stesso input.',
    run: 'Misura',
    running: 'Calcolo in corso…',
    failed: 'Misurazione interrotta (tempo massimo o memoria insufficiente): resta valida la stima analitica.',
    limits:
      'Misura di una singola esecuzione su questo dispositivo, non la velocità di un attaccante con GPU dedicate: i valori dei tre scenari restano quelli del dataset.',
    factor: (n) => `Il KDF più lento costa circa ${n}× l’hash veloce, per ogni tentativo.`
  }
};

const en: Catalog = {
  estimateUnavailable: 'Estimate unavailable.',
  retryEstimate: 'Retry estimate',
  pageTitle: 'CrackLab — credential attack simulator',
  appName: 'CrackLab',
  loadingPath: 'Loading the learning path…',
  howItWorks: {
    title: 'How it works',
    try: 'Try an example and see how the way a password is stored changes the time and cost of an attack.',
    learn: 'Guided experiments with a prediction and a quiz to understand salting, lockout and a second factor.',
    design: 'Measure on your own device how much modern algorithms slow down every single attempt.',
    simulate: 'Realistic cases on synthetic data: you try the controls and learn what you cannot conclude.',
    study: 'A two-level study guide, Basic and Advanced, with checklists, linked to the simulations.',
    glossary: 'Identity and authentication terms with exact definitions and the guide module where each appears.',
    assessment: 'Scenario-based exercises: every option is explained and mistakes feed a review list.',
    practice: 'A single starting point to practise: tools, labs and simulations gathered in one catalogue.'
  },
  emptyHint: 'Pick an example above to see the four-algorithm comparison.',
  provenanceLegend:
    'Every figure declares its origin: measured (real data), derived (computed from declared data and assumptions), assumption (an illustrative value).',
  navigation: {
    label: 'Learning paths',
    overview: 'Dashboard',
    guide: 'Manual',
    practice: 'Practice',
    tools: 'Tools',
    labs: 'Experiments',
    simulations: 'Simulations',
    glossary: 'Glossary',
    assessment: 'Assessment',
    designTitle: 'Developer lab · CrackLab',
    skipToContent: 'Skip to content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    groupLearn: 'Learn',
    groupPractice: 'Practice',
    groupTools: 'Tools',
    groupVerify: 'Verify',
    scrollTop: 'Back to top',
    scrollBottom: 'Jump to bottom'
  },
  practice: {
    lead: 'Choose how to practise: measure the cost of algorithms with the tools, watch the mechanisms in the experiments, or work a realistic case in the simulations. Each area opens full-screen, and one click brings you back here.',
    back: 'Back to Labs',
    crumb: 'Practice',
    open: 'Open',
    toolsDesc: 'Measure on your own device how much modern algorithms slow down every attempt, and design a policy.',
    labsDesc: 'Guided experiments and synthetic event viewers: predict, take a quiz and compare with the engine.',
    simulateDesc:
      'Realistic cases on synthetic data: try the controls, make a decision and learn what you cannot conclude.'
  },
  footer: {
    summary: 'An educational tool. All data is synthetic: no real attacks, no network.',
    source: 'Source code',
    license: 'GPL-3.0 licence'
  },
  tagline: "It doesn't predict when your password will fall. It shows what really changes the cost of an attack.",
  warning: 'Use an example or an invented variation, not a password you actually use.',
  hero: { primary: 'Start with the Manual', secondary: 'Go to the labs' },
  start: {
    eyebrow: 'Recommended path',
    title: 'Where to start',
    lead: 'New here? Follow these three steps: build the basics, then practise, then check yourself.',
    cta: 'Continue with the Manual',
    stepWord: 'Step',
    step1Name: 'Foundations',
    step1Body: 'Read the Manual and follow its examples.',
    step1Cta: 'Open the Manual',
    step2Name: 'Practice',
    step2Body: 'Measure the cost of an attack in the Labs.',
    step2Cta: 'Go to the Labs',
    step3Name: 'Check',
    step3Body: 'Test your decisions with the exercises.',
    step3Cta: 'Open the Assessment',
    note: 'Progress is stored only in this browser.'
  },
  progress: {
    title: 'Your progress',
    lead: 'From the exercises you have already worked on, stored in this browser.',
    attemptedLabel: 'exercises tried',
    correctLabel: 'correct',
    cta: 'Continue the Assessment'
  },
  tryTitle: 'Try an example',
  environmentBanner: {
    environment: 'Educational environment · Synthetic data · Defense only',
    storage: 'Progress and preferences stored in the browser only'
  },
  sampleLabel: 'Sample password',
  samplePlaceholder: 'Type an invented example…',
  examplesLabel: 'Or try a preloaded example',
  scenarioLabel: 'Attack scenario',
  guessesLabel: 'Estimated guesses (zxcvbn)',
  scoreLabel: 'Estimated strength',
  comparisonTitle: 'Same password, four algorithms',
  comparisonIntro:
    'With a stolen database, here is how the order of magnitude of the attack time and cost changes depending on how the site stores the password.',
  costLabel: 'Illustrative cost',
  timeLabel: 'Time',
  assumptionsTitle: 'Assumptions',
  lessonTitle: 'The lesson',
  lessonBody:
    'The site’s algorithm multiplies the cost of every attempt, but a predictable password stays predictable. You need both: a password that cannot be guessed and correct storage on the server.',
  adviceTitle: 'What to do',
  adviceBody:
    'Use a password manager to generate long random passwords, or a random-word passphrase, and turn on MFA (an app or security key beats SMS).',
  clearAll: 'Clear all',
  notAPrediction:
    'Illustrative order of magnitude on declared assumptions: not a prediction of when the password will be discovered.',
  chart: {
    relativeTime: 'Relative time',
    relativeCost: 'Relative cost',
    scaleNote:
      'Bars on an order-of-magnitude scale (each step is ×10): they are for comparison, not for reading the exact value, which is always shown beside each bar.'
  },
  magnitude: {
    instant: 'instant',
    seconds: 'seconds',
    minutes: 'minutes',
    hours: 'hours',
    days: 'days',
    months: 'months',
    years: 'years',
    centuries: 'centuries'
  },
  kind: {
    measured: 'measured',
    derived: 'derived',
    assumption: 'assumption'
  },
  algorithm: {
    md5: 'MD5',
    sha256: 'SHA-256',
    bcrypt: 'bcrypt',
    argon2id: 'Argon2id'
  },
  scenarios: {
    prudent: { name: 'Prudent', desc: 'One consumer GPU. Estimated guesses stay the same across scenarios.' },
    central: { name: 'Central', desc: 'Small rented cluster. Assumed speed and price change.' },
    aggressive: {
      name: 'Aggressive',
      desc: 'Multiple high-end GPUs. The comparison keeps the same sample and guess count.'
    }
  },
  examples: [
    { id: 'weak', label: 'Weak', value: 'password123' },
    { id: 'word-numbers', label: 'Word + numbers', value: 'Giulia2015!' },
    { id: 'passphrase', label: 'Passphrase', value: 'table-breeze-forty-rust' }
  ],
  kdfLab: {
    title: 'Developer lab: real cost on this device',
    intro:
      'Really runs MD5, SHA-256, bcrypt and Argon2id with the selected parameters in a Web Worker on a fixed synthetic string: every measurement uses the same input.',
    run: 'Measure',
    running: 'Computing…',
    failed: 'Measurement stopped (timeout or not enough memory): the analytical estimate still applies.',
    limits:
      'A single-run measurement on this device, not the speed of an attacker with dedicated GPUs: the three scenarios still use the dataset values.',
    factor: (n) => `The slowest KDF costs about ${n}× the fast hash, for every guess.`
  }
};

export const catalogs: Record<Language, Catalog> = { it, en };

export function useCatalog(language: Language): Catalog {
  return catalogs[language];
}

/** The BCP-47 locale used for number and currency formatting in each language. */
export function localeFor(language: Language): 'it-IT' | 'en-US' {
  return language === 'it' ? 'it-IT' : 'en-US';
}
