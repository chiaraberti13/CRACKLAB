import type { Language } from '../store';
import type { DetailFieldKey, DetailSectionKey } from './identityTriage';

/**
 * Copy for the simulated desktop used by the identity triage scenario: a monitor alert, an Event Viewer
 * (log tree, event list, General/Details panes) and a directory console (users, groups, Member Of).
 * The tools imitate the layout and the documented field names of the real ones; no brand, logo or
 * real system is involved and every value shown is synthetic.
 */
export interface DesktopUi {
  taskbar: string;
  apps: { monitor: string; viewer: string; directory: string; notebook: string };
  alert: { title: string; body: (account: string, host: string) => string; open: string };
  viewer: {
    windowTitle: string;
    menu: [string, string, string, string];
    tree: { root: string; custom: string; windows: string; application: string; security: string; system: string };
    emptyLog: string;
    listTitle: (n: number) => string;
    columns: { level: string; dateTime: string; source: string; eventId: string; category: string };
    levels: { failed: string; success: string };
    category: string;
    filterOpen: string;
    filterClear: string;
    filterTitle: string;
    eventIds: string;
    tabs: { general: string; details: string };
    intro: { failed: string; success: string };
    sections: Record<DetailSectionKey, string>;
    fields: Record<DetailFieldKey, string>;
    failureReason: string;
    actions: string;
    copy: string;
    uncopy: string;
    inNotebook: string;
    selectHint: string;
    friendlyView: string;
    note: string;
  };
  directory: {
    windowTitle: string;
    tree: { root: string; users: string; groups: string };
    columns: { name: string; type: string; description: string };
    userType: string;
    tabs: { general: string; memberOf: string };
    memberOfTitle: string;
    elevatedGroup: string;
    notElevated: string;
    selectHint: string;
    descriptions: Record<'hr-admin' | 'hr-operator' | 'helpdesk' | 'service', string>;
    note: string;
  };
}

