# Releasing

<p align="center"><a href="#english">🇬🇧 English</a> · <a href="#italiano">🇮🇹 Italiano</a></p>

## English

Releases follow Semantic Versioning and are cut from `main`.

1. Update `package.json#version` and add exactly one matching `## [x.y.z] - YYYY-MM-DD` section with notes to `CHANGELOG.md`.
2. Validate the candidate on `main` with `npm run verify`, the Playwright suite and the release criteria in [ROADMAP.md](ROADMAP.md).
3. Tag the validated commit `vX.Y.Z` and push the tag.

The `Verifiable Release` workflow then:

- confirms the tag is an ancestor of `main` and that `vX.Y.Z` matches `package.json#version`;
- validates the changelog and extracts the release notes (`scripts/release-metadata.mjs`);
- runs the lockfile policy, `npm run verify`, the Playwright/axe suite and npm dependency audits, including registry signature verification;
- builds a deterministic `cracklab-vX.Y.Z.tar.gz` of `dist/` with a `SHA256SUMS`;
- publishes a GitHub release with the archive, checksums and extracted notes.

Verify a download with `sha256sum -c SHA256SUMS`. To rehearse packaging locally, run the metadata and archive steps from the workflow in a temporary directory using the version currently in the manifest. To check reproducibility from source, build the same commit in two clean directories using the same Node.js and npm versions and `npm ci --ignore-scripts`. Package each build using the workflow flags and compare the resulting archives byte for byte. This rehearsal creates no tag and publishes no release. The checksum verifies archive integrity.

The Playwright suite rehearses a service worker rollout and rollback with two local fixtures on one origin. Vercel preview and rollback require a separate deployment check.

## Italiano

Le release seguono il versionamento semantico e partono da `main`.

1. Aggiorna `package.json#version` e aggiungi una sola sezione `## [x.y.z] - YYYY-MM-DD` con le note in `CHANGELOG.md`.
2. Valida il candidato su `main` con `npm run verify`, la suite Playwright e i criteri di rilascio di [ROADMAP.md](ROADMAP.md).
3. Tagga il commit validato `vX.Y.Z` e fai push del tag.

Il workflow `Verifiable Release` verifica tag/versione, valida il changelog ed estrae le note, esegue lockfile policy,
`npm run verify`, la suite Playwright/axe e gli audit delle dipendenze npm, inclusa la verifica delle firme del registro. Costruisce un archivio deterministico con `SHA256SUMS` e pubblica la release.
Verifica un download con `sha256sum -c SHA256SUMS`. Per una prova locale, esegui i passaggi di estrazione delle note e creazione dell’archivio in una directory temporanea, usando la versione presente nel manifest. Per verificare la riproducibilità da sorgente, compila lo stesso commit in due directory pulite con le stesse versioni di Node.js e npm e `npm ci --ignore-scripts`. Crea un archivio da ciascuna build con i parametri del workflow e confrontali byte per byte. La prova locale non crea tag e non pubblica release. Il checksum verifica l’integrità dell’archivio.

La suite Playwright prova aggiornamento e ripristino del service worker con due fixture locali sulla stessa origine. Preview e rollback Vercel richiedono una verifica sull’ambiente di deployment.
