import type { Language } from '../store';
import type {
  Confidence,
  GuideKey,
  Justified,
  LocalizedEvidence,
  MistakeClass,
  ReplayDecision,
  ReportStrings
} from './caseReplay';

/**
 * Bilingual copy for the case notebook / decision-replay lab. The justified decisions, the replay
 * steps and the mistake classification come from the engine (`caseReplay`); only the prose is fixed
 * here. The case mirrors the identity-triage narrative. All data is synthetic and inert.
 */

type Parts = [string, string, string, string, string, string];

export interface CaseReplayUi {
  title: string;
  summary: string;
  banner: string;
  briefing: string;
  evidence: Record<string, LocalizedEvidence>;
  leanNames: Record<'benign' | 'suspicious' | 'neutral', string>;
  guideLinks: Record<GuideKey, { label: string; href: string }>;
  decisionNames: Record<ReplayDecision, string>;
  decisionBrief: Record<ReplayDecision, string>;
  confidenceNames: Record<Confidence, string>;
  notebook: {
    title: string;
    hint: string;
    include: string;
    remove: string;
    included: string;
    empty: string;
    observationLabel: string;
    interpretationLabel: string;
    learnMore: string;
  };
  replay: {
    title: string;
    intro: string;
    step: (i: number, n: number) => string;
    justifiedLabel: string;
    bestAlternative: string;
    prev: string;
    next: string;
    note: string;
  };
  decide: {
    legend: string;
    compare: string;
    reset: string;
    verdict: (chosen: ReplayDecision, justified: ReplayDecision) => string;
  };
  explain: {
    title: string;
    mistakeNames: Record<MistakeClass, string>;
    text: (cls: MistakeClass, justified: Justified) => { body: string; link: GuideKey };
  };
  report: {
    title: string;
    formatLabel: string;
    markdown: string;
    json: string;
    redactLabel: string;
    previewLabel: string;
    download: string;
    fileName: (format: 'markdown' | 'json') => string;
    rationalePlaceholder: string;
  };
  reportStrings: ReportStrings;
  feedbackTitle: string;
  parts: Parts;
  feedback: (justified: Justified, cls: MistakeClass) => Parts;
  provenance: string;
  relatedGuide: string;
  relatedSimulation: string;
  assessmentLink: string;
}

const itEvidence: Record<string, LocalizedEvidence> = {
  E1: {
    label: 'Primi accessi falliti',
    observation: 'Alle 09:00 UTC l’account marco.rossi@corp.example inizia a generare eventi 4625 su PC-HR-07.',
    interpretation: 'Accessi falliti: può essere un errore dell’utente o un tentativo esterno.'
  },
  E2: {
    label: 'Raffica di 4625',
    observation: 'In circa due minuti si contano 8 eventi 4625 consecutivi dallo stesso host.',
    interpretation:
      'Una raffica ravvicinata è compatibile con tentativi ripetuti, ma anche con un client mal configurato.'
  },
  E3: {
    label: 'Accesso riuscito',
    observation: 'Subito dopo la raffica compare un evento 4624 (accesso riuscito) per lo stesso account.',
    interpretation:
      'La sequenza raffica→successo attira l’attenzione, ma non prova che il successo sia dell’attaccante.'
  },
  E4: {
    label: 'Account privilegiato',
    observation: 'marco.rossi risulta membro del gruppo HR-Admins (privilegi elevati).',
    interpretation: 'Un account privilegiato alza l’impatto potenziale, non la probabilità di compromissione.'
  },
  E5: {
    label: 'L’utente risponde',
    observation:
      'Contattato, l’utente riferisce di aver digitato più volte la password sbagliata dopo un cambio recente.',
    interpretation: 'Spiegazione benigna plausibile e non esclusa: tiene bassa la confidenza.'
  },
  E6: {
    label: 'Nessuna propagazione',
    observation: 'Non risultano accessi da località o dispositivi nuovi, né altri account coinvolti.',
    interpretation: 'L’assenza di propagazione riduce i segnali di una compromissione in corso.'
  }
};

