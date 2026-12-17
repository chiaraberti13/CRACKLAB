import type { Language } from '../store';
import type { MfaAnalysis, MfaConfidence, MfaPattern, MfaVariantId } from './mfaPush';

/**
 * Bilingual copy for the MFA push lab. The numbers in the feedback come from the
 * engine (`analyzeMfa`), never hardcoded; only the explanatory prose is fixed.
 * The feedback has the six parts required by docs/SCENARIO_STANDARD.md.
 */

export const mfaActions = ['approve', 'deny', 'deny-report'] as const;
export type MfaAction = (typeof mfaActions)[number];

/** The safest action for each engine pattern: approve ONLY a sign-in you started. */
export function correctAction(pattern: MfaPattern): MfaAction {
  if (pattern === 'expected') return 'approve';
  if (pattern === 'fatigue-like') return 'deny-report';
  return 'deny';
}

export interface MfaLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  datasetLabel: string;
  variants: Record<MfaVariantId, { name: string; brief: string }>;
  phone: {
    statusTag: string;
    lockTitle: string;
    pushApp: string;
    pushBody: string;
    tapHint: string;
    stackNote: (n: number) => string;
    fields: { app: string; location: string; device: string; ip: string; time: string; initiated: string };
    unknown: string;
    initiatedYes: string;
    initiatedNo: string;
    approve: string;
    deny: string;
    report: string;
    inertNote: string;
    matchTitle: string;
    matchInstruction: string;
    signInScreenTitle: string;
    signInScreenPrompt: string;
    noScreenNote: string;
    keypadLabel: string;
    entryLabel: string;
    clearEntry: string;
    matchYes: string;
    matchNo: string;
    matchNote: string;
  };
  decideLegend: string;
  actions: Record<MfaAction, string>;
  reveal: string;
  reset: string;
  computedTitle: string;
  computedNote: string;
  metrics: {
    count: string;
    locations: string;
    window: string;
    maxPerMinute: string;
    initiated: string;
    yes: string;
    no: string;
  };
  verdict: (chosen: MfaAction, correct: MfaAction) => string;
  classification: string;
  patternNames: Record<MfaPattern, string>;
  confidence: Record<MfaConfidence, string>;
  feedbackTitle: string;
  parts: [string, string, string, string, string, string];
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const mfaLabUi: Record<Language, MfaLabUi> = {
  it: {
    title: 'Richieste di approvazione MFA',
    summary:
      'Leggi richieste push sintetiche su un telefono, decidi se approvare e confronta con il motore. Nessun dato reale.',
    banner:
      'Dati sintetici: etichette di luogo illustrative e indirizzi di documentazione (RFC 5737). Nulla viene inviato a un servizio push reale né in rete.',
    briefing:
      'Sul tuo telefono arrivano richieste di approvazione MFA. La domanda chiave è una sola: hai avviato tu questo accesso in questo momento? Decidi prima di vedere la lettura del motore.',
    datasetLabel: 'Caso',
    variants: {
      expected: { name: 'Atteso', brief: 'Stai accedendo tu adesso: una richiesta che hai avviato.' },
      fatigue: { name: 'Raffica', brief: 'Molte richieste ravvicinate che non hai avviato.' },
      travel: { name: 'Luogo insolito', brief: 'Una richiesta da un luogo inatteso che non hai avviato.' },
      insufficient: { name: 'Dati insufficienti', brief: 'Una richiesta con pochissimo contesto.' }
    },
    phone: {
      statusTag: 'Simulazione',
      lockTitle: 'Autenticazione a due fattori',
      pushApp: 'Authenticator',
      pushBody: 'Approvi l’accesso a {app}?',
      tapHint: 'Tocca una richiesta per vederne i dettagli.',
      stackNote: (n) => `${n} richieste in arrivo`,
      fields: {
        app: 'Applicazione',
        location: 'Luogo',
        device: 'Dispositivo',
        ip: 'Indirizzo IP',
        time: 'Orario',
        initiated: 'Avviato da te'
      },
      unknown: 'non disponibile',
      initiatedYes: 'Sì: hai appena avviato questo accesso',
      initiatedNo: 'No: non risulta un accesso avviato da te',
      approve: 'Approva',
      deny: 'Rifiuta',
      report: 'Rifiuta e segnala',
      inertNote: 'In questa simulazione nessun pulsante approva o invia nulla davvero.',
      matchTitle: 'Corrispondenza numerica',
      matchInstruction: 'Per approvare, inserisci il numero mostrato nella schermata di accesso.',
      signInScreenTitle: 'Schermata di accesso',
      signInScreenPrompt: 'Inserisci questo numero nell’app:',
      noScreenNote:
        'Non hai avviato alcun accesso: nessuna schermata ti sta mostrando un numero da inserire. Senza il numero non puoi (e non devi) approvare.',
      keypadLabel: 'Tastierino',
      entryLabel: 'Numero inserito',
      clearEntry: 'Cancella',
      matchYes: 'Corrisponde al numero richiesto.',
      matchNo: 'Non corrisponde al numero richiesto.',
      matchNote:
        'La corrispondenza numerica impedisce l’approvazione «alla cieca»: puoi completarla solo se stai davvero guardando la schermata di accesso che mostra il numero.'
    },
    decideLegend: 'Qual è l’azione più sicura?',
    actions: {
      approve: 'Approva: l’ho avviato io',
      deny: 'Rifiuta',
      'deny-report': 'Rifiuta e segnala al supporto'
    },
    reveal: 'Confronta',
    reset: 'Azzera',
    computedTitle: 'Cosa legge il motore',
    computedNote: 'Calcolato dalle sole richieste mostrate; la classificazione è derivata e non dimostra l’intento.',
    metrics: {
      count: 'Richieste',
      locations: 'Luoghi distinti',
      window: 'Finestra (s)',
      maxPerMinute: 'Massimo al minuto',
      initiated: 'Avviata da te',
      yes: 'Sì',
      no: 'No'
    },
    verdict: (chosen, correct) =>
      chosen === correct
        ? 'La tua scelta coincide con l’azione più sicura.'
        : 'La tua scelta differisce dall’azione più sicura: rileggi le richieste e la spiegazione.',
    classification: 'Lettura del motore',
    patternNames: {
      expected: 'Accesso atteso avviato da te',
      'fatigue-like': 'Raffica di richieste (possibile MFA fatigue)',
      'unusual-location': 'Richiesta singola da luogo insolito',
      insufficient: 'Dati insufficienti per decidere'
    },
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
      'Provenienza: richieste simulate (dataset sintetico versione {version}); conteggi calcolati; classificazione derivata.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'MFA approval requests',
    summary:
      'Read synthetic push requests on a phone, decide whether to approve and compare with the engine. No real data.',
    banner:
      'Synthetic data: illustrative location labels and documentation addresses (RFC 5737). Nothing is sent to a real push service or over the network.',
    briefing:
      'MFA approval requests arrive on your phone. There is one key question: did you just start this sign-in yourself? Decide before you see the engine’s read.',
    datasetLabel: 'Case',
    variants: {
      expected: { name: 'Expected', brief: 'You are signing in right now: a request you started.' },
      fatigue: { name: 'Burst', brief: 'Many rapid requests you did not start.' },
      travel: { name: 'Unusual location', brief: 'A request from an unexpected place you did not start.' },
      insufficient: { name: 'Insufficient data', brief: 'A request with very little context.' }
    },
    phone: {
      statusTag: 'Simulation',
      lockTitle: 'Two-factor authentication',
      pushApp: 'Authenticator',
      pushBody: 'Approve the sign-in to {app}?',
      tapHint: 'Tap a request to see its details.',
      stackNote: (n) => `${n} incoming requests`,
      fields: {
        app: 'Application',
        location: 'Location',
        device: 'Device',
        ip: 'IP address',
        time: 'Time',
        initiated: 'Started by you'
      },
      unknown: 'not available',
      initiatedYes: 'Yes: you just started this sign-in',
      initiatedNo: 'No: there is no sign-in you started',
      approve: 'Approve',
      deny: 'Deny',
      report: 'Deny and report',
      inertNote: 'In this simulation no button really approves or sends anything.',
      matchTitle: 'Number matching',
      matchInstruction: 'To approve, enter the number shown on the sign-in screen.',
      signInScreenTitle: 'Sign-in screen',
      signInScreenPrompt: 'Enter this number in the app:',
      noScreenNote:
        'You did not start any sign-in: no screen is showing you a number to enter. Without the number you cannot (and should not) approve.',
      keypadLabel: 'Keypad',
      entryLabel: 'Entered number',
      clearEntry: 'Clear',
      matchYes: 'Matches the requested number.',
      matchNo: 'Does not match the requested number.',
      matchNote:
        'Number matching prevents a blind approval: you can only complete it if you are actually looking at the sign-in screen that shows the number.'
    },
    decideLegend: 'What is the safest action?',
    actions: {
      approve: 'Approve: I started it',
      deny: 'Deny',
      'deny-report': 'Deny and report to support'
    },
    reveal: 'Compare',
    reset: 'Reset',
    computedTitle: 'What the engine reads',
    computedNote: 'Computed from the requests shown only; the classification is derived and does not prove intent.',
    metrics: {
      count: 'Requests',
      locations: 'Distinct locations',
      window: 'Window (s)',
      maxPerMinute: 'Max per minute',
      initiated: 'Started by you',
      yes: 'Yes',
      no: 'No'
    },
    verdict: (chosen, correct) =>
      chosen === correct
        ? 'Your choice matches the safest action.'
        : 'Your choice differs from the safest action: reread the requests and the explanation.',
    classification: 'Engine read',
    patternNames: {
      expected: 'Expected sign-in you started',
      'fatigue-like': 'Burst of requests (possible MFA fatigue)',
      'unusual-location': 'Single request from an unusual location',
      insufficient: 'Not enough data to decide'
    },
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
      'Provenance: simulated requests (synthetic dataset version {version}); counts computed; classification derived.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: SSO failed sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed references on MFA fatigue / number matching. */
export const mfaReferences: readonly { label: string; url: string }[] = [
  {
    label: 'Microsoft Learn — How number matching works in MFA push notifications',
    url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-mfa-number-match'
  },
  {
    label: 'CISA — Implementing phishing-resistant MFA',
    url: 'https://www.cisa.gov/resources-tools/resources/implementing-phishing-resistant-mfa'
  },
  {
    label: 'MITRE ATT&CK — T1621 Multi-Factor Authentication Request Generation',
    url: 'https://attack.mitre.org/techniques/T1621/'
  }
];

type Parts = [string, string, string, string, string, string];

/** Pattern-specific prose with the engine's numbers interpolated. */
export function mfaFeedback(language: Language, a: MfaAnalysis): Parts {
  const it = language === 'it';
  const base = it
    ? `${a.count} richiesta/e da ${a.locations} luogo/luoghi distinti in ${a.windowSeconds} s; al massimo ${a.maxPerMinute} al minuto; avviata da te: ${a.anyUserInitiated ? 'sì' : 'no'}.`
    : `${a.count} request(s) from ${a.locations} distinct location(s) within ${a.windowSeconds} s; at most ${a.maxPerMinute} per minute; started by you: ${a.anyUserInitiated ? 'yes' : 'no'}.`;
  switch (a.pattern) {
    case 'expected':
      return it
        ? [
            base,
            'Una sola richiesta che coincide con un accesso che hai avviato: è lo scenario legittimo per cui esiste l’approvazione.',
            'Un’app che riprova in background; una seconda scheda che hai aperto tu; raramente, una coincidenza con un tentativo altrui nello stesso istante.',
            'Che l’app, il luogo e il dispositivo corrispondano a ciò che stai facendo; se usi il number matching, che il numero mostrato coincida.',
            'Approvare non “dimostra” che tutto sia sicuro: conferma solo che tu hai avviato questo accesso.',
            'Approva solo se corrisponde a ciò che stai facendo ora. Verifica successiva: nessuna nuova richiesta inattesa dopo l’accesso.'
          ]
        : [
            base,
            'A single request that matches a sign-in you started: this is the legitimate case approval exists for.',
            'An app retrying in the background; a second tab you opened; rarely, a coincidence with someone else’s attempt at the same moment.',
            'That the app, location and device match what you are doing; if you use number matching, that the shown number matches.',
            'Approving does not “prove” everything is safe: it only confirms that you started this sign-in.',
            'Approve only if it matches what you are doing now. Follow-up check: no new unexpected requests after the sign-in.'
          ];
    case 'fatigue-like':
      return it
        ? [
            base,
            'Molte richieste ravvicinate che non hai avviato sono la forma dell’MFA fatigue (o MFA bombing): l’attaccante ha la password e spera in un’approvazione per stanchezza o errore.',
            'Un servizio mal configurato che riprova in continuazione; più client con la stessa credenziale. È una forma, non una prova dell’attaccante.',
            'Da dove partono i tentativi, se la password è stata esposta, se è attivo il number matching, altri eventi sullo stesso account.',
            'Non si può dire chi sia né che l’account sia già compromesso: ma nessuna di queste richieste va approvata.',
            'Rifiuta tutte le richieste e segnala al supporto; cambia la password e abilita il number matching. Verifica successiva: le richieste cessano e nessun accesso riesce.'
          ]
        : [
            base,
            'Many rapid requests you did not start are the shape of MFA fatigue (or MFA bombing): the attacker has the password and hopes for an approval out of tiredness or by mistake.',
            'A misconfigured service retrying endlessly; several clients with the same credential. It is a shape, not proof of an attacker.',
            'Where the attempts originate, whether the password was exposed, whether number matching is on, other events on the same account.',
            'You cannot say who it is or that the account is already compromised: but none of these requests should be approved.',
            'Deny every request and report to support; change the password and enable number matching. Follow-up check: the requests stop and no sign-in succeeds.'
          ];
    case 'unusual-location':
      return it
        ? [
            base,
            'Una singola richiesta da un luogo inatteso che non hai avviato: merita cautela, ma il luogo da solo non prova un attacco.',
            'Una VPN o un nodo di uscita che cambia il luogo apparente; un viaggio; un servizio in cloud. Oppure qualcuno con la tua password.',
            'Se hai avviato tu un accesso ora, se stai usando una VPN, il dispositivo e l’app attesi, lo storico dei tuoi accessi.',
            'Non si conclude un attacco dal solo luogo, né si considera sicura la richiesta: semplicemente non l’hai avviata.',
            'Rifiuta e verifica tramite un canale noto prima di riprovare l’accesso tu stesso. Verifica successiva: nessuna richiesta che non hai avviato.'
          ]
        : [
            base,
            'A single request from an unexpected place you did not start: it deserves caution, but location alone does not prove an attack.',
            'A VPN or exit node that changes the apparent location; travel; a cloud service. Or someone with your password.',
            'Whether you started a sign-in now, whether you are on a VPN, the expected device and app, your sign-in history.',
            'You do not conclude an attack from location alone, nor treat the request as safe: you simply did not start it.',
            'Deny and verify through a known channel before you retry the sign-in yourself. Follow-up check: no requests you did not start.'
          ];
    default:
      return it
        ? [
            base,
            'Una richiesta con pochissimo contesto: non basta per una classificazione affidabile.',
            'Potrebbe essere legittima o malevola: senza luogo, dispositivo e l’informazione “l’ho avviato io” non si distingue.',
            'Luogo e dispositivo della richiesta, se corrisponde a un accesso avviato da te, altri eventi sull’account.',
            'Non si può né approvare con sicurezza né dichiarare un attacco: mancano le evidenze di base.',
            'Nel dubbio non approvare; raccogli contesto e verifica tramite un canale noto. Verifica successiva: il contesto chiarisce l’origine.'
          ]
        : [
            base,
            'A request with very little context: not enough for a reliable classification.',
            'It could be legitimate or malicious: without location, device and the “I started it” fact you cannot tell.',
            'The request’s location and device, whether it matches a sign-in you started, other events on the account.',
            'You can neither approve with confidence nor declare an attack: the basic evidence is missing.',
            'When in doubt do not approve; gather context and verify through a known channel. Follow-up check: context clarifies the origin.'
          ];
  }
}
