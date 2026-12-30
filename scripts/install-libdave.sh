#!/bin/sh
# Downloads the official discord/libdave v1.3.0 release library, verifies both the release
# archive and extracted shared library SHA-256, and installs the library plus third-party
# licenses into the optional provider's vendor directory. No Discord connection is made.
set -eu

VERSION=1.3.0
DEST=apps/bdiscord-voice-dave/vendor
PLATFORM=
ARCHIVE=
while [ $# -gt 0 ]; do
    case "$1" in
        --destination) [ $# -ge 2 ] || { echo "install-libdave: --destination needs a value" >&2; exit 1; }; DEST=$2; shift 2 ;;
        --platform) [ $# -ge 2 ] || { echo "install-libdave: --platform needs a value" >&2; exit 1; }; PLATFORM=$2; shift 2 ;;
        --archive) [ $# -ge 2 ] || { echo "install-libdave: --archive needs a value" >&2; exit 1; }; ARCHIVE=$2; shift 2 ;;
        *) echo "install-libdave: unknown option $1" >&2; exit 1 ;;
    esac
done

if [ -z "$PLATFORM" ]; then
    case "$(uname -sm)" in
        "Darwin arm64") PLATFORM=macos-arm64 ;;
        "Darwin x86_64") PLATFORM=macos-x64 ;;
        "Linux aarch64"|"Linux arm64") PLATFORM=linux-arm64 ;;
        "Linux x86_64") PLATFORM=linux-x64 ;;
        *) echo "install-libdave: unsupported platform $(uname -sm)" >&2; exit 1 ;;
    esac
fi

case "$PLATFORM" in
    windows-x64)
        NAME=Windows-X64; FILE=libdave.dll; ENTRY=bin/libdave.dll
        ARCHIVE_HASH=82993c4a9e5836f1dca01b4f7afeba72454321034dc41fda74bc239f620be6a2
        FILE_HASH=1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e ;;
    linux-x64)
        NAME=Linux-X64; FILE=libdave.so; ENTRY=lib/libdave.so
        ARCHIVE_HASH=096e2b4cb64f4c9a5551b954ff717a89db7c5fe94e901860c339dd98d6f2c15d
        FILE_HASH=3e44c3e5126a667b3c16cd4ca382054ea277b30eff9e54cf1158dca9b7fc10e2 ;;
    linux-arm64)
        NAME=Linux-ARM64; FILE=libdave.so; ENTRY=lib/libdave.so
        ARCHIVE_HASH=024bb556da335c884471256bcb30e4871e19b0a63aaaf9eec9898f83d8e5f81c
        FILE_HASH=9051370e90c0f6ba9cbdb4d55c43ff2a37fe7138e552043bebde0238490e48bc ;;
    macos-arm64)
        NAME=macOS-ARM64; FILE=libdave.dylib; ENTRY=lib/libdave.dylib
        ARCHIVE_HASH=111e46c61f2fa7ef23c7a2f7840330e59bcdb75e77728d2244536a031e601e02
        FILE_HASH=9e7f9e28462cc907d464a116e3bccae09d6847ba85bfd7647246a2ea78e31ac0 ;;
    macos-x64)
        NAME=macOS-X64; FILE=libdave.dylib; ENTRY=lib/libdave.dylib
        ARCHIVE_HASH=041140b9fe4059e777d512219f796d00c8a3e38e98eb14cd49c9c5804b64367a
        FILE_HASH=9fb1e2936550def4992a8221835d98e41a4d3fa0bcb6b9e186726b7462ac403c ;;
    *) echo "install-libdave: unsupported platform $PLATFORM" >&2; exit 1 ;;
esac

for tool in unzip sha256sum; do
    command -v "$tool" >/dev/null 2>&1 || { echo "install-libdave: missing $tool" >&2; exit 1; }
done

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
zip="$work/libdave.zip"
if [ -n "$ARCHIVE" ]; then
    cp "$ARCHIVE" "$zip"
else
    command -v curl >/dev/null 2>&1 || { echo "install-libdave: missing curl" >&2; exit 1; }
    curl -fsSL -o "$zip" "https://github.com/discord/libdave/releases/download/v$VERSION/cpp/libdave-$NAME-boringssl.zip"
fi
found=$(sha256sum "$zip" | cut -d ' ' -f 1)
[ "$found" = "$ARCHIVE_HASH" ] || { echo "install-libdave: archive SHA-256 mismatch: $found" >&2; exit 1; }
unzip -q "$zip" "$ENTRY" 'licenses/*' -d "$work"
mkdir -p "$DEST/licenses"
cp "$work/$ENTRY" "$DEST/$FILE.new"
chmod 755 "$DEST/$FILE.new"
file_found=$(sha256sum "$DEST/$FILE.new" | cut -d ' ' -f 1)
if [ "$file_found" != "$FILE_HASH" ]; then
    rm -f "$DEST/$FILE.new"
    echo "install-libdave: library SHA-256 mismatch: $file_found" >&2
    exit 1
fi
mv "$DEST/$FILE.new" "$DEST/$FILE"
cp "$work"/licenses/* "$DEST/licenses/"
echo "libdave $VERSION ($PLATFORM) installed to $DEST/$FILE"
echo "Library SHA-256: $file_found"
echo "Third-party licenses: $DEST/licenses"
