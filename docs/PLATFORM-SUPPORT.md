# Supported platforms and Linux verification procedure

> **v0.18.0-preview release candidate (not yet published):** the candidate tree is verified offline on Windows x86-64 under Blood 0.0.30: full 36-package check/lint (0 findings), **933/933 pure/offline** passing, **955 unique tests** (**23** new, **0** removed), **22 strict native** tests inventoried but not executed locally (official libdave/libopus vendor libraries absent), **87/87 benchmark availability**, CLI/showcase, scaffold/consumer/deploy fixtures, isolated 76-test standalone bot copy, archives and hygiene checks. No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30. Published `v0.17.0-preview` remains on Blood 0.0.29. See [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md) and [TESTING.md](TESTING.md).

## Support matrix

| Platform | Offline build/test | Live Discord networking | Status |
| --- | --- | --- | --- |
| Windows x86-64 | Verified with Blood 0.0.30 for the prepared `v0.18.0-preview` release candidate: check ok, 0 lint findings, **933/933 pure/offline** passing, 955 unique tests inventoried (23 new, 0 removed), 22 strict native tests inventoried but not executed locally, 87 benchmark availability, CLI/showcase/scaffold/consumer/deploy fixtures, isolated 76-test bot copy, archives and hygiene checks pass. Historical published `v0.17.0-preview` on Blood 0.0.29: 932 unique tests (910 pure/offline + 22 strict native; historically reported as 942 executions including 10 repeated `music-bot-core` executions), 87 benchmarks, fresh isolated consumers and 76-test bot, workload/poll-budget `ok=true`. Prior Blood 0.0.28 checkpoint preserved 940 executions (later reconciled as unique/duplicate counts) | Historical live evidence only: M7-B minimal live passed at `ac2734b` under Blood 0.0.26 (DAVE-encrypted audible generated tone, clean shutdown, guarded cleanup restored 14 pre-existing commands); accepted Phase C short encrypted playback smoke test passed at `3709e5f` under Blood 0.0.28 (DAVE protocol 1, owner-confirmed audible tone, clean bounded shutdown; 17 commands deployed, 14 pre-existing preserved); `v0.16.0-preview` focused live verification executed 2026-12-29 under Blood 0.0.26. **No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30.** M7-C Phase D is paused; broader single-owner controls, reconnect, multi-user, moderator/DJ, multi-guild and extended live playback remain not executed/UNVERIFIED | Windows x86-64 offline-verified; release candidate pending publication |
| Linux x86-64 | **Not verified** | **Not verified** | Unsupported claim pending execution |
| macOS x86-64/arm64 | **Not verified** | **Not verified** | Unsupported claim pending execution |
| Other architectures | **Not verified** | **Not verified** | Not claimed; non-Windows AArch64 requires Clang 18+ / Apple Clang 17+ with Blood 0.0.30 |

The SDK is Blood-native and has no external language runtime. Package installation, file modes, signals, sockets and paths must still be verified on each claimed platform.

