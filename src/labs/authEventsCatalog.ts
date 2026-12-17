import type { Language } from '../store';
import type { Analysis, Pattern, VariantId } from './authEvents';

/**
 * Bilingual copy for the Authentication Event Viewer lab. The numbers in the feedback come
 * from the engine (`analyze`), never from hardcoded values; only the explanatory prose is
 * fixed. The feedback has the six parts required by docs/SCENARIO_STANDARD.md.
 */

export interface LabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  datasetLabel: string;
  variants: Record<VariantId, { name: string; brief: string }>;
  tableCaption: string;
  columns: { time: string; event: string; account: string; source: string; logon: string; status: string };
  eventNames: { 4624: string; 4625: string };
  logonTypes: Record<2 | 3 | 7 | 10, string>;
  statusNames: Record<'0xC000006A' | '0xC0000064' | '0xC0000234', string>;
  predictLegend: string;
  options: Record<Pattern, string>;
  reveal: string;
  reset: string;
  computedTitle: string;
  computedNote: string;
  metrics: {
    failures: string;
    successes: string;
    accounts: string;
    sources: string;
    window: string;
    perMinute: string;
    maxPerAccount: string;
    successAfter: string;
    yes: string;
    no: string;
  };
  verdict: (predicted: Pattern, actual: Pattern) => string;
  classification: string;
  confidence: Record<'low' | 'medium' | 'high', string>;
  feedbackTitle: string;
  parts: [string, string, string, string, string, string];
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
  back: string;
  indexTitle: string;
  /** Copy for the Event Viewer window mockup that frames the synthetic events. */
  viewer: {
    windowTitle: string;
    path: string;
    /** Decorative menu labels (aria-hidden). */
    menu: [string, string, string, string];
    simTag: string;
    listLabel: string;
    readingLabel: string;
    selectHint: string;
    generalHeading: string;
    leadInfo: string;
    leadFailure: string;
    levelInfo: string;
    levelFailure: string;
    fields: {
      eventId: string;
      level: string;
      time: string;
      account: string;
      logonType: string;
      source: string;
      status: string;
    };
    note: string;
  };
}

