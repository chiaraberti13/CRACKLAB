import type { Language } from '../store';
import type { SiemAnalysis, SiemSignal, SourceStat } from './siem';

/**
 * Bilingual copy for the SIEM correlation lab. Every number in the console and the
 * feedback comes from the engine (`analyzeSiem`); only the explanatory prose is fixed.
 * The feedback has the six parts required by docs/SCENARIO_STANDARD.md.
 */

export interface SiemLabUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  datasetLabel: string;
  console: {
    name: string;
    path: string;
    tag: string;
    queryLabel: string;
    query: string;
    timeRangeLabel: string;
    timeRange: string;
    streamTitle: string;
    columns: { time: string; source: string; user: string; result: string; outcome: string };
    outcome: { failed: string; success: string };
    resultCodeNote: string;
    tilesTitle: string;
  };
  tiles: { events: string; failed: string; sources: string; users: string };
  tableTitle: string;
  tableColumns: {
    source: string;
    attempts: string;
    failed: string;
    users: string;
    peak: string;
    signal: string;
  };
  signalNames: Record<SiemSignal, string>;
  prompt: string;
  promptHint: string;
  reveal: string;
  reset: string;
  verdict: (chosen: string, correct: string | null) => string;
  classification: string;
  feedbackTitle: string;
  parts: [string, string, string, string, string, string];
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
  referencesTitle: string;
}

export const siemLabUi: Record<Language, SiemLabUi> = {
  it: {
    title: 'Correlazione eventi SIEM',
    summary:
      'Leggi un flusso sintetico di accessi in una console SIEM, correla gli eventi per sorgente e individua il password spraying prima di confrontarti con il motore. Nessun dato reale.',
    banner:
      'Dati sintetici: indirizzi di documentazione (RFC 5737) e utenti @example.com. Nessun log reale, nessun sistema interrogato, nessuna rete.',
    briefing:
      'Una console SIEM raccoglie gli accessi di più sorgenti. Una sola sorgente prova molti account diversi con un tentativo ciascuno (password spraying): distinguila dal credential stuffing su pochi account e dall’uso ordinario. Decidi tu prima di vedere la lettura del motore.',
    datasetLabel: 'Caso',
    console: {
      name: 'cracklab · siem',
      path: 'auth-events · sso.northwind.example',
      tag: 'Simulazione',
      queryLabel: 'Query',
      query:
        'SigninLogs | where AppDisplayName == "SSO" | project TimeGenerated, IPAddress, UserPrincipalName, ResultType | sort by TimeGenerated asc',
      timeRangeLabel: 'Intervallo',
      timeRange: 'Ultimi 15 minuti',
      streamTitle: 'Flusso eventi',
      columns: { time: 'Orario (UTC)', source: 'Sorgente', user: 'Utente', result: 'ResultType', outcome: 'Esito' },
      outcome: { failed: 'fallito', success: 'riuscito' },
      resultCodeNote:
        'ResultType: codici di esito del sign-in documentati (0 = riuscito; 50126 = nome utente o password non validi).',
      tilesTitle: 'Metriche'
    },
    tiles: { events: 'Eventi', failed: 'Falliti', sources: 'Sorgenti', users: 'Account distinti' },
    tableTitle: 'Correlazione per sorgente',
    tableColumns: {
      source: 'Sorgente',
      attempts: 'Tentativi',
      failed: 'Falliti',
      users: 'Account',
      peak: 'Picco/min',
      signal: 'Segnale'
    },
    signalNames: {
      spraying: 'Password spraying',
      stuffing: 'Credential stuffing / brute force',
      normal: 'Uso ordinario'
    },
    prompt: 'Quale sorgente mostra il segnale di password spraying?',
    promptHint: 'Tocca la sorgente che provi a classificare, poi confronta.',
    reveal: 'Confronta',
    reset: 'Azzera',
    verdict: (chosen, correct) =>
      correct !== null && chosen === correct
        ? 'La tua scelta coincide con la sorgente che il motore segnala come spraying.'
        : 'La tua scelta differisce da quella del motore: rileggi la correlazione per sorgente.',
    classification: 'Lettura del motore',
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
      'Provenienza: eventi simulati (dataset sintetico versione {version}); metriche calcolate; segnali derivati per sorgente.',
    relatedGuide: 'Guida: attacchi online e difese',
    relatedSimulation: 'Simulazione: accessi falliti SSO',
    assessmentLink: 'Verifica',
    referencesTitle: 'Riferimenti'
  },
  en: {
    title: 'SIEM event correlation',
    summary:
      'Read a synthetic sign-in stream in a SIEM console, correlate events by source and spot password spraying before comparing with the engine. No real data.',
    banner:
      'Synthetic data: documentation addresses (RFC 5737) and @example.com users. No real logs, no system queried, no network.',
    briefing:
      'A SIEM console collects sign-ins from several sources. One source tries many different accounts with a single attempt each (password spraying): tell it apart from credential stuffing against a few accounts and from ordinary use. Decide before you see the engine’s read.',
    datasetLabel: 'Case',
    console: {
      name: 'cracklab · siem',
      path: 'auth-events · sso.northwind.example',
      tag: 'Simulation',
      queryLabel: 'Query',
      query:
        'SigninLogs | where AppDisplayName == "SSO" | project TimeGenerated, IPAddress, UserPrincipalName, ResultType | sort by TimeGenerated asc',
      timeRangeLabel: 'Time range',
      timeRange: 'Last 15 minutes',
      streamTitle: 'Event stream',
      columns: { time: 'Time (UTC)', source: 'Source', user: 'User', result: 'ResultType', outcome: 'Outcome' },
      outcome: { failed: 'failed', success: 'success' },
      resultCodeNote:
        'ResultType: documented sign-in result codes (0 = success; 50126 = invalid username or password).',
      tilesTitle: 'Metrics'
    },
    tiles: { events: 'Events', failed: 'Failed', sources: 'Sources', users: 'Distinct accounts' },
    tableTitle: 'Correlation by source',
    tableColumns: {
      source: 'Source',
      attempts: 'Attempts',
      failed: 'Failed',
      users: 'Accounts',
      peak: 'Peak/min',
      signal: 'Signal'
    },
    signalNames: {
      spraying: 'Password spraying',
      stuffing: 'Credential stuffing / brute force',
      normal: 'Ordinary use'
    },
    prompt: 'Which source shows the password-spraying signal?',
    promptHint: 'Tap the source you are classifying, then compare.',
    reveal: 'Compare',
    reset: 'Reset',
    verdict: (chosen, correct) =>
      correct !== null && chosen === correct
        ? 'Your choice matches the source the engine flags as spraying.'
        : 'Your choice differs from the engine’s: reread the per-source correlation.',
    classification: 'Engine read',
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
      'Provenance: simulated events (synthetic dataset version {version}); metrics computed; signals derived per source.',
    relatedGuide: 'Guide: online attacks and defenses',
    relatedSimulation: 'Simulation: SSO failed sign-ins',
    assessmentLink: 'Assessment',
    referencesTitle: 'References'
  }
};

