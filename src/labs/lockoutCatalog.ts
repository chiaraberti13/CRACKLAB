import type { Language } from '../store';
import type {
  AttackId,
  LockoutAnalysis,
  LockoutConfig,
  LockoutOutcome,
  LockoutPosture,
  LockoutReason
} from './lockout';

/**
 * Bilingual copy for the account-lockout-policy lab. The outcome, posture and whether the attacker
 * is stopped or a legitimate user harmed all come from the engine (`analyzeLockout`); only the
 * explanatory prose is fixed here. The feedback has the six parts required by
 * docs/SCENARIO_STANDARD.md. All data is synthetic.
 */

type Parts = [string, string, string, string, string, string];

export interface LockoutLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  tag: string;
  policyTitle: string;
  policyColumns: { setting: string; value: string };
  thresholdLabel: string;
  thresholdNever: string;
  thresholdUnit: string;
  durationLabel: string;
  resetLabel: string;
  minutesUnit: string;
  smartLabel: string;
  smartBrief: string;
  resetWarning: string;
  attackLegend: string;
  attacks: Record<AttackId, { name: string; brief: string }>;
  run: string;
  reset: string;
  resultTitle: string;
  outcomes: Record<LockoutOutcome, string>;
  reasonNames: Record<LockoutReason, string>;
  attackerStopped: string;
  attackerThrough: string;
  legitHarmed: string;
  legitSafe: string;
  postureTitle: string;
  postureBrute: string;
  postureSpray: string;
  postureUsable: string;
  postureYes: string;
  postureNo: string;
  feedbackTitle: string;
  parts: Parts;
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const lockoutLabUi: Record<Language, LockoutLabUi> = {
  it: {
    title: 'Policy di blocco account: soglia, durata e spraying',
    summary:
      'Editor sintetico della policy di blocco account: imposta soglia, durata e finestra di reset, scegli un profilo d’attacco e osserva quando il blocco scatta, quando è aggirato e quando colpisce un utente legittimo.',
    banner:
      'Tutto è simulato: nessuna autenticazione reale, nessun account reale, nessuna rete. Un solo account sintetico (host .example).',
    briefing:
      'Il blocco account ferma la forza bruta su un singolo account, ma un contatore per-account non vede il password spraying: un tentativo per account resta sotto la soglia. Imposta la policy, scegli l’attacco e confronta protezione e costo per l’utente legittimo (il blocco può diventare un disservizio).',
    tag: 'Simulazione',
    policyTitle: 'Policy di blocco account',
    policyColumns: { setting: 'Impostazione di sicurezza', value: 'Valore' },
    thresholdLabel: 'Soglia di blocco account',
    thresholdNever: 'L’account non si blocca mai',
    thresholdUnit: 'tentativi non validi',
    durationLabel: 'Durata del blocco account',
    resetLabel: 'Reimposta contatore blocco dopo',
    minutesUnit: 'minuti',
    smartLabel: 'Blocco intelligente/globale (correlazione tra account e posizioni)',
    smartBrief:
      'Un blocco intelligente correla i tentativi falliti tra account e posizioni, non un contatore isolato per account.',
    resetWarning:
      'Attenzione: la finestra di reset non dovrebbe superare la durata del blocco (vincolo della policy reale).',
    attackLegend: 'Profilo da simulare',
    attacks: {
      'brute-single': {
        name: 'Forza bruta su un account',
        brief: 'Molti tentativi (≈50) contro un solo account.'
      },
      spray: {
        name: 'Password spraying',
        brief: 'Un tentativo per account su molti account (≈120).'
      },
      legit: {
        name: 'Utente legittimo che sbaglia',
        brief: 'Un utente reale digita male la password 3 volte prima di indovinarla.'
      }
    },
    run: 'Simula',
    reset: 'Reimposta',
    resultTitle: 'Risultato della simulazione',
    outcomes: {
      locked: 'Account bloccato',
      evaded: 'Blocco aggirato',
      'not-triggered': 'Blocco non attivato',
      'false-lockout': 'Blocco di un utente legittimo',
      'mass-dos': 'Blocco di massa (disservizio)'
    },
    reasonNames: {
      'no-threshold': 'Con soglia 0 l’account non si blocca mai: la forza bruta può continuare.',
      'brute-locked': 'Dopo N tentativi falliti l’account si blocca: la forza bruta su un singolo account è fermata.',
      'spray-evades': 'Un tentativo per account resta sotto la soglia: il contatore per-account non scatta mai.',
      'smart-correlated': 'Il blocco intelligente correla i fallimenti tra account e posizioni e rileva lo spraying.',
      'spray-threshold-dos':
        'Con soglia 1 ogni account si blocca al primo errore: l’attaccante non entra ma blocchi l’intera directory.',
      'legit-locked': 'La soglia è così bassa da bloccare un utente legittimo che sbaglia qualche volta.',
      'legit-ok': 'La soglia lascia margine agli errori di battitura dell’utente legittimo.'
    },
    attackerStopped: 'Attaccante fermato',
    attackerThrough: 'Attaccante non fermato',
    legitHarmed: 'Utente legittimo danneggiato',
    legitSafe: 'Utente legittimo non danneggiato',
    postureTitle: 'Postura della policy',
    postureBrute: 'Ferma la forza bruta su un account',
    postureSpray: 'Rileva/ferma il password spraying',
    postureUsable: 'Non blocca un utente legittimo che sbaglia',
    postureYes: 'sì',
    postureNo: 'no',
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
      'Provenienza: editor di policy simulato (dataset sintetico versione {version}); risultato derivato dalla policy e dal profilo d’attacco, non da un sistema reale.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'Account-lockout policy: threshold, duration and spraying',
    summary:
      'Synthetic account-lockout policy editor: set the threshold, duration and reset window, pick an attack profile and see when the lockout fires, when it is evaded and when it hits a legitimate user.',
    banner:
      'Everything is simulated: no real authentication, no real account, no network. One synthetic account (.example host).',
    briefing:
      'Account lockout stops brute force against one account, but a per-account counter cannot see password spraying: one attempt per account stays under the threshold. Set the policy, pick an attack and compare protection against the cost to the legitimate user (lockout can become a denial of service).',
    tag: 'Simulation',
    policyTitle: 'Account Lockout Policy',
    policyColumns: { setting: 'Security setting', value: 'Value' },
    thresholdLabel: 'Account lockout threshold',
    thresholdNever: 'The account never locks',
    thresholdUnit: 'invalid attempts',
    durationLabel: 'Account lockout duration',
    resetLabel: 'Reset account lockout counter after',
    minutesUnit: 'minutes',
    smartLabel: 'Smart/global lockout (correlate across accounts and locations)',
    smartBrief:
      'A smart lockout correlates failed attempts across accounts and locations, not an isolated per-account counter.',
    resetWarning: 'Warning: the reset window should not exceed the lockout duration (a constraint of the real policy).',
    attackLegend: 'Profile to simulate',
    attacks: {
      'brute-single': {
        name: 'Brute force on one account',
        brief: 'Many attempts (≈50) against a single account.'
      },
      spray: {
        name: 'Password spraying',
        brief: 'One attempt per account across many accounts (≈120).'
      },
      legit: {
        name: 'Legitimate user mistyping',
        brief: 'A real user mistypes the password 3 times before getting it right.'
      }
    },
    run: 'Simulate',
    reset: 'Reset',
    resultTitle: 'Simulation result',
    outcomes: {
      locked: 'Account locked',
      evaded: 'Lockout evaded',
      'not-triggered': 'Lockout not triggered',
      'false-lockout': 'Legitimate user locked out',
      'mass-dos': 'Mass lockout (denial of service)'
    },
    reasonNames: {
      'no-threshold': 'With a threshold of 0 the account never locks: brute force can continue.',
      'brute-locked': 'After N failed attempts the account locks: single-account brute force is stopped.',
      'spray-evades': 'One attempt per account stays under the threshold: the per-account counter never fires.',
      'smart-correlated': 'The smart lockout correlates failures across accounts and locations and detects spraying.',
      'spray-threshold-dos':
        'With a threshold of 1 every account locks on its first error: the attacker is out but you lock the whole directory.',
      'legit-locked': 'The threshold is so low it locks out a legitimate user who mistypes a few times.',
      'legit-ok': 'The threshold leaves room for the legitimate user’s typos.'
    },
    attackerStopped: 'Attacker stopped',
    attackerThrough: 'Attacker not stopped',
    legitHarmed: 'Legitimate user harmed',
    legitSafe: 'Legitimate user unharmed',
    postureTitle: 'Policy posture',
    postureBrute: 'Stops single-account brute force',
    postureSpray: 'Detects/stops password spraying',
    postureUsable: 'Does not lock out a legitimate user who mistypes',
    postureYes: 'yes',
    postureNo: 'no',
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
      'Provenance: simulated policy editor (synthetic dataset version {version}); result derived from the policy and the attack profile, not from a real system.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: failed SSO sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed primary sources on lockout, throttling and smart lockout. */
export const lockoutReferences: readonly { label: string; url: string }[] = [
  {
    label: 'NIST SP 800-63B §5.2.2 — Rate Limiting (Throttling)',
    url: 'https://pages.nist.gov/800-63-3/sp800-63b.html#throttle'
  },
  {
    label: 'Microsoft Learn — Microsoft Entra smart lockout',
    url: 'https://learn.microsoft.com/entra/identity/authentication/howto-password-smart-lockout'
  },
  {
    label: 'Microsoft Learn — Account lockout policy (Windows)',
    url: 'https://learn.microsoft.com/windows/security/threat-protection/security-policy-settings/account-lockout-policy'
  }
];

/** Six-part feedback, driven entirely by the engine's outcome and reason. */
export function lockoutFeedback(
  language: Language,
  a: LockoutAnalysis,
  config: LockoutConfig,
  posture: LockoutPosture
): Parts {
  const it = language === 'it';
  const ui = lockoutLabUi[language];
  void posture;
  const base = it
    ? `Soglia ${config.threshold === 0 ? 'nessuna' : config.threshold}, blocco intelligente ${config.smart ? 'attivo' : 'disattivo'}. Esito: ${ui.outcomes[a.outcome].toLowerCase()}.`
    : `Threshold ${config.threshold === 0 ? 'none' : config.threshold}, smart lockout ${config.smart ? 'on' : 'off'}. Outcome: ${ui.outcomes[a.outcome].toLowerCase()}.`;

  switch (a.reason) {
    case 'brute-locked':
      return it
        ? [
            base,
            'Contro molti tentativi su un solo account, il contatore per-account raggiunge la soglia e blocca: la forza bruta classica è fermata.',
            'Sembra «il blocco risolve il problema», ma questo vale solo per l’attacco che concentra i tentativi su un account.',
            'Come si comporta la stessa policy contro il password spraying (un tentativo per account): cambialo nel profilo.',
            'Fermare la forza bruta su un account non prova che la policy fermi ogni attacco di indovinamento.',
            'Prova il profilo «Password spraying» con la stessa soglia e osserva che il blocco non scatta; poi valuta il blocco intelligente.'
          ]
        : [
            base,
            'Against many attempts on one account, the per-account counter reaches the threshold and locks: classic brute force is stopped.',
            'It feels like “lockout solves it”, but that holds only for the attack that concentrates attempts on one account.',
            'How the same policy behaves against password spraying (one attempt per account): switch the profile.',
            'Stopping single-account brute force does not prove the policy stops every guessing attack.',
            'Try the “Password spraying” profile with the same threshold and watch the lockout not fire; then consider smart lockout.'
          ];
    case 'spray-evades':
      return it
        ? [
            base,
            'Nel password spraying c’è un solo tentativo per account: nessun contatore per-account raggiunge la soglia, quindi il blocco non scatta e l’attacco passa inosservato.',
            'Si potrebbe concludere «abbiamo il blocco, siamo protetti»: il contatore locale non vede il segnale, che emerge solo correlando account diversi.',
            'Quanti account sono stati toccati dalla stessa sorgente, in quale finestra, se esiste correlazione lato SIEM o identity provider.',
            'L’assenza di blocchi non prova l’assenza di attacco: può solo significare che la soglia non è stata raggiunta.',
            'Attiva il blocco intelligente/globale e ripeti; nel lab SIEM correla gli stessi tentativi per sorgente.'
          ]
        : [
            base,
            'In password spraying there is one attempt per account: no per-account counter reaches the threshold, so the lockout never fires and the attack goes unnoticed.',
            'One might conclude “we have lockout, we’re protected”: the local counter cannot see the signal, which only appears by correlating different accounts.',
            'How many accounts the same source touched, in which window, whether correlation exists at the SIEM or identity provider.',
            'The absence of lockouts does not prove the absence of an attack: it may only mean the threshold was not reached.',
            'Turn on smart/global lockout and repeat; in the SIEM lab correlate the same attempts by source.'
          ];
    case 'smart-correlated':
      return it
        ? [
            base,
            'Il blocco intelligente correla i fallimenti tra account e posizioni, quindi vede il password spraying che un contatore per-account ignorerebbe.',
            'Non è «qualsiasi blocco funziona»: è la correlazione tra account a fare la differenza, non la soglia locale.',
            'Se il provider distingue posizioni familiari e non familiari, se ci sono falsi positivi per utenti in viaggio, la qualità dei segnali.',
            'Rilevare lo spraying non prova che l’accesso sia stato impedito ovunque: serve verificare esiti e account coinvolti.',
            'Mantieni il blocco intelligente e aggiungi rate limiting e MFA; verifica successiva: controlla i log di correlazione per sorgente.'
          ]
        : [
            base,
            'Smart lockout correlates failures across accounts and locations, so it sees the password spraying a per-account counter would miss.',
            'This is not “any lockout works”: it is the cross-account correlation that makes the difference, not the local threshold.',
            'Whether the provider distinguishes familiar and unfamiliar locations, whether travelling users cause false positives, the signal quality.',
            'Detecting spraying does not prove access was prevented everywhere: verify outcomes and the accounts involved.',
            'Keep smart lockout and add rate limiting and MFA; follow-up check: review the per-source correlation logs.'
          ];
    case 'no-threshold':
      return it
        ? [
            base,
            'Con soglia 0 l’account non si blocca mai: un attaccante può provare password in continuazione finché non riesce o non interviene un altro controllo.',
            'Potrebbe sembrare «massima usabilità, nessun blocco ingiusto»: ma senza alcun limite la forza bruta online non ha freni.',
            'Se esiste un rate limiting (throttling) altrove, un CAPTCHA, un ritardo crescente o liste di IP noti (tecniche suggerite da NIST).',
            'Nessun blocco non vuol dire nessun rischio: vuol dire solo che questo controllo è spento.',
            'Imposta una soglia ragionevole (o rate limiting ≤100 tentativi come da NIST §5.2.2) e riprova il profilo forza bruta.'
          ]
        : [
            base,
            'With a threshold of 0 the account never locks: an attacker can keep trying passwords until they succeed or another control intervenes.',
            'It may look like “maximum usability, no unfair lockouts”: but with no limit at all, online brute force is unchecked.',
            'Whether rate limiting (throttling) exists elsewhere, a CAPTCHA, an increasing delay or known-IP allowlists (techniques NIST suggests).',
            'No lockout does not mean no risk: it only means this control is off.',
            'Set a reasonable threshold (or rate limiting ≤100 attempts per NIST §5.2.2) and retry the brute-force profile.'
          ];
    case 'legit-locked':
      return it
        ? [
            base,
            'La soglia è così bassa che un utente legittimo che sbaglia qualche volta la password viene bloccato: è un falso positivo, non un attacco.',
            'Si potrebbe pensare «più bassa è la soglia, più siamo sicuri»: una soglia troppo bassa trasforma il controllo in un disservizio.',
            'Quante volte in media sbaglia un utente reale, se esistono reset self-service, quanto costa una chiamata all’help desk.',
            'Un blocco non prova che ci fosse un attacco: qui prova solo che la soglia è troppo stretta.',
            'Alza la soglia a un valore usabile (≈5–10, come lo smart lockout predefinito a 10) e ripeti i profili d’attacco.'
          ]
        : [
            base,
            'The threshold is so low that a legitimate user who mistypes a few times gets locked out: that is a false positive, not an attack.',
            'One might think “the lower the threshold, the safer we are”: too low a threshold turns the control into a denial of service.',
            'How often a real user mistypes on average, whether self-service reset exists, what a help-desk call costs.',
            'A lockout does not prove there was an attack: here it only proves the threshold is too tight.',
            'Raise the threshold to a usable value (≈5–10, like the default smart lockout of 10) and repeat the attack profiles.'
          ];
    case 'spray-threshold-dos':
      return it
        ? [
            base,
            'Con soglia 1 ogni account colpito dallo spraying si blocca al primo errore: l’attaccante non entra, ma l’intera directory finisce bloccata — un disservizio auto-inflitto.',
            'Sembra la difesa più dura possibile, ma «bloccare tutto» è esattamente l’effetto che un attaccante potrebbe voler provocare.',
            'Quanti account legittimi sarebbero colpiti, se esiste un reset rapido, se lo spraying mirava proprio a causare il disservizio.',
            'Fermare l’attaccante non vuol dire aver protetto il servizio: qui il rimedio è peggiore del male.',
            'Usa una soglia usabile con blocco intelligente e rate limiting invece di una soglia di 1; verifica l’impatto sugli utenti legittimi.'
          ]
        : [
            base,
            'With a threshold of 1 every account hit by spraying locks on its first error: the attacker does not get in, but the whole directory ends up locked — a self-inflicted outage.',
            'It looks like the hardest possible defense, but “lock everything” is exactly the effect an attacker might want to cause.',
            'How many legitimate accounts would be hit, whether a fast reset exists, whether the spraying aimed to cause the outage.',
            'Stopping the attacker does not mean you protected the service: here the cure is worse than the disease.',
            'Use a usable threshold with smart lockout and rate limiting instead of a threshold of 1; verify the impact on legitimate users.'
          ];
    case 'legit-ok':
      return it
        ? [
            base,
            'La soglia lascia margine agli errori di battitura: l’utente legittimo che sbaglia qualche volta non viene bloccato.',
            'Una buona usabilità non dice però nulla, da sola, sulla resistenza agli attacchi: va verificata separatamente.',
            'Come si comporta questa stessa soglia contro la forza bruta e contro lo spraying: prova gli altri profili.',
            'Non bloccare l’utente legittimo non prova che la policy fermi un attaccante.',
            'Verifica i profili «Forza bruta» e «Password spraying» con questa soglia e valuta se aggiungere blocco intelligente e MFA.'
          ]
        : [
            base,
            'The threshold leaves room for typos: a legitimate user who mistypes a few times is not locked out.',
            'Good usability alone says nothing about attack resistance: that must be checked separately.',
            'How this same threshold behaves against brute force and against spraying: try the other profiles.',
            'Not locking out the legitimate user does not prove the policy stops an attacker.',
            'Check the “Brute force” and “Password spraying” profiles with this threshold and consider adding smart lockout and MFA.'
          ];
  }
}
