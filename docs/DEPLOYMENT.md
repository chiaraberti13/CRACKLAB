# Deployment runbook (Vercel)

This runbook covers the one closure step that must be performed by a person in the
Vercel web dashboard: validating the production **alias promotion and rollback** for the
CrackLab demo (roadmap item CL-04). It is executed from the web UI after signing in to
Vercel; it does not require any API token and is not automated by the repository.

- Project: `cracklab` (owner `chiara11`) — dashboard
  `https://vercel.com/chiara11/cracklab/deployments`
- Production alias (public demo): `https://cracklab-pi.vercel.app`
- Candidate under validation: the latest green commit of the development branch
  (`npm run verify` + the Playwright/axe suite must be green and `npm audit` clean before
  promoting anything).

## Before you start

1. Sign in to Vercel from the browser.
2. Confirm the deployment you intend to promote is **Ready** and built from the candidate
   commit (check the commit hash on the deployment page).
3. Note the **currently promoted** production deployment (its commit hash and URL): this is
   your rollback target.

## Smoke test (run before and after each alias change)

Open the alias in a normal and a private window and verify:

- The home page loads over HTTPS with no console errors.
- A lesson (`/capisci`), the lab (`/prova`), Simulate (`/simula`) and Study (`/studia`)
  all render and respond to input.
- The optional breach lookup page loads but performs no request until explicitly consented.
- Reload once offline (service worker): the previously visited pages still open.
- The footer source/licence links point to the GitHub repository and the GPL-3.0 licence.

Record the result (pass/fail + timestamp) for both the before and after runs.

## Promote the candidate

1. On the candidate deployment page, use **Promote to Production** (or _Assign Domains_ /
   _Promote_, depending on the current dashboard wording).
2. Wait until the production alias points to the candidate (the deployment is marked
   _Current_).
3. Run the smoke test above against `https://cracklab-pi.vercel.app`.

## Roll back

1. Open the previous production deployment noted earlier.
2. Use **Promote to Production** on that previous deployment to restore the alias
   (Vercel also offers _Instant Rollback_ on the Deployments / Production view).
3. Confirm the alias is back on the previous deployment (marked _Current_).
4. Run the smoke test again and record the result.

## Acceptance (CL-04)

CL-04 is satisfied when, in a single dedicated window, you have:

- promoted the candidate to the production alias with a passing smoke test,
- rolled the alias back to the previous deployment with a passing smoke test, and
- recorded both results (deployment hashes, timestamps, pass/fail) in the roadmap evidence.

This exercise changes only the alias target; it publishes no git tag. The stable tag
(CL-07) stays blocked until CL-04, CL-05 and CL-06 are all complete.

---

# Procedura di deployment (Vercel)

Questa procedura copre l'unico passo di chiusura che deve essere eseguito da una persona
nella dashboard web di Vercel: la validazione di **promozione e rollback dell'alias** di
produzione della demo CrackLab (voce di roadmap CL-04). Si esegue dall'interfaccia web dopo
l'accesso a Vercel; non richiede alcun token API e non è automatizzata dal repository.

- Progetto: `cracklab` (owner `chiara11`) — dashboard
  `https://vercel.com/chiara11/cracklab/deployments`
- Alias di produzione (demo pubblica): `https://cracklab-pi.vercel.app`
- Candidato in validazione: l'ultimo commit verde del branch di sviluppo (`npm run verify`
  e la suite Playwright/axe devono essere verdi e `npm audit` pulito prima di promuovere).

## Prima di iniziare

1. Accedi a Vercel dal browser.
2. Verifica che il deployment da promuovere sia **Ready** e costruito dal commit candidato
   (controlla l'hash del commit nella pagina del deployment).
3. Annota il deployment di produzione **attualmente promosso** (hash del commit e URL):
   è il bersaglio del rollback.

## Smoke test (eseguilo prima e dopo ogni cambio di alias)

Apri l'alias in una finestra normale e una in incognito e verifica:

- La home si carica su HTTPS senza errori in console.
- Una lezione (`/capisci`), il laboratorio (`/prova`), Simula (`/simula`) e Studia
  (`/studia`) si visualizzano e rispondono all'input.
- La pagina facoltativa di controllo violazioni si carica ma non invia alcuna richiesta
  finché non dai consenso esplicito.
- Ricarica una volta offline (service worker): le pagine già visitate si riaprono.
- I link del footer a sorgente/licenza puntano al repository GitHub e alla licenza GPL-3.0.

Registra l'esito (superato/fallito + data e ora) per la prova prima e per quella dopo.

## Promuovere il candidato

1. Nella pagina del deployment candidato usa **Promote to Production** (oppure _Assign
   Domains_ / _Promote_, secondo la dicitura attuale della dashboard).
2. Attendi che l'alias di produzione punti al candidato (il deployment è segnato
   _Current_).
3. Esegui lo smoke test su `https://cracklab-pi.vercel.app`.

## Rollback

1. Apri il precedente deployment di produzione annotato prima.
2. Usa **Promote to Production** su quel deployment precedente per ripristinare l'alias
   (Vercel offre anche _Instant Rollback_ nella vista Deployments / Production).
3. Conferma che l'alias sia tornato al deployment precedente (segnato _Current_).
4. Esegui di nuovo lo smoke test e registra l'esito.

## Accettazione (CL-04)

CL-04 è soddisfatta quando, in un'unica finestra dedicata, hai:

- promosso il candidato sull'alias di produzione con smoke test superato,
- riportato l'alias al deployment precedente con smoke test superato, e
- registrato entrambi gli esiti (hash dei deployment, data e ora, superato/fallito)
  nelle evidenze della roadmap.

Questo esercizio modifica solo il bersaglio dell'alias; non pubblica alcun tag git. Il tag
stabile (CL-07) resta bloccato finché CL-04, CL-05 e CL-06 non sono tutte complete.
