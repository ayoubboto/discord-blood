param(
    [string]$OutputDir = "",
    [string]$Version = "0.19.0-preview"
)

$ErrorActionPreference = "Stop"
$repo = (git rev-parse --show-toplevel).Trim()
if ([string]::IsNullOrWhiteSpace($repo)) { throw "Run this script inside the Git repository." }
Set-Location $repo

if ([string]::IsNullOrWhiteSpace($OutputDir)) {
    $OutputDir = Join-Path $env:TEMP "discord-blood-public-package"
}
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$OutputDir = (Resolve-Path -LiteralPath $OutputDir).Path

function Convert-GlobToRegex([string]$Glob) {
    $escaped = [regex]::Escape($Glob)
    $escaped = $escaped.Replace("\*", "[^/]*").Replace("\?", "[^/]")
    return $escaped
}

$patterns = @(Get-Content -LiteralPath ".releaseignore" | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith("#") })
if ($patterns.Count -eq 0) { throw ".releaseignore has no patterns." }

$regexes = @()
foreach ($rawPattern in $patterns) {
    $pattern = $rawPattern.Replace("\", "/")
    if ($pattern.StartsWith("./")) { $pattern = $pattern.Substring(2) }
    if ($pattern.StartsWith("/")) {
        $body = $pattern.Substring(1)
        if ($body.EndsWith("/")) {
            $regexes += ("^" + (Convert-GlobToRegex $body))
        } else {
            $regexes += ("^" + (Convert-GlobToRegex $body) + "$")
        }
    } elseif ($pattern.EndsWith("/")) {
        $body = $pattern.TrimEnd("/")
        $regexes += ("(^|/)" + (Convert-GlobToRegex $body) + "/")
    } elseif ($pattern.Contains("/")) {
        $regexes += ("(^|/)" + (Convert-GlobToRegex $pattern) + "($|/)")
    } else {
        $regexes += ("(^|/)" + (Convert-GlobToRegex $pattern) + "$")
    }
}

function Test-Excluded([string]$Path) {
    foreach ($rx in $regexes) {
        if ($Path -match $rx) { return $true }
    }
    return $false
}

$tracked = @(git ls-files)
if ($LASTEXITCODE -ne 0 -or $tracked.Count -eq 0) { throw "git ls-files returned no files." }
$included = @($tracked | Where-Object { -not (Test-Excluded $_) })
if ($included.Count -eq 0) { throw "No files remain after applying .releaseignore." }

$rootName = "discord-blood-$Version"
$stageParent = Join-Path ([System.IO.Path]::GetTempPath()) ("discord-blood-public-" + [guid]::NewGuid().ToString("N"))
$stage = Join-Path $stageParent $rootName
New-Item -ItemType Directory -Force -Path $stage | Out-Null
try {
    foreach ($rel in $included) {
        $src = Join-Path $repo $rel
        $dst = Join-Path $stage $rel
        New-Item -ItemType Directory -Force -Path (Split-Path $dst -Parent) | Out-Null
        Copy-Item -LiteralPath $src -Destination $dst -Force
    }

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zipPath = Join-Path $OutputDir "$rootName-source.zip"
    if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
    $zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($rel in $included) {
            $entryName = "$rootName/$($rel.Replace('\', '/'))"
            $entry = $zip.CreateEntry($entryName)
            $src = Join-Path $stage $rel
            $in = [System.IO.File]::OpenRead($src)
            $out = $entry.Open()
            try { $in.CopyTo($out) } finally { $in.Dispose(); $out.Dispose() }
        }
    } finally {
        $zip.Dispose()
    }

    $tarPath = Join-Path $OutputDir "$rootName-source.tar.gz"
    if (Test-Path -LiteralPath $tarPath) { Remove-Item -LiteralPath $tarPath -Force }
    & tar -czf $tarPath -C $stageParent $rootName
    if ($LASTEXITCODE -ne 0) { throw "tar failed with exit code $LASTEXITCODE" }
} finally {
    if (Test-Path -LiteralPath $stageParent) { Remove-Item -LiteralPath $stageParent -Recurse -Force }
}

$zipHash = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()
$tarHash = (Get-FileHash -LiteralPath $tarPath -Algorithm SHA256).Hash.ToLowerInvariant()
[pscustomobject]@{
    files = $included.Count
    excluded_by_releaseignore = ($tracked.Count - $included.Count)
    zip = $zipPath
    zip_sha256 = $zipHash
    tar_gz = $tarPath
    tar_gz_sha256 = $tarHash
} | ConvertTo-Json -Depth 5
