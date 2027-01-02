# Contributing

Thanks for helping improve Discord Blood. The SDK, examples and tests are Blood-native, and contributions of all kinds are welcome: bug reports, documentation fixes, examples, tests and SDK improvements.

## Ways to contribute

- Report reproducible defects with the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md).
- Suggest SDK, CLI, documentation or tooling improvements with the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md).
- Report documentation, encoding or presentation issues with the [documentation template](.github/ISSUE_TEMPLATE/documentation.md).
- Report security issues privately as described in [SECURITY.md](SECURITY.md).
- Open a focused pull request with tests and documentation updates.

## Ground rules

- Core SDK, examples and tests are Blood: no Python, JavaScript, Rust, Go or extra C. The optional native `bdiscord_voice_dave` provider has one small C ABI shim (`shim.c`) solely to dynamically load the official libdave shared library and marshal buffers; it contains no protocol or cryptographic implementation and is not linked into core `bdiscord` or pure-Blood `bdiscord_voice`.
- Keep `blood lint` at 0 findings: every public function must be reached by production code (the example app counts) and covered by a test.
- Never add a test that needs a real token or hits Discord. Use deterministic Blood-native tests and HTTP/Gateway stubs.
- Document every limit you enforce in a builder with a constant and a test.
- Do not include tokens, private server/channel IDs, personal filesystem paths, logs or `.env` files in commits, issues or pull requests.
- Use the GitHub noreply address for commit author email when possible.
- Do not rewrite history, delete published releases or change billing settings as part of a normal contribution.
- Do not tag, package or publish a release without separate approval.

## Development setup

Requirements:

- [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) for the published `v0.21.0-preview`, `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` pre-releases. The earlier published `v0.17.0-preview` pre-release remains built with Blood 0.0.29; see [docs/MIGRATION.md](docs/MIGRATION.md), [docs/MIGRATION-0.0.30.md](docs/MIGRATION-0.0.30.md), [docs/release-notes-0.21.0-preview.md](docs/release-notes-0.21.0-preview.md), [docs/release-notes-0.20.0-preview.md](docs/release-notes-0.20.0-preview.md), [docs/release-notes-0.19.0-preview.md](docs/release-notes-0.19.0-preview.md) and [docs/release-notes-0.18.0-preview.md](docs/release-notes-0.18.0-preview.md).
- A native linker toolchain (Clang/lld on Linux, MSVC on Windows)
- Git

Run commands from the workspace root (the directory containing `workspace.blood`). The CLI entry point is `apps/bdiscord-cli`; `apps/bdiscord` is the library package. Benchmarks live in `apps/bdiscord-bench` and are run separately.

## Build and verify

```sh
blood check apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-cli apps/hello apps/bdiscord-bench examples/voice-commands examples/voice-recovery examples/voice-runtime
blood lint apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-cli apps/hello apps/bdiscord-bench examples/voice-commands examples/voice-recovery examples/voice-runtime
blood test --engine native --skip-tag native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave examples/voice-commands examples/voice-recovery examples/voice-runtime
blood build --dev apps/bdiscord-cli -o bdiscord
blood build --dev apps/hello -o showcase
./bdiscord --version
./showcase --demo
```

The optional `apps/bdiscord-voice-dave` tests and `apps/bdiscord-voice-dave-bench` runner require the verified official libdave v1.3.0 library in `apps/bdiscord-voice-dave/vendor/` (`scripts/install-libdave.ps1` on Windows or `sh scripts/install-libdave.sh` on Linux/macOS). Pure-Blood tests and core/voice consumers do not require it.

On Windows use `.\bdiscord.exe` and `.\showcase.exe`. Benchmarks can be run with:

```sh
blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json
blood bench apps/bdiscord-voice-bench --samples 10 --min-ms 200 --json
```

## Continuous integration and external contributions

- `pull_request` CI runs check, lint, pure/offline tests (`--skip-tag native`), builds and the
  independent consumer smoke test only. It does not download or install native provider libraries
  and does not run the strict native-provider job.
- Native-provider installation/execution (libdave download, libopus build, native smoke tests and
  `native-providers`) is restricted to trusted `push` runs on `main` and manual
  `workflow_dispatch` runs by maintainers. The workflow keeps `permissions: contents: read`, pins
  action commits, and does not use `pull_request_target`.
- External contributor pull requests require manual maintainer review and approval. A maintainer
  must explicitly dispatch the trusted workflow (or merge to the trusted branch) before
  native-provider lanes run; do not fetch, execute or merge unrelated external pull-request code
  as part of local or automated verification.

## Tests and security fixes

- Preserve existing tests; add focused regression tests for every security or behavior fix.
- Keep public API changes additive and source-compatible. New public struct fields must have defaults.
- For security issues, follow [SECURITY.md](SECURITY.md) and avoid posting exploit details or secrets publicly.
- When changing authorization, logging, transport, rate-limit or input-validation behavior, update [SECURITY.md](SECURITY.md), [docs/API.md](docs/API.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [CHANGELOG.md](CHANGELOG.md) as appropriate.
- Do not claim live verification unless it was actually performed and authorized. Record sanitized results in [docs/TESTING.md](docs/TESTING.md).

## Documentation and presentation

- Keep Markdown valid UTF-8 and use proper Unicode punctuation.
- Check relative links, image paths and external badge URLs before submitting documentation changes.
- Update current-facing version references, installation commands and links when preparing a release.
- Keep the README concise and scannable; put detailed reports and historical records in `docs/` or `docs/history/`.
- Historical release notes and migration sections should remain accurate for their version; do not rewrite published history.
- Render README changes through the GitHub Markdown API or a GitHub-compatible preview before requesting review.

## Commit and pull request guidelines

1. Create a focused branch from the current release or hotfix base.
2. Make small, reviewable commits with clear messages.
3. Run the verification commands above and report the actual results.
4. Describe behavior changes, compatibility impact, security implications and any remaining limitations.
5. Include screenshots or rendered previews for documentation and presentation changes when useful.
6. Do not include generated binaries, archives, local stores or credentials in commits.

Use the [pull request template](.github/PULL_REQUEST_TEMPLATE.md) and check that no secrets, private identifiers or personal paths are present.

## Release process

Release preparation is a separate, reviewed step:

1. Update versions, `CHANGELOG.md`, release notes and current-facing documentation. For Blood compiler version bumps, regenerate/check the README compiler badge with `node scripts/blood-badge.mjs` (CI runs `--check`). Run `node scripts/release-docs-check.mjs --check` and `node --test scripts/release-docs-check.test.mjs` to verify publication-status wording, documented published-baseline totals/badge reconciliation, previous-version references, current API stability/deprecation posture and stale API limitation claims, and release-note links. In default development mode the check accepts additional source tests while rejecting a source inventory below the documented published baseline; after updating release versions/counts/badge, run `node scripts/release-docs-check.mjs --check --release-prep` to additionally require source test declarations to exactly match the documented counts (fail on stale release-preparation totals).
2. Run check, lint, the full native test suite, builds and documentation checks.
3. Prepare source and platform archives, `PACKAGE-README.txt` and `SHA256SUMS`. Public source archives can be generated with `pwsh tools/package-public.ps1` (which enforces `.releaseignore`) or `git archive` (which honors `.gitattributes export-ignore`). Private development records and internal live tooling must remain outside the public repository, not merely excluded from archives.
4. Verify fresh extraction, checksums, binaries, archive contents and credential hygiene.
5. Obtain approval before tagging, pushing a tag or publishing a release.

## Community standards

Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md). For support options, see [SUPPORT.md](SUPPORT.md).

