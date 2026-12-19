import type { Language } from '../store';

export type TraceStep = { title: string; detail: string };

export const causalTraceUi = {
  it: { title: 'Flusso causale', current: 'Fase attuale' },
  en: { title: 'Causal flow', current: 'Current stage' }
} as const;

export function portalTrace(language: Language, step: string, loggedOut: boolean): readonly TraceStep[] {
  return language === 'it'
    ? [
        {
          title: 'Identità',
          detail: 'Il portale riceve una richiesta sintetica: chi accede e quali credenziali dichiara.'
        },
        {
          title: 'Verifica del fattore',
          detail: 'Il fattore selezionato e il percorso di recupero determinano quali controlli vengono eseguiti.'
        },
        {
          title: 'Decisione e sessione',
          detail:
            step === 'result'
              ? loggedOut
                ? 'La sessione simulata è stata terminata.'
                : 'Il portale ha elaborato la richiesta; leggi il risultato e i limiti nel pannello sottostante.'
              : 'Conferma la richiesta nel portale per osservare l’esito e l’eventuale sessione.'
        }
      ]
    : [
        {
          title: 'Identity',
          detail: 'The portal receives a synthetic request: who is signing in and what credentials are claimed.'
        },
        {
          title: 'Factor verification',
          detail: 'The selected factor and recovery path determine which checks run.'
        },
        {
          title: 'Decision and session',
          detail:
            step === 'result'
              ? loggedOut
                ? 'The simulated session has ended.'
                : 'The portal has evaluated the request; read the outcome and limits in the panel below.'
              : 'Confirm the request in the portal to observe the outcome and possible session.'
        }
      ];
}

export function conditionalTrace(language: Language, evaluated: boolean): readonly TraceStep[] {
  return language === 'it'
    ? [
        {
          title: 'Segnali di accesso',
          detail: 'Rischio, dispositivo e posizione descrivono il contesto della richiesta sintetica.'
        },
        {
          title: 'Policy',
          detail:
            'Le policy abilitate vengono valutate insieme. Un blocco prevale e gli altri controlli applicabili si combinano.'
        },
        {
          title: 'Decisione',
          detail: evaluated
            ? 'Il motore ha valutato i segnali e le policy: consulta il report What If.'
            : 'Avvia il What If per vedere quali policy si applicano e il risultato.'
        }
      ]
    : [
        {
          title: 'Sign-in signals',
          detail: 'Risk, device and location describe the context of the synthetic request.'
        },
        {
          title: 'Policy',
          detail: 'Enabled policies are evaluated together. A block wins and other applicable controls are combined.'
        },
        {
          title: 'Decision',
          detail: evaluated
            ? 'The engine has evaluated signals and policies: inspect the What If report.'
            : 'Run What If to see the applicable policies and outcome.'
        }
      ];
}

export function federationTrace(language: Language, revealed: boolean): readonly TraceStep[] {
  return language === 'it'
    ? [
        {
          title: 'Emittente',
          detail: 'Il provider di identità emette un token di esempio; confronta l’emittente con quello atteso.'
        },
        {
          title: 'Token e claim',
          detail: 'Il servizio riceve il token: esamina claim, validità temporale e riferimento univoco.'
        },
        {
          title: 'Controlli del servizio',
          detail: 'Confronta emittente, audience, scadenza, firma e replay prima di decidere.'
        },
        {
          title: 'Esito',
          detail: revealed
            ? 'Confronto completato: il pannello dei controlli mostra le motivazioni del motore.'
            : 'L’esito ragionato sarà disponibile dopo il confronto.'
        }
      ]
    : [
        {
          title: 'Issuer',
          detail: 'The identity provider issues a sample token; compare the issuer to the expected one.'
        },
        {
          title: 'Token and claims',
          detail: 'The service receives the token: inspect claims, time validity and the unique reference.'
        },
        {
          title: 'Service checks',
          detail: 'Compare issuer, audience, expiry, signature and replay before deciding.'
        },
        {
          title: 'Outcome',
          detail: revealed
            ? 'Comparison complete: the checks panel shows the engine’s reasoning.'
            : 'The reasoned outcome becomes available after comparison.'
        }
      ];
}

export function vaultTrace(language: Language, changed: boolean): readonly TraceStep[] {
  return language === 'it'
    ? [
        {
          title: 'Voce selezionata',
          detail: 'Osserva la voce di esempio nel vault: identificatore, età e proprietà della credenziale.'
        },
        {
          title: 'Contromisura',
          detail: 'Ruota la credenziale o modifica il secondo fattore e confronta il comportamento del motore.'
        },
        {
          title: 'Nuova valutazione',
          detail: changed
            ? 'La configurazione della voce è cambiata. Il punteggio e i totali sono ricalcolati dal dataset.'
            : 'Dopo una modifica, il report riflette le nuove condizioni del vault.'
        }
      ]
    : [
        {
          title: 'Selected entry',
          detail: 'Inspect the sample vault entry: identifier, age and credential properties.'
        },
        {
          title: 'Countermeasure',
          detail: 'Rotate the credential or change the second factor and compare what the engine reports.'
        },
        {
          title: 'New assessment',
          detail: changed
            ? 'The entry configuration changed. The score and totals are recalculated from the dataset.'
            : 'After a change, the report reflects the new vault conditions.'
        }
      ];
}
