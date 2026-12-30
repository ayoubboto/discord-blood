#!/bin/sh
# Strict native-provider verification mode.
# Runs only @tag("native") tests. These tests assert that the real official provider library or
# FFmpeg is available; they fail clearly instead of returning early and reporting a pass.
# On non-Windows platforms libopus has no fabricated pinned hash: install the official library
# and pass BDISCORD_LIBOPUS_PATH and BDISCORD_LIBOPUS_SHA256 explicitly. libdave uses its pinned
# platform hash and FFmpeg must be on PATH. No Discord service is contacted.
set -eu
command -v blood >/dev/null 2>&1 || { echo "test-native-providers: blood toolchain not found on PATH" >&2; exit 1; }
case "$(uname -s 2>/dev/null || echo unknown)" in
    MINGW*|MSYS*|CYGWIN*) ;;
    *)
        if [ -z "${BDISCORD_LIBOPUS_PATH:-}" ] || [ -z "${BDISCORD_LIBOPUS_SHA256:-}" ]; then
            echo "test-native-providers: set BDISCORD_LIBOPUS_PATH and BDISCORD_LIBOPUS_SHA256 to an explicitly verified libopus library" >&2
            exit 1
        fi
        ;;
esac
blood test --engine native --tag native apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload examples/music-bot-production
