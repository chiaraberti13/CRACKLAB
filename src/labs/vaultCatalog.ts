import type { Language } from '../store';
import type { StrengthBand, VaultAudit, VaultIssue } from './vault';

/**
 * Bilingual copy for the password-vault lab. The audit totals, score and per-entry issues come
 * from the engine (`analyzeVault`); only the explanatory prose is fixed here. The feedback has the
 * six parts required by docs/SCENARIO_STANDARD.md. All data is synthetic and inert.
 */

type Parts = [string, string, string, string, string, string];

export interface VaultLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  tag: string;
  listTitle: string;
  columns: { service: string; username: string; password: string; status: string };
  reveal: string;
  hide: string;
  strengthLabel: Record<StrengthBand, string>;
  issueNames: Record<VaultIssue, string>;
  issueBrief: Record<VaultIssue, string>;
  detailTitle: string;
  urlLabel: string;
  ageLabel: string;
  ageValue: (months: number) => string;
  twoFactorOn: string;
  twoFactorOff: string;
  noIssues: string;
  actions: { rotate: string; enable2fa: string; disable2fa: string; reset: string };
  dashboardTitle: string;
  scoreLabel: string;
  scoreNote: string;
  totalsTitle: string;
  feedbackTitle: string;
  parts: Parts;
  feedback: (audit: VaultAudit) => Parts;
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const vaultLabUi: Record<Language, VaultLabUi> = {
  it: {
    title: 'Vault: salute delle credenziali',
    summary:
      'Password manager sintetico: leggi le voci, scopri quali password sono riutilizzate, deboli, esposte o vecchie, e correggi osservando come cambia il punteggio di salute.',
    banner:
      'Tutto è simulato: le password sono stringhe dimostrative per servizi `.example`, nessuna è reale, nulla viene inviato e nessun servizio di breach è contattato. Elaborazione locale.',
    briefing:
      'Un password manager non serve solo a ricordare le password: ne misura la salute. Esamina il vault, apri una voce per vederne i problemi, poi usa le azioni (genera una password forte, attiva un secondo fattore) e osserva come cambiano i conteggi e il punteggio. Il punteggio è un modello trasparente, non una garanzia.',
    tag: 'Simulazione',
    listTitle: 'Voci del vault',
    columns: { service: 'Servizio', username: 'Nome utente', password: 'Password', status: 'Stato' },
    reveal: 'Mostra',
    hide: 'Nascondi',
    strengthLabel: { weak: 'Debole', fair: 'Discreta', strong: 'Forte' },
    issueNames: {
      reused: 'Riutilizzata',
      weak: 'Debole',
      breached: 'Esposta in un data breach',
      stale: 'Vecchia',
      'no-2fa': 'Senza secondo fattore'
    },
    issueBrief: {
      reused: 'La stessa password protegge più account: chi la ruba da uno entra in tutti.',
      weak: 'Password prevedibile o corta: resiste poco a un attacco mirato o a dizionario.',
      breached: 'Questa stringa compare in una raccolta di credenziali esposte: va considerata nota.',
      stale: 'Non cambiata da oltre un anno: più tempo di esposizione se è già trapelata.',
      'no-2fa': 'Senza un secondo fattore, la sola password è l’unico ostacolo.'
    },
    detailTitle: 'Dettagli della voce',
    urlLabel: 'Indirizzo',
    ageLabel: 'Ultima modifica',
    ageValue: (m) => (m === 0 ? 'oggi' : m === 1 ? '1 mese fa' : `${m} mesi fa`),
    twoFactorOn: 'Secondo fattore attivo',
    twoFactorOff: 'Secondo fattore non attivo',
    noIssues: 'Nessun problema rilevato per questa voce.',
    actions: {
      rotate: 'Genera una password forte',
      enable2fa: 'Attiva il secondo fattore',
      disable2fa: 'Disattiva il secondo fattore',
      reset: 'Reimposta il vault'
    },
    dashboardTitle: 'Rapporto di sicurezza',
    scoreLabel: 'Punteggio di salute',
    scoreNote:
      'Modello trasparente: ogni problema sottrae punti (esposizione e riuso pesano di più). Non è una garanzia di sicurezza.',
    totalsTitle: 'Problemi nel vault',
    feedbackTitle: 'Feedback in sei parti',
    parts: [
      'Osservazione',
      'Interpretazione',
      'Ipotesi alternative',
      'Evidenze mancanti',
      'Conclusioni non giustificate',
      'Azione difensiva e verifica successiva'
    ],
    feedback: (a) => {
      const worst = a.totals.breached > 0 ? 'breached' : a.totals.reused > 0 ? 'reused' : null;
      return [
        `Punteggio di salute ${a.score}/100; voci con almeno un problema: ${a.entriesWithIssues}. Riutilizzate: ${a.totals.reused}, deboli: ${a.totals.weak}, esposte: ${a.totals.breached}, vecchie: ${a.totals.stale}, senza 2FA: ${a.totals['no-2fa']}.`,
        worst === 'breached'
          ? 'Le voci esposte in un breach vanno trattate come già note all’attaccante: la priorità è cambiarle, soprattutto dove la stessa password è riutilizzata.'
          : worst === 'reused'
            ? 'Il riuso è il problema più costoso: una sola password rubata apre ogni account che la condivide.'
            : 'Nessun riuso né esposizione: i problemi residui (età, secondo fattore) sono di igiene, non di compromissione immediata.',
        'Un punteggio alto può nascondere un rischio concentrato: una sola voce critica (es. la mail, che recupera le altre) conta più di molte voci minori.',
        'Se le password esposte sono già state cambiate dopo il breach, se il secondo fattore è resistente al phishing, da quali servizi dipende il recupero degli altri account.',
        'Un punteggio di 100 non significa “sicuro”: il modello non misura la qualità del secondo fattore né la sicurezza del dispositivo che custodisce il vault.',
        'Correggi prima le voci esposte e riutilizzate (genera una password forte e unica), poi attiva il secondo fattore sugli account critici. Verifica successiva: controlla che l’account email, che recupera gli altri, sia tra i più protetti.'
      ];
    },
    provenance:
      'Provenienza: vault simulato (dataset sintetico versione {version}); punteggio e problemi derivati dalle voci con un modello trasparente, non da un servizio reale.',
    relatedGuide: 'Guida: esposizione in un data breach',
    relatedSimulation: 'Simulazione: esposizione delle credenziali',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'Vault: credential health',
    summary:
      'Synthetic password manager: read the entries, find which passwords are reused, weak, exposed or old, and fix them while watching the health score change.',
    banner:
      'Everything is simulated: the passwords are demonstration strings for `.example` services, none is real, nothing is submitted and no breach service is contacted. Local processing.',
    briefing:
      'A password manager does more than remember passwords: it measures their health. Review the vault, open an entry to see its issues, then use the actions (generate a strong password, enable a second factor) and watch the counts and the score change. The score is a transparent model, not a guarantee.',
    tag: 'Simulation',
    listTitle: 'Vault entries',
    columns: { service: 'Service', username: 'Username', password: 'Password', status: 'Status' },
    reveal: 'Show',
    hide: 'Hide',
    strengthLabel: { weak: 'Weak', fair: 'Fair', strong: 'Strong' },
    issueNames: {
      reused: 'Reused',
      weak: 'Weak',
      breached: 'Exposed in a data breach',
      stale: 'Old',
      'no-2fa': 'No second factor'
    },
    issueBrief: {
      reused: 'The same password protects several accounts: steal it from one and you are in all of them.',
      weak: 'Predictable or short password: it holds up poorly against a targeted or dictionary attack.',
      breached: 'This string appears in a corpus of exposed credentials: treat it as known.',
      stale: 'Not changed in over a year: more exposure time if it has already leaked.',
      'no-2fa': 'Without a second factor, the password alone is the only obstacle.'
    },
    detailTitle: 'Entry details',
    urlLabel: 'Address',
    ageLabel: 'Last changed',
    ageValue: (m) => (m === 0 ? 'today' : m === 1 ? '1 month ago' : `${m} months ago`),
    twoFactorOn: 'Second factor on',
    twoFactorOff: 'Second factor off',
    noIssues: 'No issues found for this entry.',
    actions: {
      rotate: 'Generate a strong password',
      enable2fa: 'Enable the second factor',
      disable2fa: 'Disable the second factor',
      reset: 'Reset the vault'
    },
    dashboardTitle: 'Security report',
    scoreLabel: 'Health score',
    scoreNote:
      'Transparent model: each issue subtracts points (exposure and reuse weigh most). It is not a security guarantee.',
    totalsTitle: 'Issues in the vault',
    feedbackTitle: 'Six-part feedback',
    parts: [
      'Observation',
      'Interpretation',
      'Alternative hypotheses',
      'Missing evidence',
      'Unjustified conclusions',
      'Defensive action and follow-up check'
    ],
    feedback: (a) => {
      const worst = a.totals.breached > 0 ? 'breached' : a.totals.reused > 0 ? 'reused' : null;
      return [
        `Health score ${a.score}/100; entries with at least one issue: ${a.entriesWithIssues}. Reused: ${a.totals.reused}, weak: ${a.totals.weak}, exposed: ${a.totals.breached}, old: ${a.totals.stale}, no 2FA: ${a.totals['no-2fa']}.`,
        worst === 'breached'
          ? 'Entries exposed in a breach must be treated as already known to the attacker: the priority is to change them, above all where the same password is reused.'
          : worst === 'reused'
            ? 'Reuse is the costliest problem: a single stolen password opens every account that shares it.'
            : 'No reuse or exposure: the remaining issues (age, second factor) are hygiene, not immediate compromise.',
        'A high score can hide a concentrated risk: one critical entry (e.g. the email that recovers the others) counts for more than many minor ones.',
        'Whether the exposed passwords were already changed after the breach, whether the second factor resists phishing, which services the recovery of the other accounts depends on.',
        'A score of 100 does not mean “secure”: the model measures neither the quality of the second factor nor the security of the device that holds the vault.',
        'Fix the exposed and reused entries first (generate a strong, unique password), then enable the second factor on the critical accounts. Follow-up check: make sure the email account, which recovers the others, is among the best protected.'
      ];
    },
    provenance:
      'Provenance: simulated vault (synthetic dataset version {version}); score and issues derived from the entries with a transparent model, not from a real service.',
    relatedGuide: 'Guide: exposure in a data breach',
    relatedSimulation: 'Simulation: credential exposure',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed primary sources on password and credential management. */
export const vaultReferences: readonly { label: string; url: string }[] = [
  {
    label: 'NIST SP 800-63B — Memorized Secret Verifiers',
    url: 'https://pages.nist.gov/800-63-3/sp800-63b.html'
  },
  {
    label: 'OWASP — Credential Stuffing Prevention Cheat Sheet',
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html'
  },
  {
    label: 'CISA — Use Strong Passwords (Secure Our World)',
    url: 'https://www.cisa.gov/secure-our-world/use-strong-passwords'
  }
];