/** Real, allow-listed references on password spraying and SIEM correlation. */
export const siemReferences: readonly { label: string; url: string }[] = [
  {
    label: 'MITRE ATT&CK — T1110.003 Brute Force: Password Spraying',
    url: 'https://attack.mitre.org/techniques/T1110/003/'
  },
  {
    label: 'CISA — Decider / Analyzing authentication telemetry (AA22-074A)',
    url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-074a'
  },
  {
    label: 'NIST SP 800-63B — Digital Identity Guidelines (throttling and monitoring)',
    url: 'https://pages.nist.gov/800-63-3/sp800-63b.html'
  },
  {
    label: 'Microsoft Entra — Sign-in error codes (ResultType), e.g. 50126',
    url: 'https://learn.microsoft.com/entra/identity-platform/reference-error-codes'
  }
];

type Parts = [string, string, string, string, string, string];

/** Prose about the spraying source, with the engine's numbers interpolated. */
export function siemFeedback(language: Language, a: SiemAnalysis): Parts {
  const it = language === 'it';
  const spray: SourceStat | undefined = a.perSource.find((s) => s.signal === 'spraying');
  const src = spray?.source ?? (it ? 'nessuna' : 'none');
  const base = it
    ? `${a.events} eventi da ${a.sources} sorgenti su ${a.users} account distinti in ${a.windowSeconds} s; ${a.failed} falliti. La sorgente ${src} tocca ${spray?.users ?? 0} account con ${spray?.attempts ?? 0} tentativi.`
    : `${a.events} events from ${a.sources} sources across ${a.users} distinct accounts within ${a.windowSeconds} s; ${a.failed} failed. Source ${src} touches ${spray?.users ?? 0} accounts with ${spray?.attempts ?? 0} attempts.`;
  return it
    ? [
        base,
        `Una sola sorgente (${src}) che prova molti account diversi con circa un tentativo ciascuno, quasi tutti falliti, è la forma del password spraying: poche prove per account per restare sotto le soglie di blocco.`,
        'Un bilanciatore o un proxy che aggrega più client dietro un solo IP; un test automatico mal configurato; una scansione legittima. La forma non prova l’intento.',
        'Se le password provate sono comuni, se altri IP condividono lo stesso schema, la geolocalizzazione della sorgente, se qualche tentativo è poi riuscito.',
        'Non si conclude che l’account sia compromesso né si attribuisce l’attività a un attore: si osserva solo un IP che prova molti account.',
        'Correla per sorgente e per account, applica throttling e blocco progressivo, imponi MFA resistente al phishing e monitora i picchi. Verifica successiva: la sorgente cessa e nessun account cede.'
      ]
    : [
        base,
        `A single source (${src}) trying many different accounts with about one attempt each, almost all failing, is the shape of password spraying: few tries per account to stay under lockout thresholds.`,
        'A load balancer or proxy aggregating many clients behind one IP; a misconfigured automated test; a legitimate scan. The shape does not prove intent.',
        'Whether the tried passwords are common, whether other IPs share the same pattern, the source’s geolocation, whether any attempt later succeeded.',
        'You do not conclude an account is compromised nor attribute the activity to an actor: you only observe one IP trying many accounts.',
        'Correlate by source and by account, apply throttling and progressive lockout, enforce phishing-resistant MFA and monitor the peaks. Follow-up check: the source stops and no account gives way.'
      ];
}
