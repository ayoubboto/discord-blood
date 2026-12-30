# Supported platforms and Linux verification procedure

## Support matrix

| Platform | Offline build/test | Live Discord networking | Status |
| --- | --- | --- | --- |
| Windows x86-64 | Verified with Blood 0.0.26 (`blood check`, `lint`, 736 tests, 57 benchmarks, CLI/showcase, examples) | M7-B focused live verification executed on 2026-12-29 for `v0.16.0-preview` (defects fixed; final focused guided retest executed against `e5cabf5`); historical `v0.15.0-preview` record remains | Current supported release platform |
| Linux x86-64 | **Not verified** | **Not verified** | Unsupported claim pending execution |
| macOS x86-64/arm64 | **Not verified** | **Not verified** | Unsupported claim pending execution |
| Other architectures | **Not verified** | **Not verified** | Not claimed |

The SDK is Blood-native and has no external language runtime. Package installation, file modes, signals, sockets and paths must still be verified on each claimed platform.

**Unreleased 0.17.0 M1–M3 voice/DAVE checkpoint:** Windows x86-64 offline verification passed for the optional `bdiscord_voice` and `bdiscord_voice_dave` packages, three voice examples, 16 pure voice/DAVE benchmarks and the native libdave measurement runner (783 native tests total including 736 preserved baseline tests). Live local UDP and loopback WebSocket adapter tests passed; the real official libdave v1.3.0 Windows DLL passed session/key-package/fail-closed/cleanup tests. No live Discord voice, encrypted interoperability, audio playback or Linux/macOS execution was performed. Linux/macOS voice/DAVE support is assessment-only until executed on those hosts; the install scripts pin official archive and library SHA-256 values for those platforms.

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

1. Install Blood 0.0.26 for Linux x86-64 from the official release and verify its published SHA-256 checksum. Confirm `blood --version` reports `0.0.26`.
2. Obtain the exact candidate tree (local archive or branch/commit) and enter its root. Confirm `package.lock` pins the Blood 0.0.26 dependency graph.
3. Run the offline gates:

   ```sh
   blood pkg lock
   sh scripts/install-libdave.sh
   blood check apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler examples/commands-tour examples/m52-ping examples/m52-user-info examples/m52-options examples/m52-moderation examples/m52-panel examples/m52-workflow examples/m52-groups examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime
   blood lint apps/bdiscord apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-bench apps/bdiscord-voice-dave-bench apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler examples/commands-tour examples/m52-ping examples/m52-user-info examples/m52-options examples/m52-moderation examples/m52-panel examples/m52-workflow examples/m52-groups examples/m52-help examples/voice-commands examples/voice-recovery examples/voice-runtime
   blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave examples/voice-commands examples/voice-recovery examples/voice-runtime
   ```

   Expected at the 0.17.0 M1–M3 checkpoint: `ok: check`, `0 lint findings`, and `picked=783 executed=783 passed=783 failed=0 skipped=0 refused=0` (736 baseline preserved; the real libdave tests require the installed official library).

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
