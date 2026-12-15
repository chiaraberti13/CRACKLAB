import type { Language } from '../store';
import type { FedAnalysis, FedCheck, FedDecision, FedReason, FedVariantId } from './federation';

/**
 * Bilingual copy for the federated sign-in (SSO) lab. Numbers and claim values come from the
 * engine (`analyzeFederation` / `fedClaims`); only the explanatory prose is fixed. The feedback
 * has the six parts required by docs/SCENARIO_STANDARD.md.
 */

export interface FedLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  datasetLabel: string;
  variants: Record<FedVariantId, { name: string; brief: string }>;
  browser: {
    tag: string;
    addressLabel: string;
    flowNote: string;
    tokenTitle: string;
    encodedTitle: string;
    encodedNote: string;
    headerTitle: string;
    payloadTitle: string;
    signatureTitle: string;
    claimsTitle: string;
    sigValid: string;
    sigInvalid: string;
    claimNames: { iss: string; aud: string; sub: string; iat: string; exp: string; jti: string; alg: string };
  };
  context: { expected: string; trusted: string; seen: string };
  decideLegend: string;
  decisions: Record<FedDecision, string>;
  reveal: string;
  reset: string;
  checksTitle: string;
  checkNames: Record<FedCheck['id'], string>;
  checkPass: string;
  checkFail: string;
  verdict: (chosen: FedDecision, correct: FedDecision) => string;
  classification: string;
  reasonNames: Record<FedReason, string>;
  feedbackTitle: string;
  parts: [string, string, string, string, string, string];
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const fedLabUi: Record<Language, FedLabUi> = {
  it: {
    title: 'Ispezione accesso federato (SSO)',
    summary:
      'Un servizio riceve un token di identità da un Identity Provider. Leggi le claim nell’ispettore del browser, decidi se accettarlo e confronta con il motore. Nessun dato reale.',
    banner:
      'Dati sintetici: emittenti e audience su domini .example, utenti @example.com, firme illustrative. Nessun IdP contattato, nessuna crittografia reale verificata, nessuna rete.',
    briefing:
      'Nell’accesso federato (SSO) un Identity Provider (IdP) emette un token che il servizio (relying party) deve validare prima di fidarsi. La domanda chiave: questo token è stato emesso dall’IdP di cui ti fidi, per QUESTO servizio, ancora valido, firmato e non già usato? Decidi prima di vedere i controlli del motore.',
    datasetLabel: 'Caso',
    variants: {
      valid: { name: 'Valido', brief: 'Emittente fidato, audience giusta, in corso di validità, firmato, id nuovo.' },
      audience: { name: 'Audience errata', brief: 'Token destinato a un altro servizio.' },
      expired: { name: 'Scaduto', brief: 'Il token è già scaduto rispetto all’orologio del servizio.' },
      unsigned: { name: 'Non firmato', brief: 'alg=none: nessuna firma da verificare.' },
      replay: { name: 'Replay', brief: 'Un token con un id già consumato in questa sessione.' },
      issuer: { name: 'Emittente non fidato', brief: 'Emesso da un IdP con cui il servizio non è federato.' }
    },
    browser: {
      tag: 'Simulazione',
      addressLabel: 'Reindirizzamento SSO',
      flowNote: 'Flusso: il servizio ha rimandato all’IdP e ha ricevuto in risposta questo token.',
      tokenTitle: 'Token di identità ricevuto',
      encodedTitle: 'Token codificato',
      encodedNote: 'Tre parti separate da un punto: header.payload.firma (codifica illustrativa, non una firma reale).',
      headerTitle: 'Header',
      payloadTitle: 'Payload',
      signatureTitle: 'Firma',
      claimsTitle: 'Claim decodificate',
      sigValid: 'firma: verificata rispetto alla chiave pubblicata dell’IdP',
      sigInvalid: 'firma: assente o non verificabile',
      claimNames: {
        iss: 'iss (emittente)',
        aud: 'aud (destinatario)',
        sub: 'sub (soggetto)',
        iat: 'iat (emesso il)',
        exp: 'exp (scade il)',
        jti: 'jti (id token)',
        alg: 'alg (algoritmo)'
      }
    },
    context: {
      expected: 'Audience attesa dal servizio',
      trusted: 'Emittente fidato',
      seen: 'Id token già consumati'
    },
    decideLegend: 'Il servizio deve accettare questo token?',
    decisions: { accept: 'Accetta l’accesso', reject: 'Rifiuta' },
    reveal: 'Confronta',
    reset: 'Azzera',
    checksTitle: 'Controlli del servizio',
    checkNames: {
      issuer: 'Emittente fidato',
      audience: 'Audience corrispondente',
      expiry: 'Entro la scadenza',
      signature: 'Firma valida',
      replay: 'Id non già usato'
    },
    checkPass: 'superato',
    checkFail: 'fallito',
    verdict: (chosen, correct) =>
      chosen === correct
        ? 'La tua decisione coincide con quella corretta del servizio.'
        : 'La tua decisione differisce da quella corretta: rileggi le claim e i controlli.',
    classification: 'Lettura del motore',
    reasonNames: {
      ok: 'Token valido: tutti i controlli superati',
      'untrusted-issuer': 'Emittente non fidato (iss non è l’IdP federato)',
      'wrong-audience': 'Audience errata (token destinato a un altro servizio)',
      expired: 'Token scaduto',
      unsigned: 'Token non firmato (alg=none)',
      'bad-signature': 'Firma non verificabile',
      replay: 'Replay: id token già consumato'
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
      'Provenienza: token simulato (dataset sintetico versione {version}); claim decodificate dal token; controlli derivati nell’ordine di validazione.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'Federated sign-in inspection (SSO)',
    summary:
      'A service receives an identity token from an Identity Provider. Read the claims in the browser inspector, decide whether to accept it and compare with the engine. No real data.',
    banner:
      'Synthetic data: issuers and audiences on .example domains, @example.com users, illustrative signatures. No IdP contacted, no real cryptography verified, no network.',
    briefing:
      'In federated sign-in (SSO) an Identity Provider (IdP) issues a token the service (relying party) must validate before trusting it. The key question: was this token issued by the IdP you trust, for THIS service, still valid, signed and not already used? Decide before you see the engine’s checks.',
    datasetLabel: 'Case',
    variants: {
      valid: { name: 'Valid', brief: 'Trusted issuer, right audience, in date, signed, fresh id.' },
      audience: { name: 'Wrong audience', brief: 'Token meant for another service.' },
      expired: { name: 'Expired', brief: 'The token is already expired against the service’s clock.' },
      unsigned: { name: 'Unsigned', brief: 'alg=none: no signature to verify.' },
      replay: { name: 'Replay', brief: 'A token whose id was already consumed in this session.' },
      issuer: { name: 'Untrusted issuer', brief: 'Issued by an IdP the service does not federate with.' }
    },
    browser: {
      tag: 'Simulation',
      addressLabel: 'SSO redirect',
      flowNote: 'Flow: the service redirected to the IdP and received this token in response.',
      tokenTitle: 'Received identity token',
      encodedTitle: 'Encoded token',
      encodedNote: 'Three dot-separated parts: header.payload.signature (illustrative encoding, not a real signature).',
      headerTitle: 'Header',
      payloadTitle: 'Payload',
      signatureTitle: 'Signature',
      claimsTitle: 'Decoded claims',
      sigValid: 'signature: verified against the IdP’s published key',
      sigInvalid: 'signature: missing or not verifiable',
      claimNames: {
        iss: 'iss (issuer)',
        aud: 'aud (audience)',
        sub: 'sub (subject)',
        iat: 'iat (issued at)',
        exp: 'exp (expires at)',
        jti: 'jti (token id)',
        alg: 'alg (algorithm)'
      }
    },
    context: {
      expected: 'Audience the service expects',
      trusted: 'Trusted issuer',
      seen: 'Token ids already consumed'
    },
    decideLegend: 'Should the service accept this token?',
    decisions: { accept: 'Accept the sign-in', reject: 'Reject' },
    reveal: 'Compare',
    reset: 'Reset',
    checksTitle: 'Service checks',
    checkNames: {
      issuer: 'Trusted issuer',
      audience: 'Audience matches',
      expiry: 'Within expiry',
      signature: 'Valid signature',
      replay: 'Id not already used'
    },
    checkPass: 'pass',
    checkFail: 'fail',
    verdict: (chosen, correct) =>
      chosen === correct
        ? 'Your decision matches the service’s correct one.'
        : 'Your decision differs from the correct one: reread the claims and the checks.',
    classification: 'Engine read',
    reasonNames: {
      ok: 'Valid token: every check passed',
      'untrusted-issuer': 'Untrusted issuer (iss is not the federated IdP)',
      'wrong-audience': 'Wrong audience (token meant for another service)',
      expired: 'Expired token',
      unsigned: 'Unsigned token (alg=none)',
      'bad-signature': 'Signature not verifiable',
      replay: 'Replay: token id already consumed'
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
      'Provenance: simulated token (synthetic dataset version {version}); claims decoded from the token; checks derived in validation order.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: SSO failed sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed references on OIDC/SAML token validation. */
export const fedReferences: readonly { label: string; url: string }[] = [
  {
    label: 'OpenID Connect Core 1.0 — ID Token Validation (§3.1.3.7)',
    url: 'https://openid.net/specs/openid-connect-core-1_0.html#IDTokenValidation'
  },
  {
    label: 'OWASP — JSON Web Token for Java Cheat Sheet (validation pitfalls, alg=none)',
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html'
  },
  {
    label: 'MITRE ATT&CK — T1550.001 Use Alternate Authentication Material: Application Access Token',
    url: 'https://attack.mitre.org/techniques/T1550/001/'
  }
];

type Parts = [string, string, string, string, string, string];

/** Reason-specific prose with the engine's values interpolated. */
export function fedFeedback(language: Language, a: FedAnalysis, claims: Record<string, string>): Parts {
  const it = language === 'it';
  const base = it
    ? `Emittente ${claims.iss}, audience ${claims.aud}, scadenza ${claims.exp}, algoritmo ${claims.alg}, id ${claims.jti}. Decisione del servizio: ${a.decision === 'accept' ? 'accetta' : 'rifiuta'}.`
    : `Issuer ${claims.iss}, audience ${claims.aud}, expiry ${claims.exp}, algorithm ${claims.alg}, id ${claims.jti}. Service decision: ${a.decision === 'accept' ? 'accept' : 'reject'}.`;
  switch (a.reason) {
    case 'ok':
      return it
        ? [
            base,
            'Tutti i controlli del relying party passano: emittente fidato, audience di questo servizio, entro la scadenza, firma verificata, id non già usato. È il caso in cui l’accesso va concesso.',
            'Una chiave dell’IdP compromessa o un IdP a sua volta ingannato: la validazione del token non copre questi casi.',
            'Lo stato della sessione all’IdP, se l’utente ha davvero avviato l’accesso, i log dell’IdP.',
            'Accettare non prova che l’utente sia chi dice: prova solo che il token è integro e destinato a questo servizio.',
            'Concedi l’accesso e registra jti e sub. Verifica successiva: la sessione corrisponde a un accesso atteso e non si ripresenta lo stesso jti.'
          ]
        : [
            base,
            'Every relying-party check passes: trusted issuer, this service’s audience, within expiry, verified signature, unused id. This is the case where sign-in should be granted.',
            'A compromised IdP key or an IdP itself deceived: token validation does not cover these cases.',
            'The session state at the IdP, whether the user really started the sign-in, the IdP logs.',
            'Accepting does not prove the user is who they claim: it only proves the token is intact and meant for this service.',
            'Grant the sign-in and record jti and sub. Follow-up check: the session matches an expected sign-in and the same jti does not reappear.'
          ];
    case 'wrong-audience':
      return it
        ? [
            base,
            `L’audience è ${claims.aud}, non questo servizio: il token è stato emesso per un altro relying party. Accettarlo significa farsi “deputato confuso” e riusare un token altrui.`,
            'Una configurazione errata del client; un servizio che condivide per sbaglio lo stesso client_id. Resta comunque un token non destinato a te.',
            'Per quale client è stato richiesto il token, la configurazione OIDC dei due servizi.',
            'La firma valida non autorizza l’accesso: un token firmato ma per un’altra audience non va accettato.',
            'Rifiuta e verifica il binding dell’audience nella configurazione. Verifica successiva: ogni token accettato riporta esattamente l’audience di questo servizio.'
          ]
        : [
            base,
            `The audience is ${claims.aud}, not this service: the token was issued for another relying party. Accepting it makes you a “confused deputy”, reusing someone else’s token.`,
            'A misconfigured client; a service sharing the same client_id by mistake. It is still a token not meant for you.',
            'Which client the token was requested for, the OIDC configuration of both services.',
            'A valid signature does not authorize access: a signed token for another audience must not be accepted.',
            'Reject and verify audience binding in the configuration. Follow-up check: every accepted token carries exactly this service’s audience.'
          ];
    case 'expired':
      return it
        ? [
            base,
            `Il token è scaduto da ${a.expiredBySeconds} s rispetto all’orologio del servizio: la finestra di validità serve proprio a limitare il riuso.`,
            'Orologi non sincronizzati tra IdP e servizio; un token legittimo presentato in ritardo. Resta comunque fuori validità.',
            'Lo scarto di orologio consentito (clock skew), se l’utente può riavviare l’accesso ora.',
            'Un token scaduto non va accettato “perché sembra giusto”: la scadenza è un controllo, non un dettaglio.',
            'Rifiuta e fai riavviare l’accesso all’IdP. Verifica successiva: i nuovi token hanno exp nel futuro e il clock skew è ragionevole.'
          ]
        : [
            base,
            `The token expired ${a.expiredBySeconds} s ago against the service clock: the validity window exists precisely to limit reuse.`,
            'Clocks out of sync between IdP and service; a legitimate token presented late. It is still out of date.',
            'The allowed clock skew, whether the user can restart the sign-in now.',
            'An expired token must not be accepted “because it looks right”: expiry is a check, not a detail.',
            'Reject and have the user restart sign-in at the IdP. Follow-up check: new tokens have exp in the future and clock skew is reasonable.'
          ];
    case 'unsigned':
    case 'bad-signature':
      return it
        ? [
            base,
            `L’algoritmo è ${claims.alg}: senza una firma verificabile chiunque può comporre claim arbitrarie. È l’attacco classico alg=none.`,
            'Una libreria mal configurata che accetta token non firmati; un proxy che rimuove la firma. In ogni caso il token non è attendibile.',
            'Quali algoritmi accetta la libreria, la chiave pubblica attesa dell’IdP.',
            'La presenza di claim plausibili non sostituisce la firma: senza firma non c’è integrità né origine.',
            'Rifiuta e imponi una allow-list di algoritmi con la chiave dell’IdP. Verifica successiva: i token non firmati vengono sempre respinti.'
          ]
        : [
            base,
            `The algorithm is ${claims.alg}: without a verifiable signature anyone can compose arbitrary claims. This is the classic alg=none attack.`,
            'A misconfigured library accepting unsigned tokens; a proxy stripping the signature. Either way the token is untrustworthy.',
            'Which algorithms the library accepts, the expected IdP public key.',
            'Plausible-looking claims do not replace the signature: without it there is no integrity or origin.',
            'Reject and enforce an algorithm allow-list with the IdP key. Follow-up check: unsigned tokens are always rejected.'
          ];
    case 'replay':
      return it
        ? [
            base,
            `L’id token ${claims.jti} risulta già consumato in questa sessione: riaccettarlo è un replay, l’uso ripetuto di un token catturato.`,
            'Un client che ritenta dopo un timeout; un token memorizzato male. Resta una presentazione ripetuta dello stesso id.',
            'Se il primo uso era legittimo, da dove arriva la seconda presentazione, i nonce/jti già visti.',
            'Un token con claim valide non va accettato due volte: l’integrità non esclude il riuso.',
            'Rifiuta e registra jti tra quelli consumati; usa nonce a uso singolo. Verifica successiva: lo stesso jti non viene più accettato.'
          ]
        : [
            base,
            `Token id ${claims.jti} is already consumed in this session: accepting it again is replay, the reuse of a captured token.`,
            'A client retrying after a timeout; a badly stored token. It is still a repeated presentation of the same id.',
            'Whether the first use was legitimate, where the second presentation comes from, the nonces/jti already seen.',
            'A token with valid claims must not be accepted twice: integrity does not rule out reuse.',
            'Reject and record jti among consumed ones; use single-use nonces. Follow-up check: the same jti is never accepted again.'
          ];
    default:
      return it
        ? [
            base,
            `L’emittente è ${claims.iss}, che non è l’IdP di cui questo servizio si fida: non c’è alcun motivo per accettare le sue claim.`,
            'Un dominio sosia dell’IdP; un tenant sbagliato. In ogni caso non è l’emittente federato.',
            'La lista degli emittenti fidati (trust), la configurazione di discovery OIDC.',
            'Un nome simile all’IdP non lo rende fidato: la fiducia è esplicita, non per somiglianza.',
            'Rifiuta e confronta iss con la trust-list configurata. Verifica successiva: solo l’emittente atteso supera il controllo.'
          ]
        : [
            base,
            `The issuer is ${claims.iss}, which is not the IdP this service trusts: there is no reason to accept its claims.`,
            'A look-alike IdP domain; the wrong tenant. Either way it is not the federated issuer.',
            'The trusted-issuer list, the OIDC discovery configuration.',
            'A name similar to the IdP does not make it trusted: trust is explicit, not by resemblance.',
            'Reject and compare iss with the configured trust list. Follow-up check: only the expected issuer passes.'
          ];
  }
}
