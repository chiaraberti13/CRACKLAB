import type { Language } from '../store';
import type {
  CorrelationKey,
  RubricKey,
  TriageDecision,
  TriageHypothesis,
  TriageRole,
  TriageVariantId,
  TriageVerdictKey,
  UserConfidence
} from './identityTriage';

/** UI copy of the identity triage probe. Both languages share the same type, so a missing key fails typecheck. */
export interface TriageUi {
  title: string;
  simTag: string;
  intro: string;
  variantLabel: string;
  variants: Record<TriageVariantId, string>;
  filters: { account: string; source: string; host: string; logonType: string; all: string };
  summary: (events: number, failures: number, successes: number) => string;
  cols: { time: string; event: string; account: string; host: string; source: string; logon: string };
  eventNames: Record<4624 | 4625, string>;
  logonNames: Record<2 | 3 | 10, string>;
  empty: string;
  matrixTitle: string;
  matrixCols: { account: string; role: string; elevated: string };
  roles: Record<TriageRole, string>;
  elevatedYes: string;
  elevatedNo: string;
  matrixNote: string;
  decisionLegend: string;
  decisions: Record<TriageDecision, string>;
  compare: string;
  reset: string;
  verdicts: Record<TriageVerdictKey, string>;
  readTitle: string;
  signals: Record<'burst-then-success' | 'user-error-shape', string>;
  readLine: (failures: number, window: string, same: string, elevated: string, unrelated: number) => string;
  yes: string;
  no: string;
  missingTitle: string;
  missing: Record<'mfa-state' | 'source-reputation' | 'user-confirmation' | 'directory-membership', string>;
  limit: string;
  monitor: {
    title: string;
    failed: string;
    success: string;
    hosts: string;
    chartLabel: string;
    tableSummary: string;
    minute: string;
  };
  viewer: {
    hint: string;
    selectRow: string;
    detailTitle: string;
    fields: {
      eid: string;
      time: string;
      event: string;
      account: string;
      host: string;
      source: string;
      logon: string;
      correlation: string;
    };
    correlation: Record<CorrelationKey, string>;
    add: string;
    remove: string;
    inNotebook: string;
    noneSelected: string;
  };
  checkRole: (account: string) => string;
  roleChecked: string;
  notebook: {
    title: string;
    factsTitle: string;
    factsEmpty: string;
    hypothesesTitle: string;
    hypothesesNote: string;
    hypothesisNames: Record<TriageHypothesis, string>;
    confidenceLabel: string;
    confidenceNames: Record<UserConfidence, string>;
    unset: string;
  };
  rubric: {
    title: string;
    names: Record<RubricKey, string>;
    score: (n: number, total: number) => string;
    met: string;
    notMet: string;
    note: string;
  };
  report: { title: string; download: string; fileName: string };
}