**v0.18.0-preview prepared release candidate on Blood 0.0.30 (not yet published or tagged):** Windows x86-64 offline verification passed full 36-package check/lint (0 findings), pure/offline lane **933/933** (23 new regression tests over the 932-test baseline, zero baseline tests removed; **955 unique tests** including 22 strict native), **87/87 benchmark availability** (`ok=true`, single-sample availability run), production **27 pure + 1 strict native**, voice **115/115**, music-bot **7/7**, CLI/showcase versions `0.18.0`, scaffold/consumer/deploy fixtures, isolated 76-test bot copy, archive extraction/smoke, and documentation/hygiene checks. Strict native provider execution (22 tests) and provider consumers were not run locally because official libdave/libopus vendor libraries are absent (FFmpeg 9.0.1 available). Blood 0.0.30 compatibility moves `package.lock` to `c28f09053cb2` (`v0.0.30`) with unchanged content hashes, requires no SDK source changes, and updates preflight/CI/docs. **No live Discord operation was performed under Blood 0.0.30**; historical M7-B (0.0.26) and M7-C Phase C (0.0.28, `3709e5f`) remain the only live records. Published `v0.17.0-preview` remains unchanged on Blood 0.0.29; Linux/macOS/GitHub Actions remain unverified. See [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [TESTING.md](TESTING.md), [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md) and [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md).

**v0.17.0-preview published pre-release on Blood 0.0.29 (released from branch `feat/voice-audio-0.17.0`; based on `develop/0.17.0` at `8ce1147`, `origin/main` merged at `4f0edd6`; rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`):** Windows x86-64 offline verification under Blood 0.0.29 passed full 36-package check/lint (0 findings), main pure/offline lane **910/910**, explicit music-bot-core pure **10/10** (**920** pure/offline), strict native lane **22/22** (**942** historical executions; later reconciled as **932 unique tests** = **910 pure/offline** + **22 strict native** because 10 `examples/music-bot-core` tests were repeated), **87** benchmarks preserved (57 core + 30 voice/DAVE/audio/music), production **27 pure + 1 native**, voice **115/115**, music-bot **7/7**, workload/poll-budget `ok=true`, fresh isolated consumers and 76-test standalone bot pass, and offline preflight **11/11** positive / wrong-compiler fail-closed negative (preflight requires Blood 0.0.29). Migration updates `package.lock` to official `.Blood` packages at commit `e81cbcb1b714` (`v0.0.29`), moves pure voice stream descriptors to owned `Option<std.os.Fd>` without adding FFI, fixes semantic numeric command-schema comparison (`0` == `0.0`), adds a `std.Log.Sim` redaction test, and updates preflight/CI/docs. Corrected 1800 s production-config soak remains historical Blood 0.0.28 evidence (`ok=true`, 0 underruns; synthetic in-process). **No live Discord operation was performed under Blood 0.0.29**; historical M7-B (0.0.26) and accepted M7-C Phase C short smoke (0.0.28, `3709e5f`) remain the only live records, M7-C Phase D is paused and broader controls remain UNVERIFIED. The previous `v0.16.0-preview` release remains on Blood 0.0.26; Linux/macOS/GitHub Actions remain unverified. See [TESTING.md](TESTING.md), [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md), [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md) and [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md).

**Prior unreleased 0.17.0 Blood 0.0.28 integrated development checkpoint (historical; locally fast-forwarded into `develop/0.17.0`; rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserved `f0b8d80`):** Windows x86-64 offline verification under Blood 0.0.28 passed check/lint, main pure/offline lane **908/908**, explicit music-bot-core pure **10/10** (**918** pure/offline), strict native lane **22/22** (**940** distinct executions), **87** benchmarks preserved (57 core + 30 voice/DAVE/audio/music), production **27 pure + 1 native**, voice **115/115**, music-bot **7/7**, workload/poll-budget `ok=true`, 0 lint findings, fresh isolated consumers and 76-test standalone bot pass, offline preflight positive/negative fail-closed (preflight required Blood 0.0.28), and corrected 1800 s production-config offline soak recorded (`ok=true`, 0 underruns; synthetic in-process). Migration updated package.lock to official `.Blood` packages at commit `c3b7430d145e` (`v0.0.28`), added explicit `tls.Tls` provider wiring (`tls.Unaudited` pure-Blood default; optional official `tls.awslc`/`crypto.awslc` opt-in), added root `Grant source:`, and updated preflight/CI/docs. M7-B minimal live verification at `ac2734b` was executed under Blood 0.0.26 and remains historical; the accepted Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (audible confirmed, DAVE protocol 1, 938 equal media frames, bounded clean shutdown), while broader M7-C controls remained not executed/authorized. M7-C diagnostics corrections added strict JSON parsing tests and persistent lifetime counters vs current-track timing. The previous `v0.16.0-preview` release remains on Blood 0.0.26; Linux/macOS/GitHub Actions remain unverified. See [TESTING.md](TESTING.md), [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md) and [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md).

**Unreleased 0.17.0 M6.1 review reconciliation checkpoint (historical):** Windows x86-64 offline verification passed for corrected audio timing instrumentation, bounded soak outlier diagnostics, controlled scheduling-delay injection, short direct/monitored baseline comparison, native 4-worker libopus/libdave contention, corrected 30-minute wall-clock soak, opt-in production diagnostics, cooperative SIGINT/SIGTERM shutdown and emergency fallback documentation, M7 DAVE acceptance gates, CI workload coverage, install docs correction, libdave env overrides and moderator/DJ plan clarification. Checkpoint: **887** tests (**865** pure/offline + **22** strict native), **87** benchmarks, 0 lint findings, fresh isolated consumers and 76-test bot pass. No live Discord, authenticated operation, Linux/macOS or GitHub Actions execution; M7 not begun. See [TESTING.md](TESTING.md) and [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md).

**Unreleased 0.17.0 M6 reliability/performance/resource-management checkpoint:** Windows x86-64 offline verification passed for the new `apps/bdiscord-voice-workload` real libopus+libdave workload/scaling/capacity/stress runner, the enhanced soak instrumentation and 30-minute wall-clock offline soak, 881 tests (**860** pure/offline + **21** strict native), 87 pure benchmarks (83 existing preserved + 4 new reliability), audio/music and libdave measurement runners, fresh isolated local consumers (core/voice/Opus/DAVE/FFmpeg), 76-test standalone bot, CLI/showcase/commands-tour, music-bot simulator/inspect/doctor/try, production example checks, missing-provider negative checks and 0 lint findings. Native shims gained process-wide serialization for multi-layer/worker safety. No live Discord voice/audio, authenticated operation, Linux/macOS execution or GitHub Actions execution was performed; the proposed M7 live plan is documented but not executed. See [TESTING.md](TESTING.md), [VOICE.md](VOICE.md), [MUSIC.md](MUSIC.md) and [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md).

**Unreleased 0.17.0 M5.6 voice/audio/music checkpoint:** Windows x86-64 offline verification passed for the optional `bdiscord_voice`, `bdiscord_voice_dave`, `bdiscord_voice_opus`, `bdiscord_voice_ffmpeg`, `bdiscord_voice_interop` and `bdiscord_voice_soak` packages, four voice examples, the independent `examples/music-bot` example, 26 pure voice/DAVE/audio/music benchmarks and native libdave/libopus/FFmpeg/audio measurement runners (exact M5.6 test counts in [TESTING.md](TESTING.md)). Full real-provider PCM->libopus->libdave->AES/XChaCha RTP->localhost UDP->open/decrypt->libopus decode tests passed in both modes and RTP rollover; real official libdave v1.3.0 and libopus 1.6.1 DLL tests passed; FFmpeg 9.0.1 CLI decoded synthetic local fixtures; music-bot simulator and effectful-client offline integration test passed with cleanup; the real >=10-minute wall-clock synthetic/local soak passed; `install-libopus.ps1 -Build` was executed with an actual local CMake/Ninja build and reported `built_reported_sha256` provenance. CI installs/runs native providers only on trusted push/workflow_dispatch runs, never on untrusted pull requests (no `pull_request_target`). No live Discord voice, real encrypted Discord media, audio receive or Linux/macOS execution was performed. Linux/macOS voice/DAVE/audio/music support is assessment-only until executed on those hosts; install scripts pin official hashes for other platforms.

## Exact Linux blocker at v0.16.0-preview

Host: Windows 11 Professionnel 10.0.26300 x86-64. Investigation found:

- WSL is not installed (`wsl -l -v` reports that the Windows Subsystem for Linux is not installed).
- Docker is not installed (`docker` is not recognized).
- No local `bash`, `sh`, QEMU or Multipass command is available.
- No authorized remote Linux host was provided.
- GitHub Actions remains blocked by the existing repository billing restriction; no billing or account settings were changed.

Therefore Linux x86-64 offline verification could not be performed. Linux support is not claimed from source review.

## Reproducible Linux x86-64 verification procedure

Run on a real Linux x86-64 host or an authorized Linux VM/container. Do not run authenticated/live steps without separate authorization.

1. Install Blood 0.0.30 for Linux x86-64 from the official release (`blood-0.0.30-linux-x86_64.tar.gz`, SHA-256 `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`) and verify its published SHA-256 checksum. Confirm `blood --version` reports `0.0.30`. (For historical `v0.17.0-preview`, Blood 0.0.29 remains the recorded requirement; `v0.16.0-preview` used Blood 0.0.26.)
2. Obtain the exact `v0.18.0-preview` release-candidate tree (local archive or branch/commit) and enter its root. Confirm `package.lock` pins the Blood 0.0.30 dependency graph (`c28f09053cb2`).
3. Run the offline gates:

   ```sh
   blood pkg lock
   sh scripts/install-libdave.sh
   blood check apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-voice-audio-bench apps/bdiscord-voice-soak apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler examples/commands-tour examples/dx-tour examples/feature-tour examples/management-tour examples/minimal-bot examples/m52-ping examples/m52-user-info examples/m52-options examples/m52-moderation examples/m52-panel examples/m52-workflow examples/m52-groups examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot-core examples/music-bot examples/music-bot-production
   blood lint apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-voice-audio-bench apps/bdiscord-voice-soak apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler examples/commands-tour examples/dx-tour examples/feature-tour examples/management-tour examples/minimal-bot examples/m52-ping examples/m52-user-info examples/m52-options examples/m52-moderation examples/m52-panel examples/m52-workflow examples/m52-groups examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot-core examples/music-bot examples/music-bot-production
   blood test --engine native --skip-tag native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot-core examples/music-bot examples/music-bot-production
   ```

   Expected at the 0.18.0-preview Blood 0.0.30 candidate on Windows x86-64: `ok: check`, `0 lint findings`, pure/offline lane `picked=933 executed=933 passed=933 failed=0 skipped=0 refused=0` (includes `examples/music-bot-core` once; no duplicate explicit step), and strict native `picked=22 executed=22 passed=22` when official libdave/libopus/FFmpeg providers are installed (not executed locally in the release-preparation environment because official libdave/libopus vendor libraries were absent). These counts are **not yet verified on Linux**; record actual Linux counts/output when the procedure is executed. Also run `scripts/run-workload.ps1`/`.sh` (Windows PowerShell wrapper or direct `blood run apps/bdiscord-voice-workload`) and `scripts/test-native-providers.ps1`/`.sh` as applicable.

4. Run the benchmark suite and preserve the raw JSON:

   ```sh
   blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json
   ```

5. Build the CLI and showcase:

   ```sh
   blood build --dev apps/bdiscord-cli -o bdiscord
   blood build --dev apps/hello -o showcase
   ./bdiscord --version
   ./showcase --demo
   ```

6. Verify offline examples and simulator:

   ```sh
   blood run examples/commands-tour
   blood test --engine native examples/m52-help
   for ex in ping user-info options moderation panel workflow groups help; do
     blood check "examples/m52-$ex"
     blood lint "examples/m52-$ex"
     blood build --dev "examples/m52-$ex" -o "m52-$ex"
   done
   blood run examples/m52-ping -- try ping --json
   blood run examples/m52-groups -- try admin --subcommand "role add" --option user=123 --option role=456 --json
   blood run examples/m52-help -- inspect --json
   blood run examples/m52-help -- doctor --json
   ```

7. Verify private POSIX permissions on Linux: create a `Log.File` and `StateBackend.Journal` under a temporary directory and check `stat -c '%a'` reports `600` for active/retained files. The Windows suite cannot exercise this path.
8. Verify independent consumer and standalone bot compatibility in their own repositories against the same candidate commit, including their own test counts (expected 1/1 per core/voice/Opus/DAVE/FFmpeg consumer and 76/76 for the standalone bot at this checkpoint; local transitive `file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for package commands).
9. Record the Linux host/compiler version, exact commit, command outputs, raw benchmark JSON and any permission/signal/socket observations. Do not claim live networking until a separately authorized live run is completed.