const enEvidence: Record<string, LocalizedEvidence> = {
  E1: {
    label: 'First failed logons',
    observation: 'At 09:00 UTC the account marco.rossi@corp.example starts generating 4625 events on PC-HR-07.',
    interpretation: 'Failed logons: this may be user error or an external attempt.'
  },
  E2: {
    label: 'Burst of 4625',
    observation: 'Over about two minutes there are 8 consecutive 4625 events from the same host.',
    interpretation: 'A tight burst is consistent with repeated attempts, but also with a misconfigured client.'
  },
  E3: {
    label: 'Successful logon',
    observation: 'Right after the burst a 4624 event (successful logon) appears for the same account.',
    interpretation: 'The burst→success sequence draws attention, but does not prove the success was the attacker’s.'
  },
  E4: {
    label: 'Privileged account',
    observation: 'marco.rossi is a member of the HR-Admins group (elevated privileges).',
    interpretation: 'A privileged account raises the potential impact, not the probability of compromise.'
  },
  E5: {
    label: 'The user responds',
    observation: 'When contacted, the user reports mistyping their password several times after a recent change.',
    interpretation: 'A plausible benign explanation that is not excluded: it keeps confidence low.'
  },
  E6: {
    label: 'No propagation',
    observation: 'There are no logons from new locations or devices, and no other accounts are involved.',
    interpretation: 'The absence of propagation lowers the signals of an ongoing compromise.'
  }
};

