
<p align="center"><img src="assets/banner.svg" alt="CrackLab" width="100%"></p>

<p align="center"><a href="README.md">🇬🇧 English</a> · <a href="README.it.md">🇮🇹 Italiano</a></p>

<p align="center">
  <img src="https://github.com/chiaraberti13/CRACKLAB/actions/workflows/ci.yml/badge.svg" alt="CI">
  <img src="https://img.shields.io/badge/status-active-F2C94C?style=flat-square" alt="Active">
  <img src="https://img.shields.io/badge/category-CYBERSECURITY-22D3EE?style=flat-square" alt="Cybersecurity">
  <img src="https://img.shields.io/badge/stack-React%20%2B%20TypeScript-8B949E?style=flat-square" alt="React and TypeScript">
  <img src="https://img.shields.io/badge/licence-GPL--3.0-2EA043?style=flat-square" alt="GPL-3.0">
</p>

> It doesn't predict when your password will fall. It shows what really changes the cost of an attack.

<p align="center"><a href="https://cracklab-pi.vercel.app"><strong>Live demo</strong></a> · <a href="SECURITY.md">Security</a> · <a href="docs/PRIVACY.md">Privacy</a> · <a href="docs/MODEL.md">Estimation model</a> · <a href="docs/THREAT_MODEL.md">Threat model</a> · <a href="LICENSE">Licence</a></p>

---

## 🇬🇧 English

## Overview

**CrackLab** is a bilingual, **100% client-side** educational simulator. It shows _how_ credential attacks
work and _how much_ modern defenses raise their cost — without being a cracker. Every number it shows is an
**order of magnitude** on **declared assumptions**, not a prediction.

The central lesson: **the site's storage algorithm multiplies the cost of every attempt, but a predictable
password stays predictable.** You need both — a password that can't be guessed _and_ correct server-side storage.

It is deliberately **not a cracker**: there is no input for third-party hashes, no wordlist cracking, and no
"break this hash" function. That is an architectural choice, and every attack scenario ends in a concrete defense.

## Try