export const labUi: Record<Language, LabUi> = {
  it: {
    title: 'Visualizzatore di eventi di autenticazione',
    summary: 'Leggi eventi 4625/4624 sintetici, prevedi lo schema e confrontalo con il motore. Nessun dato reale.',
    banner:
      'Dati sintetici: account su dominio .example e indirizzi di documentazione (RFC 5737). Nulla viene letto da un sistema reale o inviato in rete.',
    briefing:
      'Sei un analista SOC di primo livello. Hai estratto questi eventi di sicurezza di esempio: decidi cosa puoi dire e cosa no, prima di vedere l’analisi del motore.',
    datasetLabel: 'Caso',
    variants: {
      legitimate: { name: 'Legittimo', brief: 'Un utente sbaglia la password e poi accede.' },
      ambiguous: { name: 'Ambiguo', brief: 'Un solo tentativo su molti account da un indirizzo.' },
      problematic: { name: 'Problematico', brief: 'Molti tentativi su un account, poi un accesso.' },
      insufficient: { name: 'Dati insufficienti', brief: 'Pochi eventi, nessun contesto.' }
    },
    tableCaption: 'Eventi sintetici di sicurezza (orario simulato)',
    columns: {
      time: 'Orario',
      event: 'Evento',
      account: 'Account',
      source: 'Origine',
      logon: 'Tipo di accesso',
      status: 'Stato'
    },
    eventNames: { 4624: '4624 · accesso riuscito', 4625: '4625 · accesso fallito' },
    logonTypes: { 2: '2 · interattivo', 3: '3 · rete', 7: '7 · sblocco', 10: '10 · desktop remoto' },
    statusNames: {
      '0xC000006A': '0xC000006A · password errata',
      '0xC0000064': '0xC0000064 · utente inesistente',
      '0xC0000234': '0xC0000234 · account bloccato'
    },
    predictLegend: 'Quale schema descrive meglio questi eventi?',
    options: {
      'user-error': 'Errore di un utente',
      'spray-like': 'Simile a password spraying',
      'brute-force-like': 'Simile a forza bruta su un account',
      insufficient: 'Dati insufficienti per decidere',
      ambiguous: 'Schema non classificabile'
    },
    reveal: 'Confronta',
    reset: 'Azzera',
    computedTitle: 'Cosa calcola il motore',
    computedNote: 'Calcolato dai soli eventi mostrati; la classificazione è derivata e non dimostra l’intento.',
    metrics: {
      failures: 'Accessi falliti',
      successes: 'Accessi riusciti',
      accounts: 'Account con fallimenti',
      sources: 'Origini con fallimenti',
      window: 'Finestra dei fallimenti (s)',
      perMinute: 'Fallimenti al minuto',
      maxPerAccount: 'Massimo fallimenti per account',
      successAfter: 'Accesso riuscito dopo ≥3 fallimenti (stesso account e origine)',
      yes: 'Sì',
      no: 'No'
    },
    verdict: (predicted, actual) =>
      predicted === actual
        ? 'La tua previsione coincide con la classificazione del motore.'
        : 'La tua previsione differisce dalla classificazione del motore: rileggi gli eventi e la spiegazione.',
    classification: 'Classificazione del motore',
    confidence: { low: 'confidenza bassa', medium: 'confidenza media', high: 'confidenza alta' },
    feedbackTitle: 'Feedback in sei parti',
    parts: [
      'Osservazione',
      'Interpretazione',
      'Ipotesi alternative',
      'Evidenze mancanti',
      'Conclusioni non giustificate',
      'Azione difensiva e verifica successiva'
    ],
    provenance:
      'Provenienza: eventi simulati (dataset sintetico versione {version}); conteggi calcolati; classificazione derivata.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti',
    back: 'Tutti i laboratori',
    indexTitle: 'Laboratori',
    viewer: {
      windowTitle: 'Visualizzatore eventi (simulato)',
      path: 'Registri di Windows › Sicurezza',
      menu: ['File', 'Azione', 'Visualizza', 'Guida'],
      simTag: 'Simulazione',
      listLabel: 'Elenco eventi di sicurezza',
      readingLabel: 'Riquadro di lettura dell’evento selezionato',
      selectHint: 'Seleziona un evento dall’elenco per leggerne i dettagli.',
      generalHeading: 'Generale',
      leadInfo: 'Un account ha eseguito l’accesso.',
      leadFailure: 'Un account non è riuscito ad accedere.',
      levelInfo: 'Informazioni',
      levelFailure: 'Controllo non riuscito',
      fields: {
        eventId: 'ID evento',
        level: 'Livello',
        time: 'Data e ora',
        account: 'Account',
        logonType: 'Tipo di accesso',
        source: 'Indirizzo di rete di origine',
        status: 'Stato'
      },
      note: 'Questi sono i campi dell’evento, non una conclusione: un 4624 da solo non prova una compromissione. Correla per account, origine e orario, e cerca le evidenze mancanti prima di decidere.'
    }
  },
  en: {
    title: 'Authentication event viewer',
    summary: 'Read synthetic 4625/4624 events, predict the pattern and compare it with the engine. No real data.',
    banner:
      'Synthetic data: accounts on the .example domain and documentation addresses (RFC 5737). Nothing is read from a real system or sent over the network.',
    briefing:
      'You are a tier-1 SOC analyst. You pulled these sample security events: decide what you can and cannot say before you see the engine’s analysis.',
    datasetLabel: 'Case',
    variants: {
      legitimate: { name: 'Legitimate', brief: 'A user mistypes the password, then signs in.' },
      ambiguous: { name: 'Ambiguous', brief: 'One attempt on many accounts from one address.' },
      problematic: { name: 'Problematic', brief: 'Many attempts on one account, then a sign-in.' },
      insufficient: { name: 'Insufficient data', brief: 'Few events, no context.' }
    },
    tableCaption: 'Synthetic security events (simulated clock)',
    columns: {
      time: 'Time',
      event: 'Event',
      account: 'Account',
      source: 'Source',
      logon: 'Logon type',
      status: 'Status'
    },
    eventNames: { 4624: '4624 · successful logon', 4625: '4625 · failed logon' },
    logonTypes: { 2: '2 · interactive', 3: '3 · network', 7: '7 · unlock', 10: '10 · remote desktop' },
    statusNames: {
      '0xC000006A': '0xC000006A · wrong password',
      '0xC0000064': '0xC0000064 · unknown user',
      '0xC0000234': '0xC0000234 · account locked out'
    },
    predictLegend: 'Which pattern best describes these events?',
    options: {
      'user-error': 'A user’s mistake',
      'spray-like': 'Password-spraying-like',
      'brute-force-like': 'Brute-force-like on one account',
      insufficient: 'Not enough data to decide',
      ambiguous: 'Pattern cannot be classified'
    },
    reveal: 'Compare',
    reset: 'Reset',
    computedTitle: 'What the engine computes',
    computedNote: 'Computed from the events shown only; the classification is derived and does not prove intent.',
    metrics: {
      failures: 'Failed logons',
      successes: 'Successful logons',
      accounts: 'Accounts with failures',
      sources: 'Sources with failures',
      window: 'Failure window (s)',
      perMinute: 'Failures per minute',
      maxPerAccount: 'Max failures per account',
      successAfter: 'Success after ≥3 failures (same account and source)',
      yes: 'Yes',
      no: 'No'
    },
    verdict: (predicted, actual) =>
      predicted === actual
        ? 'Your prediction matches the engine’s classification.'
        : 'Your prediction differs from the engine’s classification: reread the events and the explanation.',
    classification: 'Engine classification',
    confidence: { low: 'low confidence', medium: 'medium confidence', high: 'high confidence' },
    feedbackTitle: 'Six-part feedback',
    parts: [
      'Observation',
      'Interpretation',
      'Alternative hypotheses',
      'Missing evidence',
      'Unjustified conclusions',
      'Defensive action and follow-up check'
    ],
    provenance:
      'Provenance: simulated events (synthetic dataset version {version}); counts computed; classification derived.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: SSO failed sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References',
    back: 'All labs',
    indexTitle: 'Labs',
    viewer: {
      windowTitle: 'Event Viewer (simulated)',
      path: 'Windows Logs › Security',
      menu: ['File', 'Action', 'View', 'Help'],
      simTag: 'Simulation',
      listLabel: 'Security event list',
      readingLabel: 'Reading pane for the selected event',
      selectHint: 'Select an event from the list to read its details.',
      generalHeading: 'General',
      leadInfo: 'An account was successfully logged on.',
      leadFailure: 'An account failed to log on.',
      levelInfo: 'Information',
      levelFailure: 'Audit Failure',
      fields: {
        eventId: 'Event ID',
        level: 'Level',
        time: 'Date and time',
        account: 'Account',
        logonType: 'Logon type',
        source: 'Source network address',
        status: 'Status'
      },
      note: 'These are the event’s fields, not a conclusion: a 4624 on its own does not prove a compromise. Correlate by account, source and time, and look for the missing evidence before you decide.'
    }
  }
};