export const caseReplayUi: Record<Language, CaseReplayUi> = {
  it: {
    title: 'Taccuino del caso e replay della decisione',
    summary:
      'Raccogli le evidenze di un incidente sintetico in un taccuino, poi riproduci il caso passo per passo: a ogni evidenza vedi quale decisione era giustificata in quel momento e componi un report.',
    banner:
      'Caso sintetico (stessa narrazione di identity-triage): account @corp.example, host PC-HR-07, eventi 4625/4624. Nessun dato reale, nessuna persistenza, nessuna rete.',
    briefing:
      'Una conclusione va sostenuta dalle evidenze disponibili in quel momento, non dal senno di poi. Aggiungi le evidenze al taccuino, riproduci il caso passo per passo per vedere la decisione giustificata a ogni stadio, poi decidi e confronta: lo strumento spiega lo scarto rispetto alla decisione giustificata e genera un report.',
    evidence: itEvidence,
    leanNames: { benign: 'Verso benigno', suspicious: 'Verso sospetto', neutral: 'Neutro' },
    guideLinks: {
      events: { label: 'Visualizzatore eventi (4625/4624)', href: '/laboratori/eventi-autenticazione/' },
      'iam-detection': { label: 'Guida: identità, privilegi e rilevamento', href: '/guida/iam-detection/' },
      'online-attacks': { label: 'Guida: attacchi online e difese', href: '/guida/online-attacks/' },
      triage: { label: 'Simulazione: triage delle identità', href: '/simula/identity-triage/' }
    },
    decisionNames: { close: 'Chiudi come benigno', verify: 'Verifica ed escala', declare: 'Dichiara compromesso' },
    decisionBrief: {
      close: 'Nessun segnale sospetto: trattare come attività ordinaria.',
      verify: 'Segnale da approfondire: verifica con l’utente e il contesto prima di concludere.',
      declare: 'Afferma una compromissione accertata (richiede prove che qui non ci sono).'
    },
    confidenceNames: { low: 'bassa', medium: 'media', high: 'alta' },
    notebook: {
      title: 'Taccuino delle evidenze',
      hint: 'Aggiungi le evidenze che ritieni rilevanti. Ogni voce distingue il fatto osservato dall’interpretazione.',
      include: 'Aggiungi al taccuino',
      remove: 'Togli dal taccuino',
      included: 'Nel taccuino',
      empty: 'Il taccuino è vuoto.',
      observationLabel: 'Osservazione (fatto)',
      interpretationLabel: 'Interpretazione (ipotesi)',
      learnMore: 'Approfondisci'
    },
    replay: {
      title: 'Replay della decisione',
      intro:
        'Scorri le evidenze nell’ordine in cui sono emerse. A ogni passo vedi la decisione giustificata dalle sole evidenze disponibili fino a quel momento.',
      step: (i, n) => `Passo ${i} di ${n}`,
      justifiedLabel: 'Decisione giustificata ora',
      bestAlternative: 'Alternativa migliore a questo stadio',
      prev: 'Indietro',
      next: 'Avanti',
      note: 'La decisione giustificata non supera mai «Verifica ed escala»: questa evidenza non prova una compromissione.'
    },
    decide: {
      legend: 'Qual è la tua decisione finale sul caso?',
      compare: 'Confronta con la decisione giustificata',
      reset: 'Azzera',
      verdict: (chosen, justified) =>
        chosen === justified
          ? 'La tua decisione coincide con quella giustificata dall’evidenza.'
          : 'La tua decisione differisce da quella giustificata: leggi la spiegazione qui sotto.'
    },
    explain: {
      title: 'Spiegazione dell’errore',
      mistakeNames: {
        match: 'Decisione giustificata',
        overclaim: 'Hai concluso più di quanto l’evidenza sostenga',
        underclaim: 'Hai sottovalutato un segnale reale',
        overcaution: 'Hai escalato un caso benigno'
      },
      text: (cls, justified) => {
        if (cls === 'match')
          return {
            body: `La decisione coincide con «${justified.decision === 'close' ? 'Chiudi come benigno' : 'Verifica ed escala'}» a confidenza ${justified.confidence === 'low' ? 'bassa' : justified.confidence === 'medium' ? 'media' : 'alta'}: hai fermato la conclusione dove si ferma l’evidenza.`,
            link: 'triage'
          };
        if (cls === 'overclaim')
          return {
            body: 'Dichiarare una compromissione richiede prove che qui non esistono: una raffica di accessi falliti seguita da un successo è correlazione, non causa, e una spiegazione benigna (l’utente che sbaglia la password) resta non esclusa. Il privilegio elevato aumenta l’impatto, non la probabilità.',
            link: 'iam-detection'
          };
        if (cls === 'underclaim')
          return {
            body: 'Chiudere come benigno ignora un segnale reale: la sequenza raffica→successo su un account privilegiato merita almeno una verifica con l’utente e il contesto prima di archiviare.',
            link: 'online-attacks'
          };
        return {
          body: 'Escalare un caso senza segnali sospetti genera rumore e falsi positivi: senza evidenze a sostegno, la scelta proporzionata è trattarlo come attività ordinaria.',
          link: 'triage'
        };
      }
    },
    report: {
      title: 'Report dell’incidente',
      formatLabel: 'Formato',
      markdown: 'Markdown',
      json: 'JSON',
      redactLabel: 'Reda gli identificatori sintetici (account, IP)',
      previewLabel: 'Anteprima',
      download: 'Scarica',
      fileName: (f) => `cracklab-caso.${f === 'json' ? 'json' : 'md'}`,
      rationalePlaceholder: 'Motiva la decisione in una frase (opzionale).'
    },
    reportStrings: {
      title: 'Report dell’incidente (sintetico)',
      caseLine: `Caso: identity-triage · host PC-HR-07`,
      evidenceHeading: 'Evidenze',
      interpretationHeading: 'Interpretazione',
      decisionHeading: 'Decisione',
      rationaleHeading: 'Motivazione',
      confidenceLabel: 'Confidenza giustificata',
      redacted: '[redatto]',
      decisionNames: { close: 'Chiudi come benigno', verify: 'Verifica ed escala', declare: 'Dichiara compromesso' },
      confidenceNames: { low: 'bassa', medium: 'media', high: 'alta' }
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
    feedback: (justified) => [
      'Il taccuino separa i fatti (osservazioni) dalle ipotesi (interpretazioni) e il replay mostra la decisione giustificata a ogni stadio.',
      `Alla fine del caso l’evidenza giustifica «${justified.decision === 'close' ? 'Chiudi come benigno' : 'Verifica ed escala'}» a confidenza ${justified.confidence === 'low' ? 'bassa' : 'media'}.`,
      'Restano aperte sia la pista benigna (errore dell’utente) sia quella malevola (tentativo esterno): nessuna è esclusa dall’evidenza raccolta.',
      'Mancano: l’esito della verifica con l’utente, l’origine degli accessi falliti e un controllo degli altri account dello stesso host.',
      'La raffica e il privilegio elevato non bastano a dichiarare una compromissione: sarebbe una conclusione non giustificata.',
      'Verifica con l’utente e il ruolo, poi escala se la pista benigna cade; conserva le evidenze (report) e ricontrolla gli accessi recenti dell’account.'
    ],
    provenance:
      'Provenienza: caso simulato (dataset sintetico versione {version}); decisione giustificata e replay derivati dalla timeline con una regola esplicita, non da un sistema reale.',
    relatedGuide: 'Guida: identità, privilegi e rilevamento',
    relatedSimulation: 'Simulazione: triage delle identità',
    assessmentLink: 'Verifica'
  },
  en: {
    title: 'Case notebook and decision replay',
    summary:
      'Collect a synthetic incident’s evidence in a notebook, then replay the case step by step: at each piece of evidence you see which decision was justified at that moment, and you build a report.',
    banner:
      'Synthetic case (the identity-triage narrative): a @corp.example account, host PC-HR-07, 4625/4624 events. No real data, no persistence, no network.',
    briefing:
      'A conclusion must be supported by the evidence available at the time, not by hindsight. Add evidence to the notebook, replay the case step by step to see the justified decision at each stage, then decide and compare: the tool explains the gap from the justified decision and builds a report.',
    evidence: enEvidence,
    leanNames: { benign: 'Leans benign', suspicious: 'Leans suspicious', neutral: 'Neutral' },
    guideLinks: {
      events: { label: 'Event Viewer (4625/4624)', href: '/laboratori/eventi-autenticazione/' },
      'iam-detection': { label: 'Guide: identity, privilege and detection', href: '/guida/iam-detection/' },
      'online-attacks': { label: 'Guide: online attacks and defenses', href: '/guida/online-attacks/' },
      triage: { label: 'Simulation: identity triage', href: '/simula/identity-triage/' }
    },
    decisionNames: { close: 'Close as benign', verify: 'Verify and escalate', declare: 'Declare compromised' },
    decisionBrief: {
      close: 'No suspicious signal: treat as ordinary activity.',
      verify: 'A signal to look into: verify with the user and context before concluding.',
      declare: 'Asserts an established compromise (needs proof that is absent here).'
    },
    confidenceNames: { low: 'low', medium: 'medium', high: 'high' },
    notebook: {
      title: 'Evidence notebook',
      hint: 'Add the evidence you find relevant. Each entry separates the observed fact from the interpretation.',
      include: 'Add to notebook',
      remove: 'Remove from notebook',
      included: 'In the notebook',
      empty: 'The notebook is empty.',
      observationLabel: 'Observation (fact)',
      interpretationLabel: 'Interpretation (hypothesis)',
      learnMore: 'Learn more'
    },
    replay: {
      title: 'Decision replay',
      intro:
        'Step through the evidence in the order it emerged. At each step you see the decision justified by only the evidence available so far.',
      step: (i, n) => `Step ${i} of ${n}`,
      justifiedLabel: 'Decision justified now',
      bestAlternative: 'Best alternative at this stage',
      prev: 'Back',
      next: 'Next',
      note: 'The justified decision never exceeds “Verify and escalate”: this evidence does not prove a compromise.'
    },
    decide: {
      legend: 'What is your final decision on the case?',
      compare: 'Compare with the justified decision',
      reset: 'Reset',
      verdict: (chosen, justified) =>
        chosen === justified
          ? 'Your decision matches the one the evidence justifies.'
          : 'Your decision differs from the justified one: read the explanation below.'
    },
    explain: {
      title: 'Explain my mistake',
      mistakeNames: {
        match: 'Justified decision',
        overclaim: 'You concluded more than the evidence supports',
        underclaim: 'You underweighted a real signal',
        overcaution: 'You escalated a benign case'
      },
      text: (cls, justified) => {
        if (cls === 'match')
          return {
            body: `Your decision matches “${justified.decision === 'close' ? 'Close as benign' : 'Verify and escalate'}” at ${justified.confidence} confidence: you stopped the conclusion where the evidence stops.`,
            link: 'triage'
          };
        if (cls === 'overclaim')
          return {
            body: 'Declaring a compromise needs proof that is absent here: a burst of failed logons followed by a success is correlation, not cause, and a benign explanation (the user mistyping their password) is not excluded. Elevated privilege raises the impact, not the probability.',
            link: 'iam-detection'
          };
        if (cls === 'underclaim')
          return {
            body: 'Closing as benign ignores a real signal: a burst→success sequence on a privileged account warrants at least a check with the user and the context before filing it away.',
            link: 'online-attacks'
          };
        return {
          body: 'Escalating a case with no suspicious signal creates noise and false positives: with no supporting evidence, the proportionate choice is to treat it as ordinary activity.',
          link: 'triage'
        };
      }
    },
    report: {
      title: 'Incident report',
      formatLabel: 'Format',
      markdown: 'Markdown',
      json: 'JSON',
      redactLabel: 'Redact synthetic identifiers (account, IP)',
      previewLabel: 'Preview',
      download: 'Download',
      fileName: (f) => `cracklab-case.${f === 'json' ? 'json' : 'md'}`,
      rationalePlaceholder: 'State the reason for your decision in one sentence (optional).'
    },
    reportStrings: {
      title: 'Incident report (synthetic)',
      caseLine: `Case: identity-triage · host PC-HR-07`,
      evidenceHeading: 'Evidence',
      interpretationHeading: 'Interpretation',
      decisionHeading: 'Decision',
      rationaleHeading: 'Rationale',
      confidenceLabel: 'Justified confidence',
      redacted: '[redacted]',
      decisionNames: { close: 'Close as benign', verify: 'Verify and escalate', declare: 'Declare compromised' },
      confidenceNames: { low: 'low', medium: 'medium', high: 'high' }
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
    feedback: (justified) => [
      'The notebook separates facts (observations) from hypotheses (interpretations), and the replay shows the justified decision at each stage.',
      `At the end of the case the evidence justifies “${justified.decision === 'close' ? 'Close as benign' : 'Verify and escalate'}” at ${justified.confidence} confidence.`,
      'Both the benign track (user error) and the malicious one (external attempt) remain open: neither is excluded by the evidence collected.',
      'Missing: the result of the check with the user, the origin of the failed logons and a review of the other accounts on the same host.',
      'The burst and the elevated privilege are not enough to declare a compromise: that would be an unjustified conclusion.',
      'Verify with the user and the role, then escalate if the benign track falls; keep the evidence (report) and review the account’s recent sign-ins.'
    ],
    provenance:
      'Provenance: simulated case (synthetic dataset version {version}); justified decision and replay derived from the timeline with an explicit rule, not from a real system.',
    relatedGuide: 'Guide: identity, privilege and detection',
    relatedSimulation: 'Simulation: identity triage',
    assessmentLink: 'Assessment'
  }
};
