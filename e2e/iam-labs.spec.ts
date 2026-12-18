import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end coverage for the SIEM correlation and federated sign-in labs. Both are
 * synthetic simulations: no external request may leave the page, and the interactive
 * mock-ups must have no WCAG A/AA violations in either theme at narrow and wide widths.
 */

const SPRAYING_SOURCE = '198.51.100.23';
const labs = [
  { slug: 'correlazione-siem', heading: 'Correlazione eventi SIEM' },
  { slug: 'accesso-federato', heading: 'Ispezione accesso federato (SSO)' },
  { slug: 'portale-accessi', heading: 'Portale di accesso: fattori e resistenza al phishing' },
  { slug: 'vault-password', heading: 'Vault: salute delle credenziali' },
  { slug: 'console-iam', heading: 'Console IAM: ruoli e separazione dei compiti' },
  { slug: 'richieste-mfa', heading: 'Richieste di approvazione MFA' },
  { slug: 'taccuino-caso', heading: 'Taccuino del caso e replay della decisione' },
  { slug: 'accesso-condizionale', heading: 'Accesso condizionale: zero trust e strumento «What If»' },
  { slug: 'blocco-account', heading: 'Policy di blocco account: soglia, durata e spraying' }
];

async function trackExternalRequests(page: Page): Promise<string[]> {
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.hostname !== '127.0.0.1' && !url.protocol.startsWith('data')) external.push(request.url());
  });
  return external;
}

test.describe('SIEM correlation lab', () => {
  test('pick a source, compare with the engine and reset; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/correlazione-siem/');
    await expect(page.getByRole('heading', { name: labs[0]!.heading })).toBeVisible();
    // The console is query-driven and shows documented sign-in result codes.
    await expect(page.getByText(/ResultType/).first()).toBeVisible();
    await expect(page.getByText('50126').first()).toBeVisible();
    const compare = page.getByRole('button', { name: 'Confronta' });
    await expect(compare).toBeDisabled();
    await page.getByRole('button', { name: SPRAYING_SOURCE }).click();
    await compare.click();
    await expect(page.getByRole('status')).toContainText('coincide con la sorgente');
    await page.getByRole('button', { name: 'Azzera', exact: true }).click();
    await expect(page.getByRole('status')).toHaveCount(0);
    expect(external).toEqual([]);
  });

  test('a wrong pick is flagged as a mismatch, not hidden', async ({ page }) => {
    await page.goto('/laboratori/correlazione-siem/');
    await page.getByRole('button', { name: '192.0.2.10' }).click();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByRole('status')).toContainText('differisce da quella del motore');
  });
});

test.describe('federated sign-in lab', () => {
  test('accepts the valid token, then rejects the wrong-audience token; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/accesso-federato/');
    await expect(page.getByRole('heading', { name: labs[1]!.heading })).toBeVisible();
    // The inspector shows the encoded token as three dot-separated parts.
    await expect(page.getByText('Token codificato')).toBeVisible();
    const compare = page.getByRole('button', { name: 'Confronta' });
    await expect(compare).toBeDisabled();
    await page.getByRole('button', { name: 'Accetta l’accesso' }).click();
    await compare.click();
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByRole('status')).toHaveCount(0);

    await page
      .getByRole('button', { name: /Audience errata/ })
      .first()
      .click();
    await page.getByRole('button', { name: 'Rifiuta' }).click();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByText(/Audience errata \(token destinato/).first()).toBeVisible();
    expect(external).toEqual([]);
  });
});

test.describe('access portal lab', () => {
  test('a passkey blocks the phisher, and a weak recovery reopens the door; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/portale-accessi/');
    await expect(page.getByRole('heading', { name: labs[2]!.heading })).toBeVisible();

    // Account requires a passkey, recovery is strong, and the phisher attempts the sign-in.
    await page.getByRole('button', { name: 'Passkey (WebAuthn)' }).click();
    await page.getByRole('button', { name: /^Attaccante/ }).click();
    await page.getByRole('button', { name: 'Continua' }).click();
    await page.getByRole('button', { name: 'Avvia l’accesso' }).click();
    await expect(page.getByRole('status')).toContainText('Accesso bloccato');

    // A phishable recovery path reopens access past the passkey.
    await page.getByRole('button', { name: 'Link via email' }).click();
    await page.getByRole('button', { name: 'Continua' }).click();
    await page.getByRole('button', { name: 'Avvia l’accesso' }).click();
    await expect(page.getByRole('status')).toContainText('Accesso consentito');
    await page.getByRole('button', { name: 'Esci' }).click();
    await expect(page.getByText(/Sessione terminata/)).toBeVisible();
    expect(external).toEqual([]);
  });

  test('password only lets a phisher who holds the password straight in', async ({ page }) => {
    await page.goto('/laboratori/portale-accessi/');
    await page.getByRole('button', { name: /^Attaccante/ }).click();
    await page.getByRole('button', { name: 'Continua' }).click();
    await page.getByRole('button', { name: 'Avvia l’accesso' }).click();
    await expect(page.getByRole('status')).toContainText('Accesso consentito');
    await expect(page.getByText(/nessun secondo ostacolo/)).toBeVisible();
  });
});

