# Strict native-provider verification mode.
# Runs only @tag("native") tests. These tests assert that the real official provider library or
# FFmpeg is available; they fail clearly instead of returning early and reporting a pass.
# On Windows the official libdave/libopus DLLs must be installed in their ignored vendor folders
# and ffmpeg must be on PATH. No Discord service is contacted.
$ErrorActionPreference = "Stop"
if (-not (Get-Command blood -ErrorAction SilentlyContinue)) {
    throw "blood toolchain not found on PATH"
}
blood test --engine native --tag native apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload examples/music-bot-production
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
