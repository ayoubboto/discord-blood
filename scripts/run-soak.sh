#!/bin/sh
# Runs the real wall-clock offline soak (synthetic audio, in-process codec/sink and local stream
# provider only; no Discord connection, sockets, audio device or user audio). Usage:
#   sh scripts/run-soak.sh [seconds] [outfile]
# Default duration is 600 seconds (10 minutes). Process CPU/working-set sampling is provided by
# scripts/run-soak.ps1 on Windows; this shell runner reports the soak's own RSS/heap/timing metrics.
set -eu
SECONDS_TO_RUN=${1:-600}
OUTFILE=${2:-docs/soak-0.17.0-m5.7.json}
case "$SECONDS_TO_RUN" in
    ''|*[!0-9]*) echo "run-soak: seconds must be a positive integer" >&2; exit 1 ;;
esac
[ "$SECONDS_TO_RUN" -ge 1 ] || { echo "run-soak: seconds must be at least 1" >&2; exit 1; }
blood build --dev apps/bdiscord-voice-soak -o bdiscord-voice-soak
./bdiscord-voice-soak "$SECONDS_TO_RUN" > "$OUTFILE.tmp"
code=$?
line=$(grep '^SOAK_RESULT ' "$OUTFILE.tmp" | tail -n 1 || true)
if [ -z "$line" ]; then
    cat "$OUTFILE.tmp" >&2
    rm -f "$OUTFILE.tmp"
    echo "run-soak: no SOAK_RESULT line" >&2
    exit 1
fi
printf '%s\n' "${line#SOAK_RESULT }" > "$OUTFILE"
rm -f "$OUTFILE.tmp"
cat "$OUTFILE"
exit $code
