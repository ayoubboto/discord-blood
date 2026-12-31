param(
    [string]$Destination = "apps/bdiscord-voice-dave/vendor",
    [ValidateSet("", "windows-x64", "linux-x64", "linux-arm64", "macos-arm64", "macos-x64")]
    [string]$Platform = "",
    [string]$ArchivePath = ""
)

$ErrorActionPreference = "Stop"
$version = "1.3.0"
$baseUrl = "https://github.com/discord/libdave/releases/download/v$version/cpp"

$specs = @{
    "windows-x64" = @{
        Archive = "libdave-Windows-X64-boringssl.zip"
        ArchiveSha256 = "82993c4a9e5836f1dca01b4f7afeba72454321034dc41fda74bc239f620be6a2"
        Entry = "bin/libdave.dll"
        File = "libdave.dll"
        FileSha256 = "1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e"
    }
    "linux-x64" = @{
        Archive = "libdave-Linux-X64-boringssl.zip"
        ArchiveSha256 = "096e2b4cb64f4c9a5551b954ff717a89db7c5fe94e901860c339dd98d6f2c15d"
        Entry = "lib/libdave.so"
        File = "libdave.so"
        FileSha256 = "3e44c3e5126a667b3c16cd4ca382054ea277b30eff9e54cf1158dca9b7fc10e2"
    }
    "linux-arm64" = @{
        Archive = "libdave-Linux-ARM64-boringssl.zip"
        ArchiveSha256 = "024bb556da335c884471256bcb30e4871e19b0a63aaaf9eec9898f83d8e5f81c"
        Entry = "lib/libdave.so"
        File = "libdave.so"
        FileSha256 = "9051370e90c0f6ba9cbdb4d55c43ff2a37fe7138e552043bebde0238490e48bc"
    }
    "macos-arm64" = @{
        Archive = "libdave-macOS-ARM64-boringssl.zip"
        ArchiveSha256 = "111e46c61f2fa7ef23c7a2f7840330e59bcdb75e77728d2244536a031e601e02"
        Entry = "lib/libdave.dylib"
        File = "libdave.dylib"
        FileSha256 = "9e7f9e28462cc907d464a116e3bccae09d6847ba85bfd7647246a2ea78e31ac0"
    }
    "macos-x64" = @{
        Archive = "libdave-macOS-X64-boringssl.zip"
        ArchiveSha256 = "041140b9fe4059e777d512219f796d00c8a3e38e98eb14cd49c9c5804b64367a"
        Entry = "lib/libdave.dylib"
        File = "libdave.dylib"
        FileSha256 = "9fb1e2936550def4992a8221835d98e41a4d3fa0bcb6b9e186726b7462ac403c"
    }
}

if ($Platform -eq "") {
    $arch = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString().ToLowerInvariant()
    if ($IsWindows -or $env:OS -eq "Windows_NT") { $Platform = "windows-x64" }
    elseif ($IsMacOS) { $Platform = if ($arch -eq "arm64") { "macos-arm64" } else { "macos-x64" } }
    elseif ($IsLinux) { $Platform = if ($arch -eq "arm64") { "linux-arm64" } else { "linux-x64" } }
    else { throw "install-libdave: unsupported platform; pass -Platform windows-x64|linux-x64|linux-arm64|macos-arm64|macos-x64" }
}
if (-not $specs.ContainsKey($Platform)) { throw "install-libdave: unsupported platform $Platform" }
$spec = $specs[$Platform]
$work = Join-Path ([System.IO.Path]::GetTempPath()) ("libdave-install-" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $work -Force | Out-Null
try {
    $archive = if ($ArchivePath -ne "") { $ArchivePath } else { Join-Path $work $spec.Archive }
    if ($ArchivePath -eq "") {
        Invoke-WebRequest -Uri "$baseUrl/$($spec.Archive)" -OutFile $archive -UseBasicParsing
    }
    $actualArchiveHash = (Get-FileHash -Path $archive -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualArchiveHash -ne $spec.ArchiveSha256) {
        throw "install-libdave: archive SHA-256 mismatch: expected $($spec.ArchiveSha256), got $actualArchiveHash"
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [System.IO.Compression.ZipFile]::OpenRead($archive)
    try {
        $entry = $zip.Entries | Where-Object { $_.FullName -eq $spec.Entry } | Select-Object -First 1
        if ($null -eq $entry) { throw "install-libdave: archive does not contain $($spec.Entry)" }
        $destFull = [System.IO.Path]::GetFullPath($Destination)
        New-Item -ItemType Directory -Path $destFull -Force | Out-Null
        $target = Join-Path $destFull $spec.File
        [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $target, $true)
        $actualFileHash = (Get-FileHash -Path $target -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($actualFileHash -ne $spec.FileSha256) {
            Remove-Item -Path $target -Force -ErrorAction SilentlyContinue
            throw "install-libdave: library SHA-256 mismatch: expected $($spec.FileSha256), got $actualFileHash"
        }
        $licenseDir = Join-Path $destFull "licenses"
        New-Item -ItemType Directory -Path $licenseDir -Force | Out-Null
        foreach ($lic in $zip.Entries) {
            if ($lic.FullName.StartsWith("licenses/") -and -not $lic.FullName.EndsWith("/")) {
                $name = [System.IO.Path]::GetFileName($lic.FullName)
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($lic, (Join-Path $licenseDir $name), $true)
            }
        }
        Write-Output "libdave $version ($Platform) installed to $target"
        Write-Output "Library SHA-256: $actualFileHash"
        Write-Output "Third-party licenses: $licenseDir"
    } finally {
        $zip.Dispose()
    }
} finally {
    if (Test-Path $work) { Remove-Item -Path $work -Recurse -Force -ErrorAction SilentlyContinue }
}
