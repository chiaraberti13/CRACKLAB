import type { Language } from '../store';
import type { TriageDecision, TriageRole, TriageVariantId, TriageVerdictKey } from './identityTriage';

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
    limit: 'Un accesso riuscito dopo molti errori non dimostra da solo una compromissione, né la esclude.'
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
    limit: 'A successful sign-in after many failures neither proves a compromise on its own nor rules one out.'
  }
};
