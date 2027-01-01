# Blood 0.0.30 compiler compatibility and migration assessment

> **Status:** Blood 0.0.30 compatibility is included in the prepared **`v0.18.0-preview` release
> candidate** (not yet published or tagged), based on final integrated `main` at
> `0630f6469d676a46366587f09b7a3202d166cae3` (2027-01-01) following the original migration pass on
> `e02ec7fcd4c935296b53878762d1a69f5c0d4540`.
> **Published `v0.17.0-preview` remains unchanged on Blood 0.0.29**; no release or tag was created
> by this work. Historical Blood 0.0.29 release documentation and live evidence remain accurate
> and are not rewritten. See [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md)
> and [TESTING.md](TESTING.md) for the consolidated release-candidate verification.

## 1. Official release and toolchain verification

- Official release: <https://github.com/anomalyco/blood/releases/tag/v0.0.30> — stable
  (`prerelease: false`, `draft: false`), published **2027-01-01T02:42:17Z**, target commit
  `c28f09053cb2fdabfd3bd6ee6aa8222ad3614309`.
- Downloaded and verified the official Windows x86-64 archive
  `blood-0.0.30-windows-x86_64.zip` (SHA-256
  `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`, matching the release
  asset checksum).
- Verified `UPGRADE.md` (SHA-256
  `6856a35c6454c07ebebc0080cb8b4a4d9e1be6e2612dde4388dda893c6404ce6`), `api-diff.txt`
  (`473cb3baf2f74785f944a80adedfd0ad52503e3d3a95dcf73db1f6bf545d41ae`) and migration rules
  `releases/migrations/to-0.0.30.blood` (SHA-256
  `74b9d7021b0f95c5890b75a5ee76389ba496213364624467300b8de640a4aebc`).
- Extracted locally only; no system-wide install, PATH change or global toolchain switch.
  `blood --version` reports `blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)`.
- Preserved the local Blood 0.0.29 toolchain for baseline comparison and rollback. Linux x86-64
  archive checksum pinned in CI (not executed locally):
  `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`.

## 2. Upstream changes relevant to Discord Blood

Blood 0.0.30 is a focused point release on top of 0.0.29. The official API diff reports
**0 removed, 0 changed, 0 added** public `std/`/`pkg/` signatures.

- **Ownership/borrowing:** rebinding a borrowed (lent) local while an inline slot borrow derived
  from it is live is now rejected (including sibling call arguments); returning or storing a
  `view buf<T>` formed from a lent local is rejected with `view_escapes`. Existing Discord Blood
  code passed full check/lint and the pure test lane without source changes; no workaround or
  unrelated rewrite was needed.
- **Checkout pins:** `OLDEST_CHECKOUT_PIN` raised from `0.0.29` to `0.0.30`. This workspace has no
  root `toolchain:` pin, so no manifest rewrite was required. `blood rewrite` has no automatic
  symbol rules for 0.0.30 and is unavailable on Windows; the migration rules were reviewed
  manually.
- **Toolchain:** non-Windows AArch64 now requires upstream Clang 18+ / Apple Clang 17+; Windows
  x86-64 and non-AArch64 targets keep Clang 16+. Local Windows verification is unaffected.
- **Other fixes:** compiler constants/staged builds, ownership borrows, Mach-O linking, AArch64
  Clang floor, `pkg/grpc` outbound buffer compaction, `pkg/tar` `PathIndex`, `pkg/walk` linear-time
  scanning and `pkg/grammar` cumulative limits. Discord Blood does not reference `pkg/grpc`,
  `pkg/tar`, `pkg/walk` or `pkg/grammar`; no direct HTTP/WebSocket/TLS/crypto/UDP/FFI/audio/voice
  API changes are present in this release.

## 3. Changes implemented

- **Lockfile:** `BLOOD_TOOLCHAIN=local blood pkg update` updated the six official `.Blood`
  packages (`html`, `http`, `schedule`, `tls`, `tls.io`, `verify`) from `e81cbcb1b714`
  (`v0.0.29`) to `c28f09053cb2` (`v0.0.30`). Content hashes are unchanged; `verify` remains
  test-only. No manifest rewrite was needed.
