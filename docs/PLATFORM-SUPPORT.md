# Supported platforms and Linux verification procedure

## Support matrix

| Platform | Offline build/test | Live Discord networking | Status |
| --- | --- | --- | --- |
| Windows x86-64 | Verified with Blood 0.0.26: published `v0.16.0-preview` (`736` tests, `57` benchmarks). Verified with Blood 0.0.28 on the locally integrated `develop/0.17.0` candidate: unreleased 0.17.0 M7-C preparation/migration and accepted Phase C smoke corrections (`908` main pure + `10` explicit music-bot-core pure + `22` strict native = `940` distinct executions; `87` benchmarks; 0 lint findings; fresh isolated consumers and 76-test bot pass; production 27 pure + 1 native; voice 115/115) | `v0.16.0-preview` M7-B focused live verification executed on 2026-12-29 under Blood 0.0.26 (defects fixed; final focused guided retest `e5cabf5`); unreleased 0.17.0 M7-B minimal live passed at `ac2734b` under Blood 0.0.26 (DAVE-encrypted audible generated tone, clean shutdown, guarded cleanup restored 14 pre-existing commands). Under Blood 0.0.28 the accepted Phase C short encrypted playback smoke test passed at `3709e5f` (DAVE protocol 1, owner-confirmed audible tone, clean bounded shutdown; 17 commands deployed, 14 pre-existing preserved). M7-C broader single-owner controls prepared, not executed/authorized; no broader live operation was performed under Blood 0.0.28 | Current supported release platform |
| Linux x86-64 | **Not verified** | **Not verified** | Unsupported claim pending execution |
| macOS x86-64/arm64 | **Not verified** | **Not verified** | Unsupported claim pending execution |
| Other architectures | **Not verified** | **Not verified** | Not claimed |

The SDK is Blood-native and has no external language runtime. Package installation, file modes, signals, sockets and paths must still be verified on each claimed platform.

**Unreleased 0.17.0 Blood 0.0.28 integrated development checkpoint (locally fast-forwarded into `develop/0.17.0`; unpublished; rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves `f0b8d80`):** Windows x86-64 offline verification under Blood 0.0.28 passed check/lint, main pure/offline lane **908/908**, explicit music-bot-core pure **10/10** (**918** pure/offline), strict native lane **22/22** (**940** distinct executions), **87** benchmarks preserved (57 core + 30 voice/DAVE/audio/music), production **27 pure + 1 native**, voice **115/115**, music-bot **7/7**, workload/poll-budget `ok=true`, 0 lint findings, fresh isolated consumers and 76-test standalone bot pass, offline preflight positive/negative fail-closed (preflight now requires Blood 0.0.28), and corrected 1800 s production-config offline soak recorded (`ok=true`, 0 underruns; synthetic in-process). Migration updates package.lock to official `.Blood` packages at commit `c3b7430d145e` (`v0.0.28`), adds explicit `tls.Tls` provider wiring (`tls.Unaudited` pure-Blood default; optional official `tls.awslc`/`crypto.awslc` opt-in), adds root `Grant source:`, and updates preflight/CI/docs. M7-B minimal live verification at `ac2734b` was executed under Blood 0.0.26 and remains historical; the accepted Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (audible confirmed, DAVE protocol 1, 938 equal media frames, bounded clean shutdown), while broader M7-C controls remain not executed/authorized. M7-C diagnostics corrections added strict JSON parsing tests and persistent lifetime counters vs current-track timing. Published `v0.16.0-preview` remains on Blood 0.0.26; Linux/macOS/GitHub Actions remain unverified. See [TESTING.md](TESTING.md), [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md) and [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md).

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

1. Install Blood 0.0.28 for Linux x86-64 from the official release (`blood-0.0.28-linux-x86_64.tar.gz`, SHA-256 `6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b`) and verify its published SHA-256 checksum. Confirm `blood --version` reports `0.0.28`. (For the published `v0.16.0-preview` tag, Blood 0.0.26 remains the historical requirement.)
2. Obtain the exact candidate tree (local archive or branch/commit) and enter its root. Confirm `package.lock` pins the Blood 0.0.28 dependency graph (`c3b7430d145e`).
3. Run the offline gates:

   ```sh
   blood pkg lock
   sh scripts/install-libdave.sh
   blood check apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-voice-audio-bench apps/bdiscord-voice-soak apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler examples/commands-tour examples/dx-tour examples/feature-tour examples/management-tour examples/minimal-bot examples/m52-ping examples/m52-user-info examples/m52-options examples/m52-moderation examples/m52-panel examples/m52-workflow examples/m52-groups examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot-core examples/music-bot examples/music-bot-production
   blood lint apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-voice-audio-bench apps/bdiscord-voice-soak apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler examples/commands-tour examples/dx-tour examples/feature-tour examples/management-tour examples/minimal-bot examples/m52-ping examples/m52-user-info examples/m52-options examples/m52-moderation examples/m52-panel examples/m52-workflow examples/m52-groups examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot-core examples/music-bot examples/music-bot-production
   blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot-core examples/music-bot examples/music-bot-production
   ```

   Expected at the 0.17.0 Blood 0.0.28 integrated checkpoint on Windows x86-64: `ok: check`, `0 lint findings`, main pure lane `picked=908 executed=908 passed=908 failed=0 skipped=0 refused=0`, explicit music-bot-core pure `picked=10 executed=10 passed=10`, and strict native `picked=22 executed=22 passed=22` (real libdave/libopus/interop/workload/production tests require installed official libraries; the strict lane fails clearly when providers are missing). These counts are **not yet verified on Linux**; record actual Linux counts/output when the procedure is executed. Also run `scripts/run-workload.ps1`/`.sh` (Windows PowerShell wrapper or direct `blood run apps/bdiscord-voice-workload`) and `scripts/test-native-providers.ps1`/`.sh` as applicable.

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
8. Verify independent consumer and standalone bot compatibility in their own repositories against the same candidate commit, including their own test counts (expected 9/9 and 76/76 at this checkpoint).
9. Record the Linux host/compiler version, exact commit, command outputs, raw benchmark JSON and any permission/signal/socket observations. Do not claim live networking until a separately authorized live run is completed.
