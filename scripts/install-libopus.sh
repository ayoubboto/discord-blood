#!/bin/sh
# Installs the official Xiph.Org libopus 1.6.1 shared library for the optional provider.
# The source archive SHA-256 and verified Windows x64 DLL SHA-256 are pinned. A prebuilt official
# DLL can be passed with --dll, or the script downloads the pinned source archive and builds with
# CMake when --build is supplied. No Discord service is contacted.
set -eu

VERSION=1.6.1
DEST=apps/bdiscord-voice-opus/vendor
DLL=
ARCHIVE=
BUILD=0
SOURCE_URL="https://downloads.xiph.org/releases/opus/opus-$VERSION.tar.gz"
SOURCE_HASH=6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1
WINDOWS_DLL_HASH=00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be

while [ $# -gt 0 ]; do
    case "$1" in
        --destination) [ $# -ge 2 ] || { echo "install-libopus: --destination needs a value" >&2; exit 1; }; DEST=$2; shift 2 ;;
        --dll) [ $# -ge 2 ] || { echo "install-libopus: --dll needs a value" >&2; exit 1; }; DLL=$2; shift 2 ;;
        --archive) [ $# -ge 2 ] || { echo "install-libopus: --archive needs a value" >&2; exit 1; }; ARCHIVE=$2; shift 2 ;;
        --build) BUILD=1; shift ;;
        *) echo "install-libopus: unknown option $1" >&2; exit 1 ;;
    esac
done

mkdir -p "$DEST/licenses"

if [ -n "$DLL" ]; then
    [ -f "$DLL" ] || { echo "install-libopus: DLL not found: $DLL" >&2; exit 1; }
    actual=$(sha256sum "$DLL" | cut -d ' ' -f 1)
    [ "$actual" = "$WINDOWS_DLL_HASH" ] || { echo "install-libopus: library SHA-256 mismatch: $actual" >&2; exit 1; }
    cp "$DLL" "$DEST/libopus.dll"
    echo "libopus $VERSION installed to $DEST/libopus.dll"
    echo "Library SHA-256: $actual"
    exit 0
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
archive="$work/opus-$VERSION.tar.gz"
if [ -n "$ARCHIVE" ]; then
    cp "$ARCHIVE" "$archive"
else
    command -v curl >/dev/null 2>&1 || { echo "install-libopus: missing curl" >&2; exit 1; }
    curl -fsSL -o "$archive" "$SOURCE_URL"
fi
actual_source=$(sha256sum "$archive" | cut -d ' ' -f 1)
[ "$actual_source" = "$SOURCE_HASH" ] || { echo "install-libopus: source archive SHA-256 mismatch: $actual_source" >&2; exit 1; }
tar -xzf "$archive" -C "$work"
[ -f "$work/opus-$VERSION/COPYING" ] && cp "$work/opus-$VERSION/COPYING" "$DEST/licenses/opus-COPYING.txt"
if [ "$BUILD" -eq 0 ]; then
    echo "libopus $VERSION source verified in $work/opus-$VERSION"
    echo "Re-run with --build to build with CMake, or pass --dll <official libopus.dll>."
    exit 0
fi
cmake -S "$work/opus-$VERSION" -B "$work/build" -DCMAKE_BUILD_TYPE=Release -DOPUS_BUILD_SHARED_LIBRARY=ON -DOPUS_BUILD_TESTING=OFF -DOPUS_BUILD_PROGRAMS=OFF -DOPUS_FIXED_POINT=OFF
cmake --build "$work/build"
echo "libopus $VERSION built under $work/build; copy the platform shared library to $DEST/."