test.describe('password vault lab', () => {
  test('reveal a password, fix a reused entry and watch the issue clear; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/vault-password/');
    await expect(page.getByRole('heading', { name: labs[3]!.heading })).toBeVisible();

    // The first entry (Northwind Mail) reuses a breached password across three services.
    await page.getByRole('button', { name: /Northwind Mail/ }).click();
    await page.getByRole('button', { name: 'Mostra' }).click();
    await expect(page.getByText('Estate2023!').first()).toBeVisible();
    await expect(page.getByText(/La stessa password protegge più account/)).toBeVisible();

    // Generate a strong, unique password for this entry: reuse and exposure clear.
    await page.getByRole('button', { name: 'Genera una password forte' }).click();
    await expect(page.getByText('Estate2023!')).toHaveCount(0);
    await expect(page.getByText(/La stessa password protegge più account/)).toHaveCount(0);
    expect(external).toEqual([]);
  });
});

test.describe('IAM console lab', () => {
  test('revoke a role to clear a separation-of-duties violation; it is logged; no external request', async ({
    page
  }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/console-iam/');
    await expect(page.getByRole('heading', { name: labs[4]!.heading })).toBeVisible();

    // Marco Rossi holds Accounts Payable + Payment Approver: a toxic combination. The seed
    // directory has two users in violation (Marco and Giulia).
    await page.getByRole('button', { name: /Marco Rossi/ }).click();
    await expect(page.getByText(/Crea fornitore \+ Approva pagamento/)).toBeVisible();
    await expect(page.getByRole('status')).toContainText('2 utenti in violazione');

    // Revoke the excess role: Marco's violation clears, leaving one user in violation, and the
    // revocation is written to the audit trail.
    await page.getByRole('button', { name: 'Revoca' }).first().click();
    await expect(page.getByRole('status')).toContainText('1 utenti in violazione');
    await expect(page.getByText(/Revocato «/)).toBeVisible();
    expect(external).toEqual([]);
  });
});

test.describe('MFA push lab — number matching', () => {
  test('a user-initiated request shows the number to enter and confirms a match; no external request', async ({
    page
  }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/richieste-mfa/');
    await expect(page.getByRole('heading', { name: labs[5]!.heading })).toBeVisible();

    // The "expected" case is a sign-in the user started: open its request and read the number.
    await page
      .getByRole('button', { name: /Approvi l’accesso/ })
      .first()
      .click();
    await expect(page.getByText(/Corrispondenza numerica/)).toBeVisible();
    const screen = page.getByText(/Inserisci questo numero nell’app:/);
    await expect(screen).toBeVisible();
    const shown = (await screen.innerText()).match(/(\d{2})/)![1]!;

    // Enter the two digits on the keypad: the UI confirms the match.
    const keypad = page.getByRole('group', { name: 'Tastierino' });
    await keypad.getByRole('button', { name: shown[0]!, exact: true }).click();
    await keypad.getByRole('button', { name: shown[1]!, exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Corrisponde al numero richiesto' })).toBeVisible();
    expect(external).toEqual([]);
  });
});

test.describe('case notebook / decision replay lab', () => {
  test('replay, an overclaim is explained, and the report redacts identifiers; no external request', async ({
    page
  }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/taccuino-caso/');
    await expect(page.getByRole('heading', { name: labs[6]!.heading })).toBeVisible();

    // Add two evidence items to the notebook.
    await page.getByRole('button', { name: 'Aggiungi al taccuino' }).first().click();
    await page.getByRole('button', { name: 'Aggiungi al taccuino' }).first().click();
    await expect(page.getByText(/Nel taccuino: E1/)).toBeVisible();

    // Declaring a compromise is an overclaim the tool explains.
    await page.getByRole('button', { name: 'Dichiara compromesso' }).click();
    await page.getByRole('button', { name: 'Confronta con la decisione giustificata' }).click();
    await expect(page.getByText(/Hai concluso più di quanto l’evidenza sostenga/)).toBeVisible();

    // Build the report, turn on redaction, and confirm identifiers are removed from the preview.
    const preview = page.locator('pre');
    await page.getByText(/Reda gli identificatori sintetici/).click();
    await expect(preview).toContainText('redatto');
    await expect(preview).not.toContainText('marco.rossi');
    expect(external).toEqual([]);
  });
});

test.describe('conditional-access (zero trust) lab', () => {
  test('a high-risk sign-in is blocked by the risk policy; no external request', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/accesso-condizionale/');
    await expect(page.getByRole('heading', { name: labs[7]!.heading })).toBeVisible();
    // Enable the risk-based policy, set the sign-in risk to high, and run the What If evaluator.
    await page.getByRole('button', { name: /Policy basata sul rischio/ }).click();
    await page.getByRole('button', { name: 'Alto', exact: true }).click();
    await page.getByRole('button', { name: 'Simula l’accesso (What If)' }).click();
    await expect(page.getByRole('status')).toContainText('Accesso bloccato');
    expect(external).toEqual([]);
  });

  test('with no policy even the worst case is allowed (password only)', async ({ page }) => {
    await page.goto('/laboratori/accesso-condizionale/');
    await page.getByRole('button', { name: 'Alto', exact: true }).click();
    await page.getByRole('button', { name: 'Simula l’accesso (What If)' }).click();
    await expect(page.getByRole('status')).toContainText('Accesso consentito');
  });
});

test.describe('account-lockout policy lab', () => {
  test('per-account lockout is evaded by spraying but smart lockout catches it; no external request', async ({
    page
  }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/laboratori/blocco-account/');
    await expect(page.getByRole('heading', { name: labs[8]!.heading })).toBeVisible();
    // Default threshold 5, smart off: spraying evades the per-account counter.
    await page.getByRole('button', { name: /Password spraying/ }).click();
    await page.getByRole('button', { name: 'Simula', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Blocco aggirato');
    // Turn on smart/global lockout and the same spraying is detected.
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Simula', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Account bloccato');
    expect(external).toEqual([]);
  });
});

for (const lab of labs) {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [320, 1280]) {
      test(`${lab.slug} has no WCAG A/AA violations (${theme}, ${width}px)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/laboratori/${lab.slug}/`);
        await expect(page.getByRole('heading', { name: lab.heading })).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      });
    }
  }
}

