import type { Language } from '../store';
import type {
  ActorId,
  FactorId,
  PortalAnalysis,
  PortalConfig,
  PortalOutcome,
  PortalReason,
  RecoveryId
} from './accessPortal';

/**
 * Bilingual copy for the access-portal lab. The outcome, reason and posture come from the engine
 * (`analyzePortal`); only the explanatory prose is fixed here. The feedback has the six parts
 * required by docs/SCENARIO_STANDARD.md. All data is synthetic and inert.
 */

type Parts = [string, string, string, string, string, string];

export interface PortalLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  config: {
    factorLegend: string;
    recoveryLegend: string;
    actorLegend: string;
    factors: Record<FactorId, { name: string; brief: string }>;
    recoveries: Record<RecoveryId, { name: string; brief: string }>;
    actors: Record<ActorId, { name: string; brief: string }>;
  };
  portal: {
    tag: string;
    addressLabel: string;
    signInTitle: string;
    emailLabel: string;
    passwordLabel: string;
    passwordInert: string;
    continueBtn: string;
    challengeTitle: Record<FactorId, string>;
    challengeBody: Record<FactorId, string>;
  };
  run: string;
  reset: string;
  resultTitle: string;
  outcomes: Record<PortalOutcome, string>;
  reasonNames: Record<PortalReason, string>;
  postureLabel: string;
  postureSecure: string;
  postureWeak: string;
  session: {
    title: string;
    device: string;
    deviceValue: string;
    location: string;
    locationValue: string;
    signedInAt: string;
    signedInAtValue: string;
    expires: string;
    expiresValue: string;
    logout: string;
    endedNote: string;
  };
  feedbackTitle: string;
  parts: Parts;
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const portalLabUi: Record<Language, PortalLabUi> = {
  it: {
    title: 'Portale di accesso: fattori e resistenza al phishing',
    summary:
      'Portale di accesso sintetico: configura i fattori e il recupero dell’account, scegli chi tenta l’accesso e osserva perché un fattore resiste al phishing e un altro no.',
    banner:
      'Tutto è simulato: nessuna password viene inviata, nessun servizio reale è contattato e nessuna credenziale è memorizzata. Dati sintetici (host .example).',
    briefing:
      'La stessa password rubata non ha lo stesso effetto su tutti i fattori. Imposta il secondo fattore e il percorso di recupero dell’account, poi confronta l’accesso dell’utente legittimo con quello di un attaccante che usa un proxy di phishing (adversary-in-the-middle) e possiede già la password.',
    config: {
      factorLegend: 'Secondo fattore richiesto dall’account',
      recoveryLegend: 'Percorso di recupero dell’account',
      actorLegend: 'Chi tenta l’accesso',
      factors: {
        password: { name: 'Solo password', brief: 'Nessun secondo fattore: la password è l’unico ostacolo.' },
        sms: { name: 'Codice via SMS', brief: 'OTP di 6 cifre inviato via SMS. Un codice usa-e-getta.' },
        totp: { name: 'App TOTP', brief: 'Codice a tempo da un’app di autenticazione.' },
        push: { name: 'Notifica push', brief: 'Approvazione con un tocco sul telefono.' },
        passkey: { name: 'Passkey (WebAuthn)', brief: 'Chiave crittografica legata all’origine del sito.' }
      },
      recoveries: {
        none: { name: 'Nessuno', brief: 'Nessun recupero self-service.' },
        'email-link': { name: 'Link via email', brief: 'Reimpostazione con un link inviato all’email.' },
        'sms-code': { name: 'Codice via SMS', brief: 'Reimpostazione con un codice via SMS.' },
        'passkey-only': { name: 'Solo passkey', brief: 'Il recupero richiede anch’esso una passkey.' }
      },
      actors: {
        legit: { name: 'Utente legittimo', brief: 'La persona titolare dell’account, con il proprio fattore.' },
        phisher: {
          name: 'Attaccante (proxy di phishing)',
          brief: 'Ha già la password e inoltra in tempo reale la sessione della vittima (AiTM).'
        }
      }
    },
    portal: {
      tag: 'Simulazione',
      addressLabel: 'Indirizzo',
      signInTitle: 'Accedi a Northwind',
      emailLabel: 'Indirizzo email',
      passwordLabel: 'Password',
      passwordInert: 'Campo dimostrativo: non digitare una password reale; nulla viene inviato.',
      continueBtn: 'Continua',
      challengeTitle: {
        password: 'Verifica della password',
        sms: 'Verifica in due passaggi — SMS',
        totp: 'Verifica in due passaggi — app',
        push: 'Approva sul tuo telefono',
        passkey: 'Usa la tua passkey'
      },
      challengeBody: {
        password: 'Il servizio controlla solo la password: non c’è un secondo passaggio.',
        sms: 'Inserisci il codice di 6 cifre inviato al numero che termina con ••37.',
        totp: 'Inserisci il codice di 6 cifre mostrato dalla tua app di autenticazione.',
        push: 'Abbiamo inviato una richiesta al telefono. Tocca «Approva» — numero 42.',
        passkey: 'Conferma con impronta, volto o chiave di sicurezza per questo sito.'
      }
    },
    run: 'Avvia l’accesso',
    reset: 'Reimposta',
    resultTitle: 'Esito dell’accesso',
    outcomes: {
      granted: 'Accesso consentito',
      blocked: 'Accesso bloccato',
      'fatigue-risk': 'Esito incerto: dipende dall’utente'
    },
    reasonNames: {
      'legit-ok': 'L’utente legittimo completa il proprio fattore.',
      'password-breached': 'Con la sola password, chi la conosce entra: nessun secondo ostacolo.',
      'otp-relayed': 'Il codice usa-e-getta viene inoltrato dal proxy in tempo reale: è phishabile.',
      'push-fatigue': 'La push semplice può essere approvata per errore o per stanchezza (MFA fatigue).',
      'passkey-origin-bound': 'La passkey è legata all’origine del sito: la firma del proxy non è valida.',
      'recovery-weakens': 'Il recupero debole aggira la passkey: il phisher reimposta l’accesso.'
    },
    postureLabel: 'Postura dell’account',
    postureSecure: 'Un attaccante con la password e un proxy di phishing viene bloccato.',
    postureWeak: 'Un attaccante con la password e un proxy di phishing può entrare o indurre l’utente a farlo entrare.',
    session: {
      title: 'Sessione attiva',
      device: 'Dispositivo',
      deviceValue: 'Chrome · Windows (sintetico)',
      location: 'Posizione',
      locationValue: 'Milano, IT · 203.0.113.24 (sintetico)',
      signedInAt: 'Accesso eseguito',
      signedInAtValue: '2026-02-11 09:05 UTC',
      expires: 'Scadenza sessione',
      expiresValue: '2026-02-11 17:05 UTC (8 ore)',
      logout: 'Esci',
      endedNote:
        'Sessione terminata: il token di sessione è stato revocato. Un nuovo accesso richiede di nuovo i fattori.'
    },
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
      'Provenienza: portale simulato (dataset sintetico versione {version}); esito derivato dalla configurazione dei fattori e dal modello di attaccante, non da un servizio reale.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'Access portal: factors and phishing resistance',
    summary:
      'Synthetic sign-in portal: configure the account factors and recovery, choose who attempts the sign-in and see why one factor resists phishing and another does not.',
    banner:
      'Everything is simulated: no password is submitted, no real service is contacted and no credential is stored. Synthetic data (.example hosts).',
    briefing:
      'The same stolen password does not have the same effect on every factor. Set the account’s second factor and recovery path, then compare the legitimate user’s sign-in with an attacker who uses a phishing proxy (adversary-in-the-middle) and already holds the password.',
    config: {
      factorLegend: 'Second factor required by the account',
      recoveryLegend: 'Account-recovery path',
      actorLegend: 'Who attempts the sign-in',
      factors: {
        password: { name: 'Password only', brief: 'No second factor: the password is the only obstacle.' },
        sms: { name: 'SMS code', brief: 'A 6-digit one-time code sent by SMS.' },
        totp: { name: 'Authenticator (TOTP)', brief: 'A time-based code from an authenticator app.' },
        push: { name: 'Push notification', brief: 'One-tap approval on the phone.' },
        passkey: { name: 'Passkey (WebAuthn)', brief: 'A cryptographic key bound to the site’s origin.' }
      },
      recoveries: {
        none: { name: 'None', brief: 'No self-service recovery.' },
        'email-link': { name: 'Email link', brief: 'Reset through a link sent to the email address.' },
        'sms-code': { name: 'SMS code', brief: 'Reset through a code sent by SMS.' },
        'passkey-only': { name: 'Passkey only', brief: 'Recovery also requires a passkey.' }
      },
      actors: {
        legit: { name: 'Legitimate user', brief: 'The account owner, with their own factor.' },
        phisher: {
          name: 'Attacker (phishing proxy)',
          brief: 'Already has the password and relays the victim’s live session (AiTM).'
        }
      }
    },
    portal: {
      tag: 'Simulation',
      addressLabel: 'Address',
      signInTitle: 'Sign in to Northwind',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      passwordInert: 'Demonstration field: do not type a real password; nothing is submitted.',
      continueBtn: 'Continue',
      challengeTitle: {
        password: 'Password check',
        sms: 'Two-step verification — SMS',
        totp: 'Two-step verification — app',
        push: 'Approve on your phone',
        passkey: 'Use your passkey'
      },
      challengeBody: {
        password: 'The service checks only the password: there is no second step.',
        sms: 'Enter the 6-digit code sent to the number ending ••37.',
        totp: 'Enter the 6-digit code shown by your authenticator app.',
        push: 'We sent a request to the phone. Tap “Approve” — number 42.',
        passkey: 'Confirm with fingerprint, face or a security key for this site.'
      }
    },
    run: 'Start the sign-in',
    reset: 'Reset',
    resultTitle: 'Sign-in outcome',
    outcomes: {
      granted: 'Access granted',
      blocked: 'Access blocked',
      'fatigue-risk': 'Uncertain outcome: depends on the user'
    },
    reasonNames: {
      'legit-ok': 'The legitimate user completes their own factor.',
      'password-breached': 'With the password alone, whoever knows it gets in: no second obstacle.',
      'otp-relayed': 'The one-time code is relayed by the proxy in real time: it is phishable.',
      'push-fatigue': 'A simple push can be approved by mistake or fatigue (MFA fatigue).',
      'passkey-origin-bound': 'The passkey is bound to the site’s origin: the proxy’s signature is invalid.',
      'recovery-weakens': 'Weak recovery bypasses the passkey: the phisher resets the sign-in.'
    },
    postureLabel: 'Account posture',
    postureSecure: 'An attacker with the password and a phishing proxy is blocked.',
    postureWeak:
      'An attacker with the password and a phishing proxy can get in, or lure the user into letting them in.',
    session: {
      title: 'Active session',
      device: 'Device',
      deviceValue: 'Chrome · Windows (synthetic)',
      location: 'Location',
      locationValue: 'Milan, IT · 203.0.113.24 (synthetic)',
      signedInAt: 'Signed in',
      signedInAtValue: '2026-02-11 09:05 UTC',
      expires: 'Session expiry',
      expiresValue: '2026-02-11 17:05 UTC (8 hours)',
      logout: 'Sign out',
      endedNote: 'Session ended: the session token was revoked. A new sign-in requires the factors again.'
    },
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
      'Provenance: simulated portal (synthetic dataset version {version}); outcome derived from the factor configuration and the attacker model, not from a real service.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: failed SSO sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed primary sources on phishing-resistant authentication and WebAuthn. */
export const portalReferences: readonly { label: string; url: string }[] = [
  {
    label: 'CISA — Implementing Phishing-Resistant MFA (fact sheet)',
    url: 'https://www.cisa.gov/resources-tools/resources/implementing-phishing-resistant-mfa'
  },
  {
    label: 'NIST SP 800-63B — Authenticator Assurance Levels',
    url: 'https://pages.nist.gov/800-63-3/sp800-63b.html'
  },
  {
    label: 'W3C — Web Authentication (WebAuthn) Level 2',
    url: 'https://www.w3.org/TR/webauthn-2/'
  }
];

/** Six-part feedback, driven entirely by the engine's outcome and reason. */
export function portalFeedback(language: Language, a: PortalAnalysis, config: PortalConfig): Parts {
  const it = language === 'it';
  const ui = portalLabUi[language];
  const factor = ui.config.factors[config.secondFactor].name;
  const recovery = ui.config.recoveries[config.recovery].name;
  const base = it
    ? `Secondo fattore: ${factor}; recupero: ${recovery}. Esito del portale: ${ui.outcomes[a.outcome].toLowerCase()}.`
    : `Second factor: ${factor}; recovery: ${recovery}. Portal outcome: ${ui.outcomes[a.outcome].toLowerCase()}.`;

  switch (a.reason) {
    case 'legit-ok':
      return it
        ? [
            base,
            'L’utente legittimo completa il proprio fattore e il portale concede l’accesso: è il comportamento atteso.',
            'Un attaccante potrebbe comunque tentare: l’esito per l’utente legittimo non dice nulla sulla resistenza al phishing.',
            'Come si comporta lo stesso account contro un attaccante con la password: cambia «chi tenta l’accesso» per scoprirlo.',
            'Un accesso riuscito dell’utente non prova che l’account sia resistente al phishing.',
            'Prova ora lo scenario dell’attaccante con lo stesso fattore: la postura si valuta sul caso peggiore, non sul caso felice.'
          ]
        : [
            base,
            'The legitimate user completes their factor and the portal grants access: this is the expected behavior.',
            'An attacker might still try: the legitimate user’s outcome says nothing about phishing resistance.',
            'How the same account behaves against an attacker who has the password: switch “who attempts the sign-in” to find out.',
            'A successful user sign-in does not prove the account resists phishing.',
            'Now try the attacker scenario with the same factor: posture is judged on the worst case, not the happy path.'
          ];
    case 'password-breached':
      return it
        ? [
            base,
            'Con la sola password, chiunque la conosca entra. Una password rubata (data breach, phishing, riuso) è sufficiente.',
            'La password poteva essere forte: la robustezza non protegge una password già nota all’attaccante.',
            'Da dove arriva la password dell’attaccante (breach, riuso, phishing) e se esistono accessi anomali precedenti.',
            'Una password lunga e complessa non è una difesa se è già stata esposta: l’entropia conta solo finché resta segreta.',
            'Aggiungi un secondo fattore e confronta: nota quali fattori fermano l’attaccante e quali no. Verifica successiva: controlla gli accessi recenti dell’account.'
          ]
        : [
            base,
            'With the password alone, anyone who knows it gets in. A stolen password (data breach, phishing, reuse) is enough.',
            'The password might have been strong: strength does not protect a password the attacker already knows.',
            'Where the attacker’s password came from (breach, reuse, phishing) and whether earlier anomalous sign-ins exist.',
            'A long, complex password is no defense once it is exposed: entropy matters only while it stays secret.',
            'Add a second factor and compare: note which factors stop the attacker and which do not. Follow-up check: review the account’s recent sign-ins.'
          ];
    case 'otp-relayed':
      return it
        ? [
            base,
            'Il codice usa-e-getta (SMS o TOTP) è un passo avanti rispetto alla sola password, ma un proxy di phishing lo chiede alla vittima e lo inoltra al sito reale in tempo reale.',
            'Sembra «MFA, quindi sono al sicuro»: in realtà SMS e TOTP non legano il codice al sito, quindi sono phishabili.',
            'Se l’utente ha notato l’URL falso, se il codice è arrivato in un momento inatteso, i log del provider di identità.',
            'Attivare un secondo fattore non rende l’account automaticamente resistente al phishing: dipende dal tipo di fattore.',
            'Passa a una passkey (WebAuthn): è legata all’origine e non può essere inoltrata. Verifica successiva: confronta l’esito con il fattore passkey.'
          ]
        : [
            base,
            'A one-time code (SMS or TOTP) is a step up from the password alone, but a phishing proxy asks the victim for it and relays it to the real site in real time.',
            'It feels like “MFA, so I’m safe”: in fact SMS and TOTP do not bind the code to the site, so they are phishable.',
            'Whether the user noticed the fake URL, whether the code arrived at an unexpected moment, the identity provider’s logs.',
            'Turning on a second factor does not automatically make the account phishing-resistant: it depends on the factor type.',
            'Switch to a passkey (WebAuthn): it is origin-bound and cannot be relayed. Follow-up check: compare the outcome with the passkey factor.'
          ];
    case 'push-fatigue':
      return it
        ? [
            base,
            'La push semplice chiede solo «Approva/Rifiuta». Un attaccante con la password innesca la richiesta e spera che l’utente la approvi per abitudine o per stanchezza (MFA fatigue / push bombing).',
            'La push sembra più comoda e sicura dell’OTP, ma senza number matching non lega l’approvazione al tentativo reale.',
            'Se l’utente si aspettava quella richiesta, quante richieste sono arrivate, se è attivo il number matching.',
            'L’approvazione non prova che a chiedere l’accesso sia stato l’utente: prova solo che qualcuno ha toccato «Approva».',
            'Abilita il number matching o, meglio, una passkey. Verifica successiva: confronta l’esito con SMS/TOTP e con la passkey.'
          ]
        : [
            base,
            'A simple push asks only “Approve/Deny”. An attacker with the password triggers the prompt and hopes the user approves out of habit or fatigue (MFA fatigue / push bombing).',
            'Push feels more convenient and safer than an OTP, but without number matching it does not bind the approval to the real attempt.',
            'Whether the user expected the prompt, how many prompts arrived, whether number matching is on.',
            'An approval does not prove the user requested the sign-in: it only proves someone tapped “Approve”.',
            'Enable number matching or, better, a passkey. Follow-up check: compare the outcome with SMS/TOTP and with the passkey.'
          ];
    case 'passkey-origin-bound':
      return it
        ? [
            base,
            'La passkey (WebAuthn) firma una sfida legata all’origine del sito reale. Il proxy di phishing vive su un’altra origine, quindi la firma non è valida e l’accesso è bloccato.',
            'Si potrebbe pensare che «basta una qualsiasi MFA»: qui è la proprietà specifica della passkey (binding all’origine) a fare la differenza, non il semplice avere un secondo fattore.',
            'Se esiste un percorso di recupero più debole, se il dispositivo con la passkey è protetto, se la passkey è sincronizzata o legata al dispositivo.',
            'Resistente al phishing non vuol dire invulnerabile: furto del dispositivo sbloccato o recupero debole restano rischi.',
            'Mantieni il recupero forte (prova «Link via email» o «Codice via SMS» per vedere come indebolisce la postura). Verifica successiva: controlla che tutti i percorsi di accesso usino la passkey.'
          ]
        : [
            base,
            'The passkey (WebAuthn) signs a challenge bound to the real site’s origin. The phishing proxy lives on a different origin, so the signature is invalid and access is blocked.',
            'One might think “any MFA will do”: here it is the passkey’s specific property (origin binding) that makes the difference, not merely having a second factor.',
            'Whether a weaker recovery path exists, whether the device holding the passkey is protected, whether the passkey is synced or device-bound.',
            'Phishing-resistant does not mean invulnerable: theft of an unlocked device or weak recovery remain risks.',
            'Keep recovery strong (try “Email link” or “SMS code” to see how it weakens posture). Follow-up check: make sure every sign-in path uses the passkey.'
          ];
    case 'recovery-weakens':
      return it
        ? [
            base,
            'Il fattore primario è una passkey resistente al phishing, ma il recupero dell’account usa un canale phishabile (link via email o codice via SMS). L’attaccante ignora la passkey e passa dal recupero.',
            'Sembra protetto perché «ho la passkey»: la catena è forte quanto il suo anello più debole, e il recupero è un anello.',
            'Come è protetta la casella email o il numero di telefono usati per il recupero, se il recupero richiede verifiche aggiuntive.',
            'Avere una passkey non basta se esiste una scorciatoia di recupero più debole che la aggira.',
            'Porta il recupero allo stesso livello del fattore primario (prova «Solo passkey» o «Nessuno»). Verifica successiva: ripeti con un recupero forte e osserva il blocco.'
          ]
        : [
            base,
            'The primary factor is a phishing-resistant passkey, but account recovery uses a phishable channel (email link or SMS code). The attacker ignores the passkey and goes through recovery.',
            'It feels protected because “I have a passkey”: the chain is only as strong as its weakest link, and recovery is a link.',
            'How the recovery email box or phone number is protected, whether recovery requires extra verification.',
            'Having a passkey is not enough if a weaker recovery shortcut bypasses it.',
            'Bring recovery to the same level as the primary factor (try “Passkey only” or “None”). Follow-up check: repeat with strong recovery and watch it block.'
          ];
  }
}
