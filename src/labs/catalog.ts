/** Shared public catalog for discovery and static routes. These are synthetic exercises. */
export const labCategories = ['credentials', 'authentication', 'authorization', 'investigation'] as const;
export type LabCategory = (typeof labCategories)[number];
export type LabLevel = 'base' | 'intermediate' | 'advanced';
type Copy = { title: string; objective: string; prerequisite: string };
type LabEntry = { slug: string; category: LabCategory; level: LabLevel; it: Copy; en: Copy };

export const labs = [
  {
    slug: 'vault-password',
    category: 'credentials',
    level: 'base',
    it: {
      title: 'Vault: salute delle credenziali',
      objective:
        'Individua credenziali deboli, riutilizzate, esposte o vecchie e osserva gli effetti delle correzioni.',
      prerequisite: 'Password e passphrase'
    },
    en: {
      title: 'Vault: credential health',
      objective: 'Find weak, reused, exposed or old credentials and observe the effect of remediation.',
      prerequisite: 'Passwords and passphrases'
    }
  },
  {
    slug: 'portale-accessi',
    category: 'authentication',
    level: 'base',
    it: {
      title: 'Portale di accesso: fattori e resistenza al phishing',
      objective: 'Confronta fattori e recupero account osservando il risultato di un accesso sintetico.',
      prerequisite: 'Fattori di autenticazione'
    },
    en: {
      title: 'Access portal: factors and phishing resistance',
      objective: 'Compare factors and account recovery by observing a synthetic sign-in outcome.',
      prerequisite: 'Authentication factors'
    }
  },
  {
    slug: 'richieste-mfa',
    category: 'authentication',
    level: 'intermediate',
    it: {
      title: 'Richieste di approvazione MFA',
      objective: 'Esamina notifiche sintetiche, confronta il numero e valuta ogni richiesta.',
      prerequisite: 'Fattori di autenticazione'
    },
    en: {
      title: 'MFA approval requests',
      objective: 'Inspect synthetic notifications, compare the number and assess each request.',
      prerequisite: 'Authentication factors'
    }
  },
  {
    slug: 'blocco-account',
    category: 'authentication',
    level: 'intermediate',
    it: {
      title: 'Policy di blocco account: soglia, durata e spraying',
      objective: 'Confronta politiche e impatto del blocco su richieste sintetiche.',
      prerequisite: 'Accessi online e difese'
    },
    en: {
      title: 'Account-lockout policy: threshold, duration and spraying',
      objective: 'Compare account-lockout policies and their effects on synthetic requests.',
      prerequisite: 'Online sign-ins and defenses'
    }
  },
  {
    slug: 'accesso-federato',
    category: 'authentication',
    level: 'advanced',
    it: {
      title: 'Ispezione accesso federato (SSO)',
      objective: 'Interpreta le claim e i controlli di un token di esempio.',
      prerequisite: 'Sessioni e federazione'
    },
    en: {
      title: 'Federated sign-in inspection (SSO)',
      objective: 'Interpret claims and checks of a sample identity token.',
      prerequisite: 'Sessions and federation'
    }
  },
  {
    slug: 'privilegi-iam',
    category: 'authorization',
    level: 'intermediate',
    it: {
      title: 'IAM: privilegio minimo',
      objective: 'Valuta ruoli e permessi rispetto ai requisiti di una missione sintetica.',
      prerequisite: 'Autenticazione e autorizzazione'
    },
    en: {
      title: 'IAM: least privilege',
      objective: 'Assess roles and permissions against a synthetic mission’s requirements.',
      prerequisite: 'Authentication and authorization'
    }
  },
  {
    slug: 'console-iam',
    category: 'authorization',
    level: 'advanced',
    it: {
      title: 'Console IAM: ruoli e separazione dei compiti',
      objective: 'Individua conflitti nei ruoli sintetici e verifica assegnazioni o revoche.',
      prerequisite: 'Privilegio minimo'
    },
    en: {
      title: 'IAM console: roles and separation of duties',
      objective: 'Find conflicting synthetic roles and verify assignments or revocations.',
      prerequisite: 'Least privilege'
    }
  },
  {
    slug: 'accesso-condizionale',
    category: 'authorization',
    level: 'advanced',
    it: {
      title: 'Accesso condizionale: zero trust e strumento «What If»',
      objective: 'Modifica condizioni e policy per valutare l’esito di accesso simulato.',
      prerequisite: 'IAM e fattori di autenticazione'
    },
    en: {
      title: 'Conditional access: zero trust and the “What If” tool',
      objective: 'Change conditions and policies to assess a simulated access outcome.',
      prerequisite: 'IAM and authentication factors'
    }
  },
  {
    slug: 'eventi-autenticazione',
    category: 'investigation',
    level: 'intermediate',
    it: {
      title: 'Visualizzatore di eventi di autenticazione',
      objective: 'Interpreta eventi sintetici 4624/4625 e confronta le ipotesi con il motore.',
      prerequisite: 'Accessi online ed eventi'
    },
    en: {
      title: 'Authentication event viewer',
      objective: 'Interpret synthetic 4624/4625 events and compare hypotheses with the engine.',
      prerequisite: 'Online sign-ins and events'
    }
  },
  {
    slug: 'correlazione-siem',
    category: 'investigation',
    level: 'advanced',
    it: {
      title: 'Correlazione eventi SIEM',
      objective: 'Correla gli eventi sintetici per sorgente e valuta il segnale di rischio.',
      prerequisite: 'Eventi di autenticazione'
    },
    en: {
      title: 'SIEM event correlation',
      objective: 'Correlate synthetic events by source and evaluate the risk signal.',
      prerequisite: 'Authentication events'
    }
  },
  {
    slug: 'taccuino-caso',
    category: 'investigation',
    level: 'advanced',
    it: {
      title: 'Taccuino del caso e replay della decisione',
      objective: 'Raccogli evidenze, ripercorri un caso sintetico e documenta la decisione.',
      prerequisite: 'Correlazione e interpretazione delle evidenze'
    },
    en: {
      title: 'Case notebook and decision replay',
      objective: 'Collect evidence, replay a synthetic case and document the decision.',
      prerequisite: 'Evidence correlation and interpretation'
    }
  }
] as const satisfies readonly LabEntry[];