/** Real, allow-listed references (Microsoft Learn documents both events and the logon types). */
export const labReferences: readonly { label: string; url: string }[] = [
  {
    label: 'Microsoft Learn — Event 4625 (An account failed to log on)',
    url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625'
  },
  {
    label: 'Microsoft Learn — Event 4624 (An account was successfully logged on)',
    url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624'
  },
  {
    label: 'MITRE ATT&CK — T1110.003 Password Spraying',
    url: 'https://attack.mitre.org/techniques/T1110/003/'
  }
];

type Parts = [string, string, string, string, string, string];

/** Pattern-specific prose with the engine's numbers interpolated. */
export function feedback(language: Language, a: Analysis): Parts {
  const it = language === 'it';
  const n = {
    f: a.failures,
    s: a.successes,
    acc: a.accounts,
    src: a.sources,
    win: a.windowSeconds,
    max: a.maxFailuresPerAccount,
    rate: a.failuresPerMinute.toLocaleString(language)
  };
  const base = it
    ? `${n.f} fallimenti su ${n.acc} account da ${n.src} origine/i in ${n.win} s; ${n.s} accessi riusciti; al massimo ${n.max} fallimenti per account (${n.rate} al minuto).`
    : `${n.f} failures on ${n.acc} account(s) from ${n.src} source(s) within ${n.win} s; ${n.s} successful logon(s); at most ${n.max} failures per account (${n.rate} per minute).`;
  const successNote = a.successAfterFailures
    ? it
      ? ' Dopo i fallimenti compare un accesso riuscito per lo stesso account dalla stessa origine.'
      : ' After the failures a successful logon appears for the same account from the same source.'
    : '';
  switch (a.pattern) {
    case 'user-error':
      return it
        ? [
            base + successNote,
            'Pochi fallimenti su un solo account in pochi minuti, seguiti da un accesso, sono compatibili con una password digitata male.',
            'Un servizio che riprova con una credenziale scaduta; una persona che ha cambiato password di recente; un attaccante molto prudente.',
            'Origine abituale dell’utente, tipo di accesso atteso, orario coerente con il turno, eventuali avvisi MFA.',
            'Non si può escludere un uso malevolo né affermare che l’accesso sia sicuramente legittimo.',
            'Nessun intervento sproporzionato: verifica con l’utente se necessario e tieni sotto osservazione ripetizioni. Verifica successiva: i fallimenti non si ripetono.'
          ]
        : [
            base + successNote,
            'A few failures on a single account within minutes, followed by a logon, fit a mistyped password.',
            'A service retrying an expired credential; a person who recently changed the password; a very careful attacker.',
            'The user’s usual source, the expected logon type, a time consistent with their shift, any MFA prompts.',
            'You cannot rule out misuse, nor state that the logon is certainly legitimate.',
            'No disproportionate action: confirm with the user if needed and watch for repeats. Follow-up check: the failures do not recur.'
          ];
    case 'spray-like':
      return it
        ? [
            base,
            'Un solo tentativo su molti account è la forma tipica del password spraying: resta sotto le soglie di blocco per account. È una forma, non una prova.',
            'Un’applicazione o un dispositivo con credenziali obsolete su molti account; un proxy/NAT che concentra utenti diversi su un indirizzo; una scansione di inventario.',
            'Elenco delle password tentate (non nei log), user agent, esito sugli stessi account in altri sistemi, altri eventi dalla stessa origine.',
            'Non si può dichiarare un attacco in corso, né attribuirlo a qualcuno, né dedurre che qualche account sia compromesso.',
            'Aggiungi un limite globale/per origine, correlazione tra account distinti, MFA e blocklist di password comuni. Verifica successiva: nessun accesso riuscito dalla stessa origine e calo dei fallimenti dopo il controllo.'
          ]
        : [
            base,
            'One attempt on many accounts is the typical shape of password spraying: it stays under per-account lockout thresholds. It is a shape, not proof.',
            'An application or device with stale credentials across many accounts; a proxy/NAT funnelling different users through one address; an inventory scan.',
            'The passwords attempted (not in the logs), user agent, outcome on the same accounts in other systems, other events from the same source.',
            'You cannot declare an attack in progress, attribute it to anyone, or conclude that any account is compromised.',
            'Add a global/per-source cap, correlation across distinct accounts, MFA and a common-password blocklist. Follow-up check: no successful logon from the same source and failures drop after the control.'
          ];
    case 'brute-force-like':
      return it
        ? [
            base + successNote,
            'Molti fallimenti ravvicinati su un solo account sono la forma di un tentativo ripetuto di indovinare la password. Un accesso riuscito subito dopo merita verifica, ma non dimostra una compromissione.',
            'Un client con password salvata errata che riprova in automatico; uno strumento di monitoraggio; un attaccante che ha poi indovinato la password.',
            'Se l’origine è nota, se l’utente conferma l’accesso, se MFA è stata richiesta e superata, cosa è accaduto dopo l’accesso.',
            'Non si può affermare che l’account sia compromesso, né che l’accesso riuscito sia legittimo: servono altre evidenze.',
            'Applica rate limiting e blocco progressivo, richiedi MFA, valuta il reset della credenziale se l’accesso non è confermato e conserva i log. Verifica successiva: nessuna nuova sessione sospetta e fallimenti cessati.'
          ]
        : [
            base + successNote,
            'Many close failures on one account are the shape of repeated password guessing. A successful logon right after deserves a check, but it does not prove a compromise.',
            'A client with a wrong saved password retrying automatically; a monitoring tool; an attacker who then guessed the password.',
            'Whether the source is known, whether the user confirms the logon, whether MFA was required and passed, what happened after the logon.',
            'You cannot state that the account is compromised, nor that the successful logon is legitimate: more evidence is needed.',
            'Apply rate limiting and progressive delay, require MFA, consider resetting the credential if the logon is not confirmed and preserve the logs. Follow-up check: no new suspicious session and the failures stop.'
          ];
    case 'insufficient':
      return it
        ? [
            base,
            'Con meno di tre fallimenti non c’è uno schema da interpretare.',
            'Un errore isolato, un client mal configurato, l’inizio di un’attività più ampia.',
            'Una finestra di tempo più lunga, altri account e altre origini, gli eventi successivi.',
            'Qualsiasi affermazione su intento o compromissione sarebbe un’ipotesi senza evidenze.',
            'Estendi la raccolta, non intervenire in modo drastico. Verifica successiva: rivaluta con una finestra più ampia.'
          ]
        : [
            base,
            'With fewer than three failures there is no pattern to interpret.',
            'An isolated mistake, a misconfigured client, the start of a wider activity.',
            'A longer time window, more accounts and sources, the events that follow.',
            'Any statement about intent or compromise would be a guess without evidence.',
            'Widen the collection, avoid drastic action. Follow-up check: reassess with a wider window.'
          ];
    default:
      return it
        ? [
            base + successNote,
            'I dati non corrispondono con chiarezza a uno schema noto.',
            'Più cause sovrapposte o un’attività mista.',
            'Contesto sugli account, sulle origini e sul periodo.',
            'Non si può dedurre nulla sull’intento.',
            'Raccogli più contesto prima di agire. Verifica successiva: rianalizza.'
          ]
        : [
            base + successNote,
            'The data does not clearly match a known pattern.',
            'Several overlapping causes or mixed activity.',
            'Context on accounts, sources and period.',
            'Nothing can be inferred about intent.',
            'Collect more context before acting. Follow-up check: reanalyse.'
          ];
  }
}