- **Preflight/tests:** `examples/music-bot-production/preflight.blood` now requires
  `blood 0.0.30` and rejects `0.0.29`/older; `preflight_tests.blood` updated accordingly.
- **CI:** `.github/workflows/ci.yml` pins the official Blood 0.0.30 Linux and Windows archives
  and verified checksums in all jobs.
- **Badge:** regenerated `docs/assets/badges/blood-0.0.30.svg` with
  `node scripts/blood-badge.mjs 0.0.30` using the approved red for-the-badge template
  (`#555555` label / `#c4122f` value, 23px, square corners). Logo, README design, other badges
  and the responsive layout are unchanged; `node scripts/blood-badge.mjs --check` passes.
- **Documentation:** added this migration report and updated README, INSTALL, TESTING,
  COMPATIBILITY, PERFORMANCE, PLATFORM-SUPPORT, index, MIGRATION, CONTRIBUTING, production
  example README and CHANGELOG to distinguish the prepared `v0.18.0-preview` release candidate
  from the unchanged published `v0.17.0-preview` release on Blood 0.0.29. Release preparation
  added `docs/release-notes-0.18.0-preview.md` and refreshed all current-facing guides.

## 4. Verification (Windows x86-64, Blood 0.0.30, offline)

The table below records the consolidated `v0.18.0-preview` release-candidate verification; the
original migration-pass counts were superseded by the corrected unique-test accounting.

| Check | Result |
| --- | --- |
| Workspace check / lint | `ok: check` / **0 lint findings** across all 36 CI packages |
| Pure/offline lane | **933/933** passed (`--engine native --skip-tag native`), including `examples/music-bot-core` once |
| Unique test inventory | **955** = **933 pure/offline** + **22 strict native**; **23** new regression tests over the 932-test `v0.17.0-preview` baseline; **0** baseline tests removed |
| Production example pure tests | **27/27** passed; preflight **11/11 positive** with `blood 0.0.30`, `core/voice/production 0.18.0`, verified official libopus 1.6.1 and libdave 1.3.0; compiler/version checks reject `0.0.29` |
| Badge guard | `node scripts/blood-badge.mjs --check` passes for `BLOOD | 0.0.30` |
| Strict native lane (22 tests) | **22/22 passed** in an isolated temporary copy using recovered, hash-verified official libdave 1.3.0 (`1764d01a...`) and libopus 1.6.1 (`00fdbcf1...`) plus FFmpeg 9.0.1; cleanup assertions passed. Providers remain ignored local dependencies, not committed or bundled. |
| Standalone 76-test bot / isolated consumers | Isolated temp copy of the private 76-test standalone bot passed check/lint/test/build (76/76). Fresh isolated core consumer and scaffolded project install/check/build/run paths passed; fresh Opus, DAVE and FFmpeg consumers passed lock/check/lint/test (1/1 each)/build/run with verified providers and active resources 0. |
| Benchmarks (87) | **87/87 availability** (`ok=true`, single-sample availability run, 57 core + 30 voice/DAVE/audio/music); no performance comparison claim. Historical full baselines remain in [PERFORMANCE.md](PERFORMANCE.md). |
| Soak / live Discord | No new soak (playback/audio/scheduling code unchanged; corrected 1800 s synthetic soak remains historical Blood 0.0.28 evidence). **No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30**; historical M7-B (Blood 0.0.26) and M7-C Phase C (Blood 0.0.28) records remain the only live evidence. |

All 955/955 unique tests, strict native tests, provider consumers and production preflight passed for the candidate. Linux and
macOS were not executed; hosted GitHub Actions remains blocked by the existing repository billing
restriction.

## 5. Rollback and release status

- Original migration based on `origin/main` `e02ec7f`; consolidated release candidate based on final
  integrated `main` `0630f6469d676a46366587f09b7a3202d166cae3`. `v0.18.0-preview` has **not** been
  tagged or published; publication requires separate authorization.
- Rollback: restore `package.lock` to `e81cbcb1b714` (`v0.0.29`) and use the preserved local
  Blood 0.0.29 toolchain; revert the migration changes. Published `v0.17.0-preview` artifacts,
  tags and release notes are untouched.
- No authenticated Discord operation, billing/security setting change, system-wide install or
  unrelated feature work was performed.