test.describe('identity triage simulation', () => {
  const app = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

  test('Event Viewer: filter, read the event text, copy to notebook; declaring is flagged; no external request', async ({
    page
  }) => {
    const external = await trackExternalRequests(page);
    await page.goto('/simula/identity-triage/');
    await expect(page.getByText('Evento da investigare')).toBeVisible();
    await page.getByRole('button', { name: 'Apri il Visualizzatore eventi' }).click();
    await page.getByRole('button', { name: 'Filtra registro corrente…' }).click();
    await page.getByLabel(/^Host/).selectOption('FILE-02');
    await expect(page.getByText('Sicurezza · 1 eventi')).toBeVisible();
    await page.getByRole('button', { name: 'Cancella filtro' }).click();
    await expect(page.getByText('Sicurezza · 10 eventi')).toBeVisible();
    await page.getByRole('button', { name: /elevated-burst-1$/ }).click();
    await expect(page.getByText('Impossibile eseguire l’accesso di un account.')).toBeVisible();
    await expect(page.getByText('0xC000006D')).toBeVisible();
    await page.getByRole('button', { name: 'Dettagli', exact: true }).click();
    await expect(page.getByText('failure.subStatus')).toBeVisible();
    await page.getByRole('button', { name: 'Copia nel taccuino' }).click();
    await app(page, 'Taccuino');
    await expect(page.getByText(/elevated-burst-1 · 2026-01-15 09:00:00 UTC/)).toBeVisible();
    await page.getByRole('radio', { name: 'Dichiara l’account compromesso' }).check();
    await page.getByRole('button', { name: 'Confronta' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'più di quanto le evidenze' })).toBeVisible();
    await page.getByRole('button', { name: 'Azzera' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'evidenze' })).toHaveCount(0);
    expect(external).toEqual([]);
  });

  test('the directory shows the role only in Member Of, never from the name', async ({ page }) => {
    await page.goto('/simula/identity-triage/');
    await app(page, 'Utenti e gruppi');
    await page.getByRole('button', { name: 'marco.rossi@corp.example' }).click();
    await expect(page.getByText('HR-Admins')).toHaveCount(0);
    await page.getByRole('button', { name: 'Membro di', exact: true }).click();
    await expect(page.getByText(/HR-Admins/)).toBeVisible();
  });

  for (const theme of ['light', 'dark'] as const) {
    for (const width of [320, 1280]) {
      test(`identity triage desktop has no WCAG A/AA violations in every app (${theme}, ${width}px)`, async ({
        page
      }) => {
        // Reduce motion so axe samples the settled colours, not a frame of the design-system
        // interaction transition (identity.css animates .ds-btn/.ds-tab under no-preference only).
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/simula/identity-triage/');
        const axe = async () => {
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();
          expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
        };
        await expect(page.getByText('Evento da investigare')).toBeVisible();
        await axe();
        await app(page, 'Visualizzatore eventi');
        await page.getByRole('button', { name: 'Filtra registro corrente…' }).click();
        await page.getByRole('button', { name: /elevated-burst-1$/ }).click();
        await page.getByRole('button', { name: 'Copia nel taccuino' }).click();
        await axe();
        await page.getByRole('button', { name: 'Dettagli', exact: true }).click();
        await axe();
        await app(page, 'Utenti e gruppi');
        await page.getByRole('button', { name: 'marco.rossi@corp.example' }).click();
        await page.getByRole('button', { name: 'Membro di', exact: true }).click();
        await axe();
        await app(page, 'Taccuino');
        await page.getByRole('checkbox', { name: 'Errore dell’utente' }).check();
        await page.getByRole('radio', { name: 'Verifica con l’utente e il ruolo, poi escala' }).check();
        await page.getByRole('button', { name: 'Confronta' }).click();
        await expect(page.getByText(/criteri su 6 soddisfatti/)).toBeVisible();
        await axe();
      });
    }
  }
});
