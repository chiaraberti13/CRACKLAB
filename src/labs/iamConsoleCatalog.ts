import type { Language } from '../store';
import type { IamAnalysis, IamPermission, IamRoleId, SodRuleId } from './iamConsole';

/**
 * Bilingual copy for the IAM console lab. The effective permissions, SoD violations and totals come
 * from the engine (`analyzeIam`); only the explanatory prose is fixed here. The feedback has the six
 * parts required by docs/SCENARIO_STANDARD.md. All data is synthetic and inert.
 */

type Parts = [string, string, string, string, string, string];

export interface IamConsoleUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  tag: string;
  directoryTitle: string;
  columns: { user: string; department: string; roles: string; status: string };
  detailTitle: string;
  rolesLegend: string;
  assignedRolesTitle: string;
  effectiveTitle: string;
  noPermissions: string;
  violationTitle: string;
  noViolation: string;
  sensitiveTag: string;
  permissionNames: Record<IamPermission, string>;
  roleNames: Record<IamRoleId, string>;
  sodNames: Record<SodRuleId, string>;
  sodRationale: Record<SodRuleId, string>;
  actions: { assign: string; revoke: string; reset: string };
  auditTitle: string;
  auditEmpty: string;
  auditAssign: (role: string, user: string) => string;
  auditRevoke: (role: string, user: string) => string;
  reviewTitle: string;
  reviewScore: (inViolation: number, total: number) => string;
  reviewClean: string;
  feedbackTitle: string;
  parts: Parts;
  feedback: (analysis: IamAnalysis) => Parts;
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const iamConsoleUi: Record<Language, IamConsoleUi> = {
  it: {
    title: 'Console IAM: ruoli e separazione dei compiti',
    summary:
      'Console di governance delle identità sintetica: esamina utenti e ruoli, individua le combinazioni tossiche vietate dalla separazione dei compiti e correggile con assegnazioni e revoche tracciate.',
    banner:
      'Tutto è simulato: utenti `@corp.example`, nessuna directory reale è contattata e nessun permesso viene concesso. Questa console riguarda l’autorizzazione, non l’autenticazione.',
    briefing:
      'L’autorizzazione decide chi può fare cosa. Un principio chiave è la separazione dei compiti: nessuna persona dovrebbe detenere due permessi che insieme le permettono di aggirare un controllo (per esempio creare un fornitore e approvarne il pagamento). Esamina la directory, apri un utente per vederne i permessi effettivi e le violazioni, poi revoca o assegna ruoli: ogni azione finisce nell’audit trail e il conteggio delle violazioni si aggiorna.',
    tag: 'Simulazione',
    directoryTitle: 'Directory utenti',
    columns: { user: 'Utente', department: 'Reparto', roles: 'Ruoli', status: 'Stato' },
    detailTitle: 'Dettagli utente',
    rolesLegend: 'Assegna un ruolo',
    assignedRolesTitle: 'Ruoli assegnati',
    effectiveTitle: 'Permessi effettivi',
    noPermissions: 'Nessun permesso (deny by default).',
    violationTitle: 'Violazioni della separazione dei compiti',
    noViolation: 'Nessuna violazione della separazione dei compiti per questo utente.',
    sensitiveTag: 'sensibile',
    permissionNames: {
      'view-invoices': 'Visualizza fatture',
      'create-vendor': 'Crea fornitore',
      'approve-payment': 'Approva pagamento',
      'request-access': 'Richiedi accesso',
      'approve-access': 'Approva accesso',
      'manage-roles': 'Gestisci ruoli'
    },
    roleNames: {
      auditor: 'Revisore',
      'ap-clerk': 'Contabilità fornitori',
      'payment-approver': 'Approvatore pagamenti',
      'access-requester': 'Richiedente accessi',
      'access-approver': 'Approvatore accessi',
      'it-admin': 'Amministratore IT'
    },
    sodNames: {
      'sod-pay': 'Crea fornitore + Approva pagamento',
      'sod-access': 'Richiedi accesso + Approva accesso',
      'sod-admin': 'Gestisci ruoli + Approva pagamento'
    },
    sodRationale: {
      'sod-pay':
        'Chi crea un fornitore e ne approva il pagamento può pagare un fornitore fittizio senza un secondo controllo.',
      'sod-access': 'Chi richiede un accesso e lo approva può concedersi da solo qualsiasi privilegio.',
      'sod-admin': 'Chi gestisce i ruoli e approva i pagamenti può auto-assegnarsi l’approvazione di una spesa.'
    },
    actions: { assign: 'Assegna', revoke: 'Revoca', reset: 'Reimposta la directory' },
    auditTitle: 'Audit trail',
    auditEmpty: 'Nessuna azione registrata in questa sessione.',
    auditAssign: (role, user) => `Assegnato «${role}» a ${user}`,
    auditRevoke: (role, user) => `Revocato «${role}» da ${user}`,
    reviewTitle: 'Access review',
    reviewScore: (inViolation, total) =>
      `${inViolation} utenti in violazione, ${total} violazioni totali della separazione dei compiti.`,
    reviewClean: 'Nessuna violazione: la separazione dei compiti è rispettata in tutta la directory.',
    feedbackTitle: 'Feedback in sei parti',
    parts: [
      'Osservazione',
      'Interpretazione',
      'Ipotesi alternative',
      'Evidenze mancanti',
      'Conclusioni non giustificate',
      'Azione difensiva e verifica successiva'
    ],
    feedback: (a) => [
      `Utenti in violazione: ${a.usersInViolation}; violazioni totali della separazione dei compiti: ${a.totalViolations}.`,
      a.totalViolations > 0
        ? 'Ogni violazione è una combinazione tossica: un solo utente detiene due permessi che insieme aggirano un controllo. La correzione è revocare uno dei due ruoli in conflitto, non aggiungere permessi.'
        : 'Nessuna combinazione tossica: ogni utente può svolgere il proprio compito senza poter completare da solo un processo critico end-to-end.',
      'Una violazione formale può essere mitigata da controlli compensativi (log, approvazione a valle, revisione periodica): la console mostra il permesso, non il contesto di processo.',
      'Se i ruoli riflettono il lavoro reale della persona, se esistono controlli compensativi, da quando dura l’accesso e se è mai stato usato (last-used).',
      'L’assenza di violazioni della separazione dei compiti non significa “minimo privilegio”: un utente può restare con più permessi del necessario senza una combinazione tossica.',
      'Revoca il ruolo in eccesso che genera la combinazione tossica e verifica che il compito resti coperto da un’altra persona; registra la decisione. Verifica successiva: pianifica una access review periodica dei ruoli sensibili.'
    ],
    provenance:
      'Provenienza: console IAM simulata (dataset sintetico versione {version}); permessi effettivi e violazioni derivati dai ruoli con una politica esplicita, non da una directory reale.',
    relatedGuide: 'Guida: IAM e rilevamento',
    relatedSimulation: 'Simulazione: triage delle identità',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'IAM console: roles and separation of duties',
    summary:
      'Synthetic identity-governance console: review users and roles, find the toxic combinations forbidden by separation of duties, and fix them with tracked assignments and revocations.',
    banner:
      'Everything is simulated: `@corp.example` users, no real directory is contacted and no permission is granted. This console is about authorization, not authentication.',
    briefing:
      'Authorization decides who can do what. A key principle is separation of duties: no single person should hold two permissions that together let them bypass a control (for example, create a vendor and approve its payment). Review the directory, open a user to see their effective permissions and violations, then revoke or assign roles: every action is written to the audit trail and the violation count updates.',
    tag: 'Simulation',
    directoryTitle: 'User directory',
    columns: { user: 'User', department: 'Department', roles: 'Roles', status: 'Status' },
    detailTitle: 'User details',
    rolesLegend: 'Assign a role',
    assignedRolesTitle: 'Assigned roles',
    effectiveTitle: 'Effective permissions',
    noPermissions: 'No permissions (deny by default).',
    violationTitle: 'Separation-of-duties violations',
    noViolation: 'No separation-of-duties violation for this user.',
    sensitiveTag: 'sensitive',
    permissionNames: {
      'view-invoices': 'View invoices',
      'create-vendor': 'Create vendor',
      'approve-payment': 'Approve payment',
      'request-access': 'Request access',
      'approve-access': 'Approve access',
      'manage-roles': 'Manage roles'
    },
    roleNames: {
      auditor: 'Auditor',
      'ap-clerk': 'Accounts Payable',
      'payment-approver': 'Payment Approver',
      'access-requester': 'Access Requester',
      'access-approver': 'Access Approver',
      'it-admin': 'IT Administrator'
    },
    sodNames: {
      'sod-pay': 'Create vendor + Approve payment',
      'sod-access': 'Request access + Approve access',
      'sod-admin': 'Manage roles + Approve payment'
    },
    sodRationale: {
      'sod-pay': 'Whoever creates a vendor and approves its payment can pay a fake vendor with no second check.',
      'sod-access': 'Whoever requests access and approves it can grant themselves any privilege.',
      'sod-admin': 'Whoever manages roles and approves payments can self-assign a payment approval.'
    },
    actions: { assign: 'Assign', revoke: 'Revoke', reset: 'Reset the directory' },
    auditTitle: 'Audit trail',
    auditEmpty: 'No action recorded in this session.',
    auditAssign: (role, user) => `Assigned “${role}” to ${user}`,
    auditRevoke: (role, user) => `Revoked “${role}” from ${user}`,
    reviewTitle: 'Access review',
    reviewScore: (inViolation, total) =>
      `${inViolation} users in violation, ${total} total separation-of-duties violations.`,
    reviewClean: 'No violations: separation of duties holds across the whole directory.',
    feedbackTitle: 'Six-part feedback',
    parts: [
      'Observation',
      'Interpretation',
      'Alternative hypotheses',
      'Missing evidence',
      'Unjustified conclusions',
      'Defensive action and follow-up check'
    ],
    feedback: (a) => [
      `Users in violation: ${a.usersInViolation}; total separation-of-duties violations: ${a.totalViolations}.`,
      a.totalViolations > 0
        ? 'Each violation is a toxic combination: one user holds two permissions that together bypass a control. The fix is to revoke one of the two conflicting roles, not to add permissions.'
        : 'No toxic combination: every user can do their job without being able to complete a critical end-to-end process alone.',
      'A formal violation may be mitigated by compensating controls (logging, downstream approval, periodic review): the console shows the permission, not the process context.',
      'Whether the roles reflect the person’s real job, whether compensating controls exist, how long the access has lasted and whether it has ever been used (last-used).',
      'No separation-of-duties violation does not mean “least privilege”: a user can still hold more permissions than needed without a toxic combination.',
      'Revoke the excess role that creates the toxic combination and confirm the task is still covered by someone else; record the decision. Follow-up check: schedule a periodic access review of the sensitive roles.'
    ],
    provenance:
      'Provenance: simulated IAM console (synthetic dataset version {version}); effective permissions and violations derived from the roles with an explicit policy, not from a real directory.',
    relatedGuide: 'Guide: IAM and detection',
    relatedSimulation: 'Simulation: identity triage',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed primary sources on authorization, least privilege and SoD. */
export const iamConsoleReferences: readonly { label: string; url: string }[] = [
  {
    label: 'NIST SP 800-53 Rev. 5 — AC-5 Separation of Duties, AC-6 Least Privilege',
    url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final'
  },
  {
    label: 'NIST SP 800-162 — Guide to Attribute Based Access Control (ABAC)',
    url: 'https://csrc.nist.gov/pubs/sp/800/162/upd2/final'
  },
  {
    label: 'OWASP — Authorization Cheat Sheet',
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'
  }
];