export const triageUi: Record<Language, TriageUi> = {
  it: {
    title: 'Triage di identità · PC-HR-07',
    simTag: 'Simulazione',
    intro:
      'Registro sintetico di eventi 4625/4624 con matrice dei ruoli. Filtra, leggi le evidenze e scegli come procedere: il confronto mostra cosa dice la regola, non una verità sull’intento.',
    variantLabel: 'Caso',
    variants: { 'elevated-burst': 'Raffica poi accesso (ruolo elevato)', 'user-typo': 'Errori di digitazione' },
    filters: { account: 'Account', source: 'Sorgente', host: 'Host', logonType: 'Tipo di accesso', all: 'Tutti' },
    summary: (e, f, s) => `${e} eventi · ${f} falliti · ${s} riusciti`,
    cols: { time: 'Tempo', event: 'Evento', account: 'Account', host: 'Host', source: 'Sorgente', logon: 'Tipo' },
    eventNames: { 4624: '4624 accesso riuscito', 4625: '4625 accesso fallito' },
    logonNames: { 2: '2 interattivo', 3: '3 rete', 10: '10 remoto (RDP)' },
    empty: 'Nessun evento con questi filtri.',
    matrixTitle: 'Matrice dei ruoli (directory sintetica)',
    matrixCols: { account: 'Account', role: 'Ruolo', elevated: 'Privilegi elevati' },
    roles: {
      'hr-operator': 'Operatore HR',
      'hr-admin': 'Amministratore HR',
      service: 'Account di servizio',
      helpdesk: 'Helpdesk'
    },
    elevatedYes: 'Sì, da verificare',
    elevatedNo: 'No',
    matrixNote: 'Il ruolo si legge nella matrice: non si deduce dal nome dell’account.',
    decisionLegend: 'Come procedi?',
    decisions: {
      close: 'Chiudi come errore dell’utente',
      'verify-escalate': 'Verifica con l’utente e il ruolo, poi escala',
      'declare-compromise': 'Dichiara l’account compromesso'
    },
    compare: 'Confronta',
    reset: 'Azzera',
    verdicts: {
      proportionate: 'La tua scelta coincide con la raccomandazione della regola.',
      'under-reaction': 'La tua scelta è più leggera della raccomandazione: le evidenze chiedono una verifica.',
      'over-claim': 'La tua scelta afferma più di quanto le evidenze dimostrino: serve verificare, non dichiarare.'
    },
    readTitle: 'Cosa calcola la regola',
    signals: {
      'burst-then-success': 'Raffica di errori seguita da un accesso dalla stessa sorgente: sospetto, non confermato.',
      'user-error-shape': 'Pochi errori interattivi e poi un accesso: forma tipica di un errore di digitazione.'
    },
    readLine: (f, w, s, el, u) =>
      `${f} errori · finestra fino all’accesso: ${w} · stessa sorgente: ${s} · ruolo elevato: ${el} · eventi non correlati: ${u}`,
    yes: 'sì',
    no: 'no',
    missingTitle: 'Cosa i dati non mostrano',
    missing: {
      'mfa-state': 'Se l’accesso ha richiesto e superato un secondo fattore',
      'source-reputation': 'Se la sorgente è nota, attesa o attribuibile',
      'user-confirmation': 'La conferma dell’utente sul proprio comportamento',
      'directory-membership': 'L’appartenenza reale ai gruppi nella directory'
    },
    limit: 'Un accesso riuscito dopo molti errori non dimostra da solo una compromissione, né la esclude.',
    monitor: {
      title: 'Authentication Monitor',
      failed: 'Accessi falliti',
      success: 'Accessi riusciti',
      hosts: 'Host coinvolti',
      chartLabel: 'Eventi di accesso per minuto: falliti (pieno) e riusciti (contorno)',
      tableSummary: 'Tabella equivalente del grafico',
      minute: 'Minuto'
    },
    viewer: {
      hint: 'Seleziona un evento per ispezionarlo; aggiungi al taccuino solo ciò che consideri un fatto correlato.',
      selectRow: 'Ispeziona',
      detailTitle: 'Dettaglio evento (normalizzato)',
      fields: {
        eid: 'ID',
        time: 'Tempo',
        event: 'Evento',
        account: 'Account',
        host: 'Host',
        source: 'Sorgente',
        logon: 'Tipo di accesso',
        correlation: 'Correlazione'
      },
      correlation: {
        related: 'Correlato: stesso account della sequenza in esame',
        'other-account': 'Non correlato: altro account, solo vicino nel tempo',
        'other-host': 'Non correlato: altro host e altro account'
      },
      add: 'Aggiungi al taccuino',
      remove: 'Rimuovi dal taccuino',
      inNotebook: 'Nel taccuino',
      noneSelected: 'Nessun evento selezionato.'
    },
    checkRole: (a) => `Controlla il ruolo di ${a}`,
    roleChecked: 'Ruolo controllato',
    notebook: {
      title: 'Taccuino delle evidenze',
      factsTitle: 'Fatti (eventi osservati)',
      factsEmpty: 'Ancora nessun fatto raccolto.',
      hypothesesTitle: 'Ipotesi (non sono fatti)',
      hypothesesNote: 'Seleziona le ipotesi che i dati rendono plausibili, comprese le alternative.',
      hypothesisNames: {
        'credential-guessing': 'Tentativi di indovinare la password',
        'user-error': 'Errore dell’utente',
        'service-misconfig': 'Servizio o client mal configurato',
        'shared-address': 'Più utenti dietro lo stesso indirizzo'
      },
      confidenceLabel: 'Confidenza nella tua ipotesi principale',
      confidenceNames: { low: 'Bassa', medium: 'Media', high: 'Alta' },
      unset: 'Scegli…'
    },
    rubric: {
      title: 'Qualità del ragionamento',
      names: {
        'evidence-complete': 'Hai raccolto tutti gli eventi della sequenza',
        'evidence-clean': 'Non hai incluso eventi non correlati',
        'role-checked': 'Hai controllato il ruolo dell’account',
        'hypotheses-balanced': 'Hai considerato l’ipotesi principale e almeno un’alternativa',
        'confidence-calibrated': 'La confidenza non è «alta» pur con dati mancanti',
        'decision-proportionate': 'La decisione è proporzionata alle evidenze'
      },
      score: (n, t) => `${n} criteri su ${t} soddisfatti`,
      met: 'Soddisfatto',
      notMet: 'Non soddisfatto',
      note: 'Misura il progresso in questa simulazione, non una competenza reale.'
    },
    report: {
      title: 'Anteprima del report locale',
      download: 'Scarica il report (Markdown)',
      fileName: 'identity-triage-report.md'
    }
  },
  en: {
    title: 'Identity triage · PC-HR-07',
    simTag: 'Simulation',
    intro:
      'Synthetic 4625/4624 event log with a role matrix. Filter, read the evidence and choose how to proceed: the comparison shows what the rule says, not a truth about intent.',
    variantLabel: 'Case',
    variants: { 'elevated-burst': 'Burst then sign-in (elevated role)', 'user-typo': 'Typing mistakes' },
    filters: { account: 'Account', source: 'Source', host: 'Host', logonType: 'Logon type', all: 'All' },
    summary: (e, f, s) => `${e} events · ${f} failed · ${s} succeeded`,
    cols: { time: 'Time', event: 'Event', account: 'Account', host: 'Host', source: 'Source', logon: 'Type' },
    eventNames: { 4624: '4624 successful logon', 4625: '4625 failed logon' },
    logonNames: { 2: '2 interactive', 3: '3 network', 10: '10 remote (RDP)' },
    empty: 'No events match these filters.',
    matrixTitle: 'Role matrix (synthetic directory)',
    matrixCols: { account: 'Account', role: 'Role', elevated: 'Elevated rights' },
    roles: {
      'hr-operator': 'HR operator',
      'hr-admin': 'HR administrator',
      service: 'Service account',
      helpdesk: 'Helpdesk'
    },
    elevatedYes: 'Yes, to verify',
    elevatedNo: 'No',
    matrixNote: 'The role is read from the matrix: it is not inferred from the account name.',
    decisionLegend: 'How do you proceed?',
    decisions: {
      close: 'Close as a user error',
      'verify-escalate': 'Verify with the user and the role, then escalate',
      'declare-compromise': 'Declare the account compromised'
    },
    compare: 'Compare',
    reset: 'Reset',
    verdicts: {
      proportionate: 'Your choice matches the rule’s recommendation.',
      'under-reaction': 'Your choice is lighter than the recommendation: the evidence calls for verification.',
      'over-claim': 'Your choice claims more than the evidence shows: verify, do not declare.'
    },
    readTitle: 'What the rule computes',
    signals: {
      'burst-then-success':
        'A burst of failures followed by a sign-in from the same source: suspicious, not confirmed.',
      'user-error-shape': 'A few interactive failures then a sign-in: the usual shape of a typing mistake.'
    },
    readLine: (f, w, s, el, u) =>
      `${f} failures · window to the sign-in: ${w} · same source: ${s} · elevated role: ${el} · unrelated events: ${u}`,
    yes: 'yes',
    no: 'no',
    missingTitle: 'What the data does not show',
    missing: {
      'mfa-state': 'Whether the sign-in required and passed a second factor',
      'source-reputation': 'Whether the source is known, expected or attributable',
      'user-confirmation': 'The user’s own confirmation of their behaviour',
      'directory-membership': 'The real group membership in the directory'
    },
    limit: 'A successful sign-in after many failures neither proves a compromise on its own nor rules one out.',
    monitor: {
      title: 'Authentication Monitor',
      failed: 'Failed sign-ins',
      success: 'Successful sign-ins',
      hosts: 'Hosts involved',
      chartLabel: 'Sign-in events per minute: failed (filled) and successful (outline)',
      tableSummary: 'Chart table equivalent',
      minute: 'Minute'
    },
    viewer: {
      hint: 'Select an event to inspect it; add to the notebook only what you consider a related fact.',
      selectRow: 'Inspect',
      detailTitle: 'Event detail (normalized)',
      fields: {
        eid: 'ID',
        time: 'Time',
        event: 'Event',
        account: 'Account',
        host: 'Host',
        source: 'Source',
        logon: 'Logon type',
        correlation: 'Correlation'
      },
      correlation: {
        related: 'Related: same account as the sequence under review',
        'other-account': 'Not related: another account, only close in time',
        'other-host': 'Not related: another host and another account'
      },
      add: 'Add to notebook',
      remove: 'Remove from notebook',
      inNotebook: 'In notebook',
      noneSelected: 'No event selected.'
    },
    checkRole: (a) => `Check the role of ${a}`,
    roleChecked: 'Role checked',
    notebook: {
      title: 'Evidence notebook',
      factsTitle: 'Facts (observed events)',
      factsEmpty: 'No facts collected yet.',
      hypothesesTitle: 'Hypotheses (not facts)',
      hypothesesNote: 'Select the hypotheses the data makes plausible, alternatives included.',
      hypothesisNames: {
        'credential-guessing': 'Password-guessing attempts',
        'user-error': 'User error',
        'service-misconfig': 'Misconfigured service or client',
        'shared-address': 'Several users behind one address'
      },
      confidenceLabel: 'Confidence in your main hypothesis',
      confidenceNames: { low: 'Low', medium: 'Medium', high: 'High' },
      unset: 'Choose…'
    },
    rubric: {
      title: 'Quality of reasoning',
      names: {
        'evidence-complete': 'You collected every event of the sequence',
        'evidence-clean': 'You included no unrelated events',
        'role-checked': 'You checked the account’s role',
        'hypotheses-balanced': 'You considered the main hypothesis and at least one alternative',
        'confidence-calibrated': 'Confidence is not “high” despite missing data',
        'decision-proportionate': 'The decision is proportionate to the evidence'
      },
      score: (n, t) => `${n} of ${t} criteria met`,
      met: 'Met',
      notMet: 'Not met',
      note: 'It measures progress in this simulation, not real-world skill.'
    },
    report: {
      title: 'Local report preview',
      download: 'Download the report (Markdown)',
      fileName: 'identity-triage-report.md'
    }
  }
};
