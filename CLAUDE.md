# Istruzioni Claude Code

@./AGENTS.md
@./docs/COMPETENZE.md

Cerca e analizza le roadmap preesistenti prima di modificarle. Se non esistono, genera `docs/ROADMAP.md` dopo l’assessment; altrimenti consolida e aggiorna la roadmap nel percorso canonico. Applica il protocollo di inizializzazione e sviluppo di AGENTS.md. Non limitarti a pianificare: implementa, verifica e pubblica progressivamente su main. Mantieni la roadmap aggiornata. Comunica in italiano. Le istruzioni specifiche del progetto compatibili con questo protocollo devono essere preservate.

A ogni sessione riesamina tutte le attività residue, applica i criteri di chiusura e continua con le attività indipendenti in caso di blocco. Non creare una roadmap vuota prima dell’analisi. Non dichiarare concluso il progetto prima della validazione finale.

**Vincolo di pubblicazione (autorizzato dal proprietario).** Pubblica SEMPRE su `main`: a ogni tranche verificata esegui il push su `origin main` (fast-forward, mai force push) e verifica lo SHA remoto. Il branch di lavoro della sessione può essere usato in aggiunta, mai in sostituzione.

**Vincolo sulle simulazioni (richiesta del proprietario).** Le simulazioni devono essere realistiche e replicare strumenti reali, anche se i dati e il mondo sono finti: non form, tabelle generiche o quiz con cornice. Ogni strumento simulato deve riprodurre il layout, i flussi e i campi documentati dello strumento vero (per esempio Visualizzatore eventi con albero dei registri, elenco, riquadri Generale/Dettagli e testo reale degli eventi 4624/4625; console utenti e gruppi con «Membro di»; telefono con notifiche push; portale di accesso; console IAM; terminale con output predefinito). Nessun marchio o logo reale e nessuna esecuzione, rete o credenziale reali: dati solo sintetici e superfici etichettate «Simulazione». Ogni controllo deve avere un effetto verificabile; i valori mostrati devono essere coerenti con la documentazione dello strumento imitato, verificata su fonti primarie quando possibile.

@./docs/DESIGN_SYSTEM_CANONICO.md

**Obbligatorio:** consultare il prototipo HTML canonico indicato nel mandato prima di modificare UI/UX.
