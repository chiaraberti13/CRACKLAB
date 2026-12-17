import type { Language } from '../store';
import type {
  CaAnalysis,
  CaControl,
  CaPolicyId,
  CaReason,
  DeviceState,
  LocationTrust,
  RiskLevel,
  SignInContext
} from './conditionalAccess';

/**
 * Bilingual copy for the conditional-access (zero-trust) lab. The outcome, decisive policy and
 * posture all come from the engine (`analyzeCA`); only the explanatory prose is fixed here. The
 * feedback has the six parts required by docs/SCENARIO_STANDARD.md. All data is synthetic.
 */

type Parts = [string, string, string, string, string, string];

export interface CaLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  tag: string;
  policiesTitle: string;
  policiesLegend: string;
  policies: Record<CaPolicyId, { name: string; grant: string; brief: string }>;
  enabledNone: string;
  whatIfTitle: string;
  whatIfBrief: string;
  signals: {
    risk: { legend: string; values: Record<RiskLevel, string> };
    device: { legend: string; values: Record<DeviceState, string> };
    location: { legend: string; values: Record<LocationTrust, string> };
  };
  run: string;
  reset: string;
  resultTitle: string;
  outcomes: Record<CaControl, string>;
  reasonNames: Record<CaReason, string>;
  verdictApplied: string;
  verdictNotApplied: string;
  verdictControl: Record<CaControl, string>;
  postureLabel: string;
  postureZeroTrust: string;
  postureWeak: string;
  feedbackTitle: string;
  parts: Parts;
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const caLabUi: Record<Language, CaLabUi> = {
  it: {
    title: 'Accesso condizionale: zero trust e strumento «What If»',
    summary:
      'Console di accesso condizionale sintetica: attiva le policy, poi simula un accesso con lo strumento «What If» e osserva perché la password corretta non basta se il contesto è rischioso.',
    banner:
      'Tutto è simulato: nessun accesso viene eseguito, nessun servizio reale è contattato, nessuna credenziale è memorizzata. Dati sintetici (host .example).',
    briefing:
      'Lo zero trust parte da «non fidarti mai, verifica sempre»: l’accesso non dipende solo dalla password, ma dai segnali del singolo accesso (rischio, dispositivo, posizione). Attiva una o più policy, poi usa lo strumento «What If» per simulare un accesso: le policy si combinano e sono richiesti tutti i controlli selezionati, quindi un blocco in qualsiasi policy applicabile blocca l’accesso.',
    tag: 'Simulazione',
    policiesTitle: 'Policy di accesso condizionale',
    policiesLegend: 'Policy attive (puoi attivarne più di una)',
    policies: {
      'mfa-all': {
        name: 'Richiedi MFA per tutti',
        grant: 'Concedi: richiedi MFA',
        brief: 'Ogni accesso richiede un secondo fattore, indipendentemente dal contesto.'
      },
      'risk-based': {
        name: 'Policy basata sul rischio',
        grant: 'Rischio basso: MFA · rischio alto: blocca',
        brief: 'Adatta il controllo al rischio dell’accesso: MFA se basso, blocco se alto.'
      },
      'compliant-device': {
        name: 'Richiedi dispositivo conforme',
        grant: 'Concedi: richiedi dispositivo conforme',
        brief: 'Un dispositivo non gestito/non conforme viene bloccato.'
      },
      'block-untrusted': {
        name: 'Blocca posizioni non attendibili',
        grant: 'Blocca: posizioni fuori dalle reti attendibili',
        brief: 'Un accesso da una rete non attendibile viene bloccato.'
      }
    },
    enabledNone: 'Nessuna policy attiva: vale solo la password (nessun controllo zero trust).',
    whatIfTitle: 'Strumento «What If»',
    whatIfBrief: 'Imposta i segnali del singolo accesso e simula il risultato delle policy attive.',
    signals: {
      risk: {
        legend: 'Rischio dell’accesso',
        values: { none: 'Nessuno', low: 'Basso', high: 'Alto' }
      },
      device: {
        legend: 'Stato del dispositivo',
        values: { compliant: 'Conforme (gestito)', unmanaged: 'Non gestito' }
      },
      location: {
        legend: 'Posizione di rete',
        values: { trusted: 'Rete attendibile', untrusted: 'Rete non attendibile' }
      }
    },
    run: 'Simula l’accesso (What If)',
    reset: 'Reimposta',
    resultTitle: 'Risultato della valutazione',
    outcomes: {
      allow: 'Accesso consentito',
      'require-mfa': 'Accesso consentito con MFA',
      block: 'Accesso bloccato'
    },
    reasonNames: {
      'no-policy': 'Nessuna policy applicata: conta solo la password.',
      'allow-verified': 'Le policy attive sono soddisfatte dal contesto: nessun controllo aggiuntivo richiesto.',
      'mfa-required': 'Almeno una policy richiede un secondo fattore per questo accesso.',
      'blocked-risk': 'La policy basata sul rischio blocca gli accessi ad alto rischio.',
      'blocked-device': 'La policy sul dispositivo blocca i dispositivi non gestiti.',
      'blocked-location': 'La policy sulla posizione blocca le reti non attendibili.'
    },
    verdictApplied: 'applicata',
    verdictNotApplied: 'non applicata',
    verdictControl: { allow: 'consente', 'require-mfa': 'richiede MFA', block: 'blocca' },
    postureLabel: 'Postura zero trust',
    postureZeroTrust:
      'L’accesso ad alto rischio da dispositivo non gestito e rete non attendibile è bloccato, mentre l’utente conforme entra.',
    postureWeak:
      'L’accesso nel caso peggiore (rischio alto, dispositivo non gestito, rete non attendibile) non è bloccato: la postura non è ancora zero trust.',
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
      'Provenienza: console simulata (dataset sintetico versione {version}); risultato derivato dalle policy attive e dai segnali impostati, non da un servizio reale.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'Conditional access: zero trust and the “What If” tool',
    summary:
      'Synthetic conditional-access console: turn policies on, then simulate a sign-in with the “What If” tool and see why the right password is not enough when the context is risky.',
    banner:
      'Everything is simulated: no sign-in is performed, no real service is contacted, no credential is stored. Synthetic data (.example hosts).',
    briefing:
      'Zero trust starts from “never trust, always verify”: access does not depend on the password alone but on the signals of each sign-in (risk, device, location). Turn on one or more policies, then use the “What If” tool to simulate a sign-in: policies are combined and all selected controls are required, so a block in any applicable policy blocks the sign-in.',
    tag: 'Simulation',
    policiesTitle: 'Conditional-access policies',
    policiesLegend: 'Active policies (you can enable more than one)',
    policies: {
      'mfa-all': {
        name: 'Require MFA for all users',
        grant: 'Grant: require MFA',
        brief: 'Every sign-in requires a second factor, regardless of context.'
      },
      'risk-based': {
        name: 'Risk-based policy',
        grant: 'Low risk: MFA · high risk: block',
        brief: 'Adapts the control to the sign-in risk: MFA if low, block if high.'
      },
      'compliant-device': {
        name: 'Require compliant device',
        grant: 'Grant: require compliant device',
        brief: 'An unmanaged / non-compliant device is blocked.'
      },
      'block-untrusted': {
        name: 'Block untrusted locations',
        grant: 'Block: locations outside trusted networks',
        brief: 'A sign-in from an untrusted network is blocked.'
      }
    },
    enabledNone: 'No policy active: only the password applies (no zero-trust control).',
    whatIfTitle: '“What If” tool',
    whatIfBrief: 'Set the signals of a single sign-in and simulate the result of the active policies.',
    signals: {
      risk: {
        legend: 'Sign-in risk',
        values: { none: 'None', low: 'Low', high: 'High' }
      },
      device: {
        legend: 'Device state',
        values: { compliant: 'Compliant (managed)', unmanaged: 'Unmanaged' }
      },
      location: {
        legend: 'Network location',
        values: { trusted: 'Trusted network', untrusted: 'Untrusted network' }
      }
    },
    run: 'Simulate sign-in (What If)',
    reset: 'Reset',
    resultTitle: 'Evaluation result',
    outcomes: {
      allow: 'Access granted',
      'require-mfa': 'Access granted with MFA',
      block: 'Access blocked'
    },
    reasonNames: {
      'no-policy': 'No policy applied: only the password counts.',
      'allow-verified': 'The active policies are satisfied by the context: no extra control required.',
      'mfa-required': 'At least one policy requires a second factor for this sign-in.',
      'blocked-risk': 'The risk-based policy blocks high-risk sign-ins.',
      'blocked-device': 'The device policy blocks unmanaged devices.',
      'blocked-location': 'The location policy blocks untrusted networks.'
    },
    verdictApplied: 'applied',
    verdictNotApplied: 'not applied',
    verdictControl: { allow: 'allows', 'require-mfa': 'requires MFA', block: 'blocks' },
    postureLabel: 'Zero-trust posture',
    postureZeroTrust:
      'A high-risk sign-in from an unmanaged device and untrusted network is blocked, while the compliant user still gets in.',
    postureWeak:
      'The worst-case sign-in (high risk, unmanaged device, untrusted network) is not blocked: the posture is not zero trust yet.',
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
      'Provenance: simulated console (synthetic dataset version {version}); result derived from the active policies and the signals you set, not from a real service.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: failed SSO sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed primary sources on zero trust and conditional access. */
export const caReferences: readonly { label: string; url: string }[] = [
  {
    label: 'NIST SP 800-207 — Zero Trust Architecture',
    url: 'https://csrc.nist.gov/pubs/sp/800/207/final'
  },
  {
    label: 'Microsoft Learn — Conditional Access: grant controls',
    url: 'https://learn.microsoft.com/entra/identity/conditional-access/concept-conditional-access-grant'
  },
  {
    label: 'Microsoft Learn — Conditional Access What If tool',
    url: 'https://learn.microsoft.com/entra/identity/conditional-access/what-if-tool'
  }
];

/** Six-part feedback, driven entirely by the engine's outcome and reason. */
export function caFeedback(language: Language, a: CaAnalysis, ctx: SignInContext): Parts {
  const it = language === 'it';
  const ui = caLabUi[language];
  const sig = it
    ? `Rischio ${ui.signals.risk.values[ctx.risk].toLowerCase()}, dispositivo ${ui.signals.device.values[ctx.device].toLowerCase()}, ${ui.signals.location.values[ctx.location].toLowerCase()}.`
    : `Risk ${ui.signals.risk.values[ctx.risk].toLowerCase()}, device ${ui.signals.device.values[ctx.device].toLowerCase()}, ${ui.signals.location.values[ctx.location].toLowerCase()}.`;
  const base = it
    ? `${sig} Esito: ${ui.outcomes[a.outcome].toLowerCase()}.`
    : `${sig} Outcome: ${ui.outcomes[a.outcome].toLowerCase()}.`;

  switch (a.reason) {
    case 'no-policy':
      return it
        ? [
            base,
            'Senza alcuna policy di accesso condizionale conta solo la password: chi la conosce entra, qualunque sia il contesto.',
            'Potrebbe sembrare che «l’account è protetto» perché la password è forte: la robustezza non valuta rischio, dispositivo o posizione.',
            'Da dove arriva l’accesso, se il dispositivo è gestito, se il rischio è stato calcolato: nessuno di questi segnali viene usato.',
            'Una password corretta non prova che l’accesso sia legittimo: è esattamente ciò che lo zero trust mette in discussione.',
            'Attiva almeno la policy basata sul rischio e quella sul dispositivo, poi ripeti il «What If» nel caso peggiore e osserva il blocco.'
          ]
        : [
            base,
            'With no conditional-access policy, only the password counts: whoever knows it gets in, whatever the context.',
            'It may look like “the account is protected” because the password is strong: strength does not evaluate risk, device or location.',
            'Where the sign-in comes from, whether the device is managed, whether risk was computed: none of these signals is used.',
            'A correct password does not prove the sign-in is legitimate: that is exactly what zero trust questions.',
            'Enable at least the risk-based and device policies, then re-run “What If” in the worst case and watch it block.'
          ];
    case 'allow-verified':
      return it
        ? [
            base,
            'Le policy attive sono state valutate e questo contesto le soddisfa senza bisogno di un controllo aggiuntivo: la verifica è avvenuta, l’accesso è a basso rischio.',
            'Non è «nessun controllo»: le policy hanno valutato i segnali e non hanno trovato condizioni che richiedano MFA o blocco.',
            'Se cambiasse un solo segnale (rischio, dispositivo, posizione) l’esito potrebbe cambiare: lo zero trust rivaluta ogni accesso.',
            'Un esito «consentito» qui non vuol dire che l’account è sicuro in ogni scenario: dipende dai segnali di questo accesso.',
            'Cambia un segnale alla volta nel «What If» e osserva quale policy entra in azione: così capisci cosa copre la tua postura.'
          ]
        : [
            base,
            'The active policies were evaluated and this context satisfies them without an extra control: verification happened, the sign-in is low-risk.',
            'This is not “no control”: the policies evaluated the signals and found no condition requiring MFA or a block.',
            'If a single signal changed (risk, device, location) the outcome could change: zero trust re-evaluates every sign-in.',
            'An “allowed” result here does not mean the account is safe in every scenario: it depends on this sign-in’s signals.',
            'Change one signal at a time in “What If” and watch which policy kicks in: that shows what your posture covers.'
          ];
    case 'mfa-required':
      return it
        ? [
            base,
            'Una policy attiva richiede un secondo fattore per questo accesso: la password da sola non basta, ma l’utente legittimo può completare l’MFA ed entrare.',
            'Richiedere MFA non è come bloccare: riduce il rischio di una password rubata, ma il tipo di fattore conta (un OTP è phishabile, una passkey no).',
            'Quale fattore MFA è configurato, se è resistente al phishing, se il rischio calcolato è affidabile.',
            'MFA non è protezione assoluta: senza un fattore resistente al phishing un proxy AiTM può comunque inoltrare un OTP.',
            'Affianca alla richiesta di MFA la policy sul dispositivo e sul rischio; nel lab Portale confronta i fattori MFA contro un attaccante.'
          ]
        : [
            base,
            'An active policy requires a second factor for this sign-in: the password alone is not enough, but the legitimate user can complete MFA and get in.',
            'Requiring MFA is not the same as blocking: it lowers the risk of a stolen password, but the factor type matters (an OTP is phishable, a passkey is not).',
            'Which MFA factor is configured, whether it is phishing-resistant, whether the computed risk is reliable.',
            'MFA is not absolute protection: without a phishing-resistant factor an AiTM proxy can still relay an OTP.',
            'Pair the MFA requirement with the device and risk policies; in the Access portal lab compare MFA factors against an attacker.'
          ];
    case 'blocked-risk':
    case 'blocked-device':
    case 'blocked-location':
      return it
        ? [
            base,
            `${ui.reasonNames[a.reason]} Il controllo più forte vince: basta una policy applicabile che blocchi perché l’accesso sia negato.`,
            'Un blocco può essere giusto (attaccante fermato) o un falso positivo (utente legittimo in viaggio o su un dispositivo nuovo): il contesto va letto.',
            'Se l’utente era davvero legittimo, se esiste un percorso alternativo conforme, se il segnale di rischio è un falso positivo.',
            'Un blocco non prova che ci fosse un attacco: prova solo che il contesto non soddisfaceva la policy.',
            'Verifica che l’utente legittimo abbia una via conforme (dispositivo gestito, rete attendibile, MFA) e simula il suo caso nel «What If».'
          ]
        : [
            base,
            `${ui.reasonNames[a.reason]} The strongest control wins: one applicable blocking policy is enough to deny access.`,
            'A block can be right (attacker stopped) or a false positive (a legitimate user travelling or on a new device): read the context.',
            'Whether the user was really legitimate, whether a compliant alternative path exists, whether the risk signal is a false positive.',
            'A block does not prove there was an attack: it only proves the context did not satisfy the policy.',
            'Make sure the legitimate user has a compliant path (managed device, trusted network, MFA) and simulate their case in “What If”.'
          ];
  }
}
