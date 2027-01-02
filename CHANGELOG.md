# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **Breaking:** Migrated from `@inrupt/artifact-generator` to `@pmcb55/artifact-generator` v5.0.0.
  - RDF namespace for generator terms changed from `https://inrupt.com/vocab/tool/artifact_generator/` to `https://w3id.org/lit/vocab/artifact_generator/`.
  - Turtle prefix changed from `inrupt_gen:` to `lit_gen:` across all vocab source files.
  - All vocab libraries regenerated with the new generator; `vocab:all` and `vocab:local` scripts now invoke via `npx @pmcb55/artifact-generator`.
- **Breaking:** Three vocab terms removed from `vocab-lit-demo` by the new generator (`BETACORE`, `BETAGLOSSARY`, `SH`) — consumers referencing these must update.

## [0.1.3] - 2027-01-01

### Changed

- Moved scripts into a `scripts/` directory; removed the unused `packages/` directory and stale `migrations.json`.
- Fixed `scripts/write-build-timestamp.mjs` to write to `apps/node/lit-demo-node-server/src/buildTimestamp.ts` (the correct location when that app joins the monorepo).
- Removed spurious `build:timestamp` step from the `vocab:all` script.
- Fixed incorrect license header in `global.css` file.
- Re-generated all vocab libraries (to test our generation scripts - that still assume the Artifact Generator is locally installed, as current release doesn't yet have the required LIT vocab term templates).

## [0.1.2] - 2027-01-01

### Added

- License header enforcement via [skywalking-eyes](https://github.com/apache/skywalking-eyes), configured in `.licenserc.yaml`. Run `npm run license-header:check` to verify headers and `npm run license-header:add` to add missing ones (requires Docker).
- Pre-commit and pre-push git hooks via [Lefthook](https://github.com/evilmartians/lefthook) and [lint-staged](https://github.com/lint-staged/lint-staged). Pre-commit runs ESLint and Prettier on staged files; pre-push runs the full test suite and license header check. Hooks are installed automatically on `npm install` via the `prepare` script.

### Changed

- Switched all source file license headers from proprietary "All Rights Reserved" to MIT (`SPDX-License-Identifier: MIT`), consistent with the repository `LICENSE` file.
- `release.sh` now automatically moves the `[Unreleased]` CHANGELOG section into a versioned, dated entry and commits it as part of each release.
- `release.sh` now resets the Nx cache before each release build to prevent intermittent SQLite FK constraint errors. The CHANGELOG update step is also idempotent — safe to retry if a release fails mid-way.

## [0.1.1] - 2027-01-01

### Added

- MIT `LICENSE` file.

### Fixed

- Nx version lookup now falls back to reading from disk when no git tags exist, fixing version resolution in fresh checkouts.

## [0.1.0] - 2027-01-01

### Added

- Initial public release of the LIT (Linked-data Integration Toolkit) libraries:
  - `@pmcb55/vocab-lit-core` — core RDF vocabulary terms
  - `@pmcb55/vocab-lit-common` — common shared RDF vocabulary terms
  - `@pmcb55/vocab-lit-demo` — demo and example RDF vocabularies
  - `@pmcb55/lit-vocab-util` — utility functions for working with LIT RDF vocabularies
  - `@pmcb55/lit-shared-asset` — shared static assets for LIT libraries

[Unreleased]: https://github.com/pmcb55/LIT/compare/v0.1.3...HEAD
[0.1.3]: https://github.com/pmcb55/LIT/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/pmcb55/LIT/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/pmcb55/LIT/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/pmcb55/LIT/releases/tag/v0.1.0
