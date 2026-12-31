param(
    [string]$Destination = "apps/bdiscord-voice-opus/vendor",
    [string]$DllPath = "",
    [string]$SourceArchive = "",
    [string]$ExpectedSha256 = "",
    [switch]$Build
)

# Installs the official Xiph.Org libopus 1.6.1 shared library for the optional provider.
# The source archive SHA-256 and the verified Windows x64 DLL SHA-256 are pinned. A prebuilt
# official DLL can be passed with -DllPath, or the script downloads the pinned source archive and
# builds it with CMake when -Build is supplied. No network connection is made unless downloading
# the source archive; no Discord service is contacted.

$ErrorActionPreference = "Stop"
$version = "1.6.1"
$sourceUrl = "https://downloads.xiph.org/releases/opus/opus-$version.tar.gz"
$sourceSha256 = "6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1"
$windowsDllSha256 = "00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be"

$destFull = [System.IO.Path]::GetFullPath($Destination)
New-Item -ItemType Directory -Path $destFull -Force | Out-Null
$licenseDir = Join-Path $destFull "licenses"
New-Item -ItemType Directory -Path $licenseDir -Force | Out-Null

function Write-Provenance([string]$ActualHash, [string]$Verification) {
    $lines = @(
        "library=xiph/opus",
        "version=$version",
        "platform=windows",
        "source_url=$sourceUrl",
        "source_sha256=$sourceSha256",
        "library_file=libopus.dll",
        "library_sha256=$ActualHash",
        "verification=$Verification"
    )
    Set-Content -Path (Join-Path $destFull "libopus-provenance.txt") -Value $lines -Encoding utf8
}

if ($DllPath -ne "") {
    if (-not (Test-Path $DllPath)) { throw "install-libopus: DLL not found: $DllPath" }
    $expected = if ($ExpectedSha256 -ne "") { $ExpectedSha256.ToLowerInvariant() } else { $windowsDllSha256 }
    $verification = if ($ExpectedSha256 -ne "") { "explicit_expected_sha256" } else { "pinned_windows_x64_sha256" }
    $actual = (Get-FileHash -Path $DllPath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actual -ne $expected) {
        throw "install-libopus: library SHA-256 mismatch: expected $expected, got $actual"
    }
    Copy-Item -Path $DllPath -Destination (Join-Path $destFull "libopus.dll") -Force
    Write-Provenance $actual $verification
    Write-Output "libopus $version installed to $(Join-Path $destFull 'libopus.dll')"
    Write-Output "Library SHA-256: $actual ($verification)"
    if ($SourceArchive -ne "" -and (Test-Path $SourceArchive)) {
        $actualSource = (Get-FileHash -Path $SourceArchive -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($actualSource -ne $sourceSha256) { throw "install-libopus: source archive SHA-256 mismatch: $actualSource" }
        $work = Join-Path ([System.IO.Path]::GetTempPath()) ("libopus-license-" + [System.Guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Path $work -Force | Out-Null
        try {
            tar -xzf $SourceArchive -C $work
            $copying = Join-Path $work "opus-$version/COPYING"
            if (Test-Path $copying) { Copy-Item $copying (Join-Path $licenseDir "opus-COPYING.txt") -Force }
        } finally {
            Remove-Item -Path $work -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
    exit 0
}

$work = Join-Path ([System.IO.Path]::GetTempPath()) ("libopus-build-" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $work -Force | Out-Null
try {
    $archive = if ($SourceArchive -ne "") { $SourceArchive } else { Join-Path $work "opus-$version.tar.gz" }
    if ($SourceArchive -eq "") {
        Invoke-WebRequest -Uri $sourceUrl -OutFile $archive -UseBasicParsing
    }
    $actualSource = (Get-FileHash -Path $archive -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualSource -ne $sourceSha256) {
        throw "install-libopus: source archive SHA-256 mismatch: expected $sourceSha256, got $actualSource"
    }
    tar -xzf $archive -C $work
    $src = Join-Path $work "opus-$version"
    $copying = Join-Path $src "COPYING"
    if (Test-Path $copying) { Copy-Item $copying (Join-Path $licenseDir "opus-COPYING.txt") -Force }
    if (-not $Build) {
        Write-Output "libopus $version source verified at $src"
        Write-Output "Re-run with -Build to build with CMake, or pass -DllPath <official libopus.dll>."
        exit 0
    }
    $buildDir = Join-Path $work "build-win"
    cmake -S $src -B $buildDir -G Ninja -DCMAKE_BUILD_TYPE=Release -DOPUS_BUILD_SHARED_LIBRARY=ON -DOPUS_BUILD_TESTING=OFF -DOPUS_BUILD_PROGRAMS=OFF -DOPUS_FIXED_POINT=OFF
    if ($LASTEXITCODE -ne 0) { throw "install-libopus: CMake configure failed" }
    cmake --build $buildDir
    if ($LASTEXITCODE -ne 0) { throw "install-libopus: CMake build failed" }
    $built = Join-Path $buildDir "opus.dll"
    if (-not (Test-Path $built)) { throw "install-libopus: build did not produce $built" }
    $actual = (Get-FileHash -Path $built -Algorithm SHA256).Hash.ToLowerInvariant()
    # A locally built DLL depends on the local compiler/toolchain and will not match the pinned
    # official release DLL hash. Report its actual SHA-256 for explicit LibOpusConfig verification
    # unless the caller explicitly pinned an expected build hash.
    if ($ExpectedSha256 -ne "") {
        $expected = $ExpectedSha256.ToLowerInvariant()
        if ($actual -ne $expected) {
            throw "install-libopus: built library SHA-256 mismatch: expected $expected, got $actual"
        }
        $verification = "explicit_expected_sha256"
    } else {
        $verification = "built_reported_sha256"
    }
    Copy-Item -Path $built -Destination (Join-Path $destFull "libopus.dll") -Force
    Write-Provenance $actual $verification
    Write-Output "libopus $version built and installed to $(Join-Path $destFull 'libopus.dll')"
    Write-Output "Library SHA-256: $actual ($verification)"
    if ($verification -eq "built_reported_sha256") {
        Write-Output "Pass this explicit SHA-256 to LibOpusConfig.expected_sha256; locally built DLL hashes are not silently pinned."
    }
} finally {
    if (Test-Path $work) { Remove-Item -Path $work -Recurse -Force -ErrorAction SilentlyContinue }
}