- **Three preloaded examples** of different predictability, plus an invented sample you can type.
- **Local predictability estimate** with [zxcvbn-ts](https://zxcvbn-ts.github.io/zxcvbn/) (estimated guesses, 0–4 score).
- **Same password, four algorithms** — MD5 / SHA-256 / bcrypt / Argon2id — compared by order of magnitude of
  attack time and an illustrative cost, with the provenance of every figure (`measured` / `derived` / `assumption`).
- **A single concrete lesson and action** (password manager, generated passphrase, MFA).
- Bilingual **IT/EN**, full keyboard access, `prefers-reduced-motion`, and a permanent "use an example" warning — from day one. On the first visit the language follows the browser and the theme follows the OS colour scheme; your explicit choice is then remembered.
- A professional, technological interface with a WCAG AA-verified palette in a **dark (moon)** and a **light (sun)** theme, the language shown as **IT / EN**, and system-only fonts (no third-party fonts). See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

**Labs** (formerly Learn) includes four guided experiments, predictions, defensive controls, a quiz and downloadable teaching cards. **Tools** (formerly Design) measures synthetic inputs with adjustable KDF parameters and exports local results. It also includes a policy builder, a random-passphrase experiment and a conceptual precomputation demo. **Simulations** adds seven guided practice simulations on synthetic-only data (RFC 5737 addresses, `.example` domains), grouped by five case types and three difficulty levels and filterable from the index. Each scenario gives you a live control wired to the same engines and three claims to judge — sound, risky or verify-elsewhere — spelling out what you observe, what it means, what you cannot conclude and the recommended action; dangerous artifacts such as commands and links are shown inert and never run or opened — including an inert hashcat command builder (selectable flags assemble the command live, with a simulated illustrative status) and a structured access-log inspector that surfaces the password-spraying signal, both on synthetic data only. **Guide** (formerly Study) adds a two-level study guide of seven modules, each aligned with one Simulate scenario and split into a Basic and an Advanced track, with an operational checklist and a shared contextual glossary; theory and practice link to each other in both directions, and only real, already-present standards are cited (NIST SP 800-63B, zxcvbn). The **Authentication Event Viewer** (in Labs) lets you read synthetic 4625/4624 events, predict the pattern and compare it with a deterministic engine, with six-part feedback and no network request. Labs also includes a set of realistic tool simulations — an IAM least-privilege console, an MFA push phone, a SIEM correlation console, a federated sign-in (SSO) token inspector, an **access portal** where you configure a second factor and recovery path, choose who signs in and see why a passkey resists phishing while an SMS/TOTP code or a simple push does not, a synthetic **password vault** that scores credential health (reuse, weak, breached, old, no second factor) and lets you fix entries, an **IAM governance console** with a user directory, role assignment and revocation, a separation-of-duties policy and an audit trail, and a **case notebook / decision replay** where you collect a synthetic incident’s evidence, replay it step by step to see the decision justified at each moment, get an extended explanation of any mistake, and build a redactable Markdown/JSON report, a **conditional-access (zero trust) console** where you enable access policies and use a What If evaluator to see why a valid password is still allowed, challenged with MFA or blocked depending on sign-in risk, device state and location, and an **account-lockout policy** editor where you set the threshold, duration and reset window and watch per-account lockout stop single-account brute force yet miss password spraying until a smart/global lockout correlates it (and see how too low a threshold locks out legitimate users) — each driven by a deterministic engine on synthetic data with six-part feedback and no network request. The **Glossary** collects 35 terms linked to the guide and the **Assessment** offers 17 scenario-based exercises that explain every option; only the exercise id, outcome and day are stored locally. The previous paths (`/prova/`, `/capisci/`, `/progetta/`, `/studia/`) remain valid as aliases. The optional Pwned Passwords check uses a separate consent screen. After the first online installation the teaching paths work offline, including lesson and simulation links with query parameters or without a trailing slash.

The interface follows the browser language on the first visit if it supports Italian or English, with Italian as the fallback. You can switch languages at any time. The browser tab title follows the interface language.

[Salt and predictability (IT)](docs/research/salt-e-prevedibilita.md) · [From first factor to session (IT)](docs/research/dal-primo-fattore-alla-sessione.md) · [Comparison clip](assets/media/confronto.mp4) · [MFA clip](assets/media/secondo-fattore.mp4)

## 🗺️ Architecture Diagram

```mermaid
flowchart TD
    accTitle: Architecture of CRACKLAB
    accDescr: The strength estimate uses the example entered in the browser. The separate timing lab runs on a fixed synthetic string, so its measurements describe the local device.
    sample["Invented example"] --> z["zxcvbn-ts"]
    z --> guesses["Estimated guesses"]
    guesses --> model["Estimation model"]
    scenario["Scenario assumptions"] --> model
    model --> range["Estimated time and cost"]
    fixed["Fixed synthetic string"] --> worker["Local KDF worker"]
    worker --> measured["Measured local timings"]

    classDef core fill:#23313a,stroke:#7193a7,color:#f4f7f8;
    classDef output fill:#2b3035,stroke:#8b959e,color:#f4f7f8;
    class z,model,worker core;
    class range,measured output;
```

The strength estimate uses the example entered in the browser. The separate timing lab runs on a fixed synthetic string, so its measurements describe the local device.

## The estimation model

The model is the trust-critical, contestable core. For each _example × algorithm × scenario_:

```
estimated_guesses  = zxcvbn guesses (NOT 2^entropy, NOT the whole keyspace)
hash_rate          = benchmark per algorithm/params/hardware (data/benchmarks.json)
estimated_time     = estimated_guesses / hash_rate
estimated_cost     = (time in hours) × hourly_instance_price (data/pricing.json, illustrative, dated)
```

Three **declared scenarios** (prudent / central / aggressive) fix the hardware. Datasets are versioned and every
entry carries `source`, `date` and a `kind` of `measured`, `derived` or `assumption`; CI validates them and warns
when a benchmark is older than 12 months. See [docs/MODEL.md](docs/MODEL.md).

## Privacy, verified

The password never leaves the device — and this is **tested**, not just claimed:

- The strength estimator computes locally in a Web Worker. A [Playwright test](e2e/network-privacy.spec.ts) checks that
  requests stay on the app’s origin and carry no sample while you type and calculate.
- The input is never put in a URL, `localStorage`, a report or a share card. ESLint makes `fetch`, DOM-HTML sinks and
  browser storage a build error outside the one reviewed boundary (`src/store.ts`).
- Strict CSP and security headers (`vercel.json`), self-hosted assets, no third-party scripts or fonts.

See [docs/PRIVACY.md](docs/PRIVACY.md) and [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

## Tech stack

| Area      | Choice                                             |
| --------- | -------------------------------------------------- |
| Language  | TypeScript                                         |
| UI        | React 19                                           |
| Build     | Vite 8                                             |
| Styling   | Tailwind CSS 4                                     |
| State     | Zustand (preferences only, allowlisted)            |
| Strength  | @zxcvbn-ts/core + IT/EN dictionaries (lazy-loaded) |
| KDF/hash  | hash-wasm + WebCrypto, in a Web Worker             |
| Animation | Motion                                             |
| Tests     | Vitest + fast-check, Playwright + axe              |
| Hosting   | Vercel                                             |

## Project structure

```
src/
├─ model/       pure estimation formulas + data/ (benchmarks.json, pricing.json) + tests
├─ strength/    zxcvbn-ts integration (predictability estimate)
├─ sim/         synthetic teaching comparisons and local benchmark orchestration
├─ lessons/     bilingual guided lessons and teaching materials
├─ components/  UI (StrengthMeter, …)
├─ i18n/        typed IT/EN catalogs
├─ store.ts     state — the only persistence boundary; the sample is never persisted
└─ App.tsx
```

## Getting started

Requires Node.js 22.12+ or 24.15+ (24 LTS recommended, see `.nvmrc`) and npm.

```bash
npm ci                # install the exact versions from package-lock.json
npm run dev           # start on loopback only: http://127.0.0.1:3000
npm run build         # production build
npm test              # unit tests (Vitest)
npm run test:coverage # tests + blocking coverage on model/ and sim/
npm run test:e2e      # Playwright suite (privacy, shell, axe) on the production build
npm run verify        # the full CI gate locally
```

Run `npx playwright install chromium` once before `npm run test:e2e`.

## Verifiable releases

Tagged releases follow Semantic Versioning and ship a deterministic archive with SHA-256 checksums and release
notes extracted from the changelog. See [CHANGELOG.md](CHANGELOG.md) and [docs/RELEASING.md](docs/RELEASING.md).

## License & terms of use

Released under the [GNU GPL-3.0 License](LICENSE). You may use, study, modify and redistribute the project while
preserving the copyright and licence notice.

## Estimate transparency

Expand **Parameters and sources** beside each algorithm to inspect KDF configuration, hardware, assumed rate, provenance, date and hourly pricing. Details follow the selected scenario. Formulas are explicit; current data are assumptions, not measurements or predictions.

## Community and collaboration

- [Contributing](CONTRIBUTING.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Security reports](SECURITY.md)
- [Accessibility and verification limits](docs/ACCESSIBILITY.md)
- [Design system (shared tokens, header, themes)](docs/DESIGN_SYSTEM.md)
- [Report a problem or propose an improvement](https://github.com/chiaraberti13/CRACKLAB/issues/new/choose)
- [Project license](LICENSE)
