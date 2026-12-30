#!/bin/sh
# Installs the official Xiph.Org libopus 1.6.1 shared library for the optional provider.
# The source archive SHA-256 and verified Windows x64 DLL SHA-256 are pinned. A prebuilt
# official library can be passed with --lib/--dll plus --expected-sha256 (on Windows x64 the
# pinned DLL hash is the default). Alternatively the script downloads the pinned source archive
# and builds with CMake when --build is supplied; the built library is copied into the
# destination and its actual SHA-256 is reported for explicit LibOpusConfig verification.
# No Discord service is contacted.
set -eu

VERSION=1.6.1
DEST=apps/bdiscord-voice-opus/vendor
LIB=
ARCHIVE=
BUILD=0
EXPECTED_SHA256=
SOURCE_URL="https://downloads.xiph.org/releases/opus/opus-$VERSION.tar.gz"
SOURCE_HASH=6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1
WINDOWS_DLL_HASH=00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be

while [ $# -gt 0 ]; do
    case "$1" in
        --destination) [ $# -ge 2 ] || { echo "install-libopus: --destination needs a value" >&2; exit 1; }; DEST=$2; shift 2 ;;
        --dll|--lib) [ $# -ge 2 ] || { echo "install-libopus: $1 needs a value" >&2; exit 1; }; LIB=$2; shift 2 ;;
        --archive) [ $# -ge 2 ] || { echo "install-libopus: --archive needs a value" >&2; exit 1; }; ARCHIVE=$2; shift 2 ;;
        --expected-sha256) [ $# -ge 2 ] || { echo "install-libopus: --expected-sha256 needs a value" >&2; exit 1; }; EXPECTED_SHA256=$2; shift 2 ;;
        --build) BUILD=1; shift ;;
        *) echo "install-libopus: unknown option $1" >&2; exit 1 ;;
    esac
done

sha256_file() {
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$1" | cut -d ' ' -f 1
    elif command -v shasum >/dev/null 2>&1; then
        shasum -a 256 "$1" | cut -d ' ' -f 1
    else
        echo "install-libopus: no sha256sum or shasum available" >&2
        exit 1
    fi
}

platform_name=$(uname -s 2>/dev/null || echo unknown)
platform_arch=$(uname -m 2>/dev/null || echo unknown)
case "$platform_name" in
    MINGW*|MSYS*|CYGWIN*) LIB_NAME=libopus.dll; PLATFORM=windows ;;
    Darwin) LIB_NAME=libopus.dylib; PLATFORM=macos ;;
    Linux) LIB_NAME=libopus.so; PLATFORM=linux ;;
    *) LIB_NAME=libopus.so; PLATFORM=unknown ;;
esac

mkdir -p "$DEST/licenses"

write_provenance() {
    actual=$1
    verification=$2
    {
        echo "library=xiph/opus"
        echo "version=$VERSION"
        echo "platform=$PLATFORM"
        echo "arch=$platform_arch"
        echo "source_url=$SOURCE_URL"
        echo "source_sha256=$SOURCE_HASH"
        echo "library_file=$LIB_NAME"
        echo "library_sha256=$actual"
        echo "verification=$verification"
    } > "$DEST/libopus-provenance.txt"
}

if [ -n "$LIB" ]; then
    [ -f "$LIB" ] || { echo "install-libopus: library not found: $LIB" >&2; exit 1; }
    expected=$EXPECTED_SHA256
    verification=explicit_expected_sha256
    if [ -z "$expected" ]; then
        if [ "$PLATFORM" = "windows" ] && [ "$platform_arch" = "x86_64" ]; then
            expected=$WINDOWS_DLL_HASH
            verification=pinned_windows_x64_sha256
        else
            echo "install-libopus: --expected-sha256 is required for prebuilt non-Windows libraries (no fabricated pinned hash)" >&2
            exit 1
        fi
    fi
    actual=$(sha256_file "$LIB")
    [ "$actual" = "$expected" ] || { echo "install-libopus: library SHA-256 mismatch: expected $expected, got $actual" >&2; exit 1; }
    cp "$LIB" "$DEST/$LIB_NAME"
    write_provenance "$actual" "$verification"
    echo "libopus $VERSION installed to $DEST/$LIB_NAME"
    echo "Library SHA-256: $actual ($verification)"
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
actual_source=$(sha256_file "$archive")
[ "$actual_source" = "$SOURCE_HASH" ] || { echo "install-libopus: source archive SHA-256 mismatch: $actual_source" >&2; exit 1; }
tar -xzf "$archive" -C "$work"
[ -f "$work/opus-$VERSION/COPYING" ] && cp "$work/opus-$VERSION/COPYING" "$DEST/licenses/opus-COPYING.txt"
if [ "$BUILD" -eq 0 ]; then
    echo "libopus $VERSION source archive verified (SHA-256 $actual_source)."
    echo "Re-run with --build to build with CMake, or pass --lib <official library> --expected-sha256 <sha256>."
    exit 0
fi
cmake -S "$work/opus-$VERSION" -B "$work/build" -DCMAKE_BUILD_TYPE=Release -DOPUS_BUILD_SHARED_LIBRARY=ON -DOPUS_BUILD_TESTING=OFF -DOPUS_BUILD_PROGRAMS=OFF -DOPUS_FIXED_POINT=OFF
cmake --build "$work/build" --config Release
built=
for candidate in \
    "$work/build/opus.dll" \
    "$work/build/Release/opus.dll" \
    "$work/build/libopus.so" \
    "$work/build/libopus.so.0" \
    "$work/build/libopus.dylib"; do
    if [ -f "$candidate" ]; then built=$candidate; break; fi
done
if [ -z "$built" ]; then
    echo "install-libopus: CMake build did not produce a known shared library path under $work/build" >&2
    exit 1
fi
actual=$(sha256_file "$built")
verification=built_reported_sha256
if [ -n "$EXPECTED_SHA256" ]; then
    [ "$actual" = "$EXPECTED_SHA256" ] || { echo "install-libopus: built library SHA-256 mismatch: expected $EXPECTED_SHA256, got $actual" >&2; exit 1; }
    verification=explicit_expected_sha256
fi
cp "$built" "$DEST/$LIB_NAME"
write_provenance "$actual" "$verification"
echo "libopus $VERSION built and installed to $DEST/$LIB_NAME"
echo "Library SHA-256: $actual ($verification)"
if [ "$verification" = "built_reported_sha256" ]; then
    echo "Pass this explicit SHA-256 to LibOpusConfig.expected_sha256; non-Windows hashes are not silently pinned."
fi