export const desktopUi: Record<Language, DesktopUi> = {
  it: {
    taskbar: 'Barra delle applicazioni simulata',
    apps: {
      monitor: 'Monitor accessi',
      viewer: 'Visualizzatore eventi',
      directory: 'Utenti e gruppi',
      notebook: 'Taccuino'
    },
    alert: {
      title: 'Evento da investigare',
      body: (a, h) => `Molti accessi falliti e un accesso riuscito su ${h}. Account più coinvolto: ${a}.`,
      open: 'Apri il Visualizzatore eventi'
    },
    viewer: {
      windowTitle: 'Visualizzatore eventi (simulato)',
      menu: ['File', 'Azione', 'Visualizza', 'Guida'],
      tree: {
        root: 'Visualizzatore eventi (locale)',
        custom: 'Visualizzazioni personalizzate',
        windows: 'Registri di Windows',
        application: 'Applicazione',
        security: 'Sicurezza',
        system: 'Sistema'
      },
      emptyLog: 'Nessun evento sintetico in questo registro.',
      listTitle: (n) => `Sicurezza · ${n} eventi`,
      columns: {
        level: 'Parole chiave',
        dateTime: 'Data e ora',
        source: 'Origine',
        eventId: 'ID evento',
        category: 'Categoria attività'
      },
      levels: { failed: 'Controllo non riuscito', success: 'Controllo riuscito' },
      category: 'Accesso',
      filterOpen: 'Filtra registro corrente…',
      filterClear: 'Cancella filtro',
      filterTitle: 'Filtro del registro',
      eventIds: 'ID evento',
      tabs: { general: 'Generale', details: 'Dettagli' },
      intro: { failed: 'Impossibile eseguire l’accesso di un account.', success: 'Accesso di un account eseguito.' },
      sections: {
        subject: 'Soggetto:',
        // In a 4625 the "Logon Type:" line has no header of its own (verified on Microsoft Learn).
        logonLine: '',
        logonInfo: 'Informazioni di accesso:',
        accountFailed: 'Account per cui l’accesso non è riuscito:',
        newLogon: 'Nuovo accesso:',
        failure: 'Informazioni sull’errore:',
        process: 'Informazioni sul processo:',
        network: 'Informazioni di rete:',
        auth: 'Informazioni dettagliate sull’autenticazione:'
      },
      fields: {
        securityId: 'ID sicurezza',
        accountName: 'Nome account',
        accountDomain: 'Dominio account',
        logonId: 'ID accesso',
        logonType: 'Tipo di accesso',
        failureReason: 'Motivo dell’errore',
        status: 'Stato',
        subStatus: 'Stato secondario',
        callerPid: 'ID processo chiamante',
        callerName: 'Nome processo chiamante',
        workstation: 'Nome workstation',
        sourceAddress: 'Indirizzo di rete di origine',
        sourcePort: 'Porta di origine',
        logonProcess: 'Processo di accesso',
        authPackage: 'Pacchetto di autenticazione',
        packageName: 'Nome pacchetto (solo NTLM)',
        keyLength: 'Lunghezza chiave'
      },
      failureReason: 'Nome utente sconosciuto o password errata.',
      actions: 'Azioni',
      copy: 'Copia nel taccuino',
      uncopy: 'Rimuovi dal taccuino',
      inNotebook: 'Nel taccuino',
      selectHint: 'Seleziona un evento nell’elenco per leggerne il testo.',
      friendlyView: 'Dati dell’evento',
      note: 'Strumento simulato: campi, sezioni e codici seguono la documentazione Microsoft degli eventi 4625/4624 (verificata); i valori sono inventati.'
    },
    directory: {
      windowTitle: 'Utenti e gruppi della directory (simulato)',
      tree: { root: 'corp.example', users: 'Utenti', groups: 'Gruppi' },
      columns: { name: 'Nome', type: 'Tipo', description: 'Descrizione' },
      userType: 'Utente',
      tabs: { general: 'Generale', memberOf: 'Membro di' },
      memberOfTitle: 'Appartenenza ai gruppi',
      elevatedGroup: 'Gruppo con privilegi elevati secondo la policy sintetica: da verificare',
      notElevated: 'Nessun privilegio elevato',
      selectHint: 'Seleziona un account per aprirne le proprietà.',
      descriptions: {
        'hr-admin': 'Amministrazione risorse umane',
        'hr-operator': 'Operatore risorse umane',
        helpdesk: 'Assistenza utenti',
        service: 'Account di servizio per i backup'
      },
      note: 'Il ruolo si legge nell’appartenenza ai gruppi della directory, non nel nome dell’account.'
    }
  },
  en: {
    taskbar: 'Simulated taskbar',
    apps: { monitor: 'Sign-in monitor', viewer: 'Event Viewer', directory: 'Users and groups', notebook: 'Notebook' },
    alert: {
      title: 'Event to investigate',
      body: (a, h) => `Many failed sign-ins and one successful sign-in on ${h}. Most involved account: ${a}.`,
      open: 'Open Event Viewer'
    },
    viewer: {
      windowTitle: 'Event Viewer (simulated)',
      menu: ['File', 'Action', 'View', 'Help'],
      tree: {
        root: 'Event Viewer (Local)',
        custom: 'Custom Views',
        windows: 'Windows Logs',
        application: 'Application',
        security: 'Security',
        system: 'System'
      },
      emptyLog: 'No synthetic events in this log.',
      listTitle: (n) => `Security · ${n} events`,
      columns: {
        level: 'Keywords',
        dateTime: 'Date and Time',
        source: 'Source',
        eventId: 'Event ID',
        category: 'Task Category'
      },
      levels: { failed: 'Audit Failure', success: 'Audit Success' },
      category: 'Logon',
      filterOpen: 'Filter Current Log…',
      filterClear: 'Clear Filter',
      filterTitle: 'Log filter',
      eventIds: 'Event ID',
      tabs: { general: 'General', details: 'Details' },
      intro: { failed: 'An account failed to log on.', success: 'An account was successfully logged on.' },
      sections: {
        subject: 'Subject:',
        // In a 4625 the "Logon Type:" line has no header of its own (verified on Microsoft Learn).
        logonLine: '',
        logonInfo: 'Logon Information:',
        accountFailed: 'Account For Which Logon Failed:',
        newLogon: 'New Logon:',
        failure: 'Failure Information:',
        process: 'Process Information:',
        network: 'Network Information:',
        auth: 'Detailed Authentication Information:'
      },
      fields: {
        securityId: 'Security ID',
        accountName: 'Account Name',
        accountDomain: 'Account Domain',
        logonId: 'Logon ID',
        logonType: 'Logon Type',
        failureReason: 'Failure Reason',
        status: 'Status',
        subStatus: 'Sub Status',
        callerPid: 'Caller Process ID',
        callerName: 'Caller Process Name',
        workstation: 'Workstation Name',
        sourceAddress: 'Source Network Address',
        sourcePort: 'Source Port',
        logonProcess: 'Logon Process',
        authPackage: 'Authentication Package',
        packageName: 'Package Name (NTLM only)',
        keyLength: 'Key Length'
      },
      failureReason: 'Unknown user name or bad password.',
      actions: 'Actions',
      copy: 'Copy to notebook',
      uncopy: 'Remove from notebook',
      inNotebook: 'In notebook',
      selectHint: 'Select an event in the list to read its text.',
      friendlyView: 'Event data',
      note: 'Simulated tool: fields, sections and codes follow the documented Microsoft events 4625/4624 (verified); the values are invented.'
    },
    directory: {
      windowTitle: 'Directory users and groups (simulated)',
      tree: { root: 'corp.example', users: 'Users', groups: 'Groups' },
      columns: { name: 'Name', type: 'Type', description: 'Description' },
      userType: 'User',
      tabs: { general: 'General', memberOf: 'Member Of' },
      memberOfTitle: 'Group membership',
      elevatedGroup: 'Group with elevated rights under the synthetic policy: to verify',
      notElevated: 'No elevated rights',
      selectHint: 'Select an account to open its properties.',
      descriptions: {
        'hr-admin': 'Human resources administration',
        'hr-operator': 'Human resources operator',
        helpdesk: 'User support',
        service: 'Backup service account'
      },
      note: 'The role is read from the directory group membership, not from the account name.'
    }
  }
};
