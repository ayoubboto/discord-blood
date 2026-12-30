param(
    [int]$Seconds = 600,
    [string]$OutFile = "docs/soak-0.17.0-m5.7.json",
    [string]$Blood = "blood"
)

# Runs the real wall-clock offline soak (synthetic audio, in-process codec/sink and local stream
# provider only; no Discord connection, sockets, audio device or user audio). Samples process
# CPU/working set while the soak runs and merges those measurements into the final JSON report.
$ErrorActionPreference = "Stop"
if ($Seconds -lt 1) { throw "run-soak: -Seconds must be at least 1" }

& $Blood build --dev apps/bdiscord-voice-soak -o bdiscord-voice-soak
if ($LASTEXITCODE -ne 0) { throw "run-soak: build failed" }
$exe = Join-Path (Get-Location) "bdiscord-voice-soak.exe"
if (-not (Test-Path $exe)) { throw "run-soak: built binary not found: $exe" }

$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $exe
$psi.Arguments = "$Seconds"
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$p = [System.Diagnostics.Process]::new()
$p.StartInfo = $psi
$started = [DateTime]::UtcNow
[void]$p.Start()
$outTask = $p.StandardOutput.ReadToEndAsync()
$errTask = $p.StandardError.ReadToEndAsync()
$peakRss = [uint64]0
$samples = 0
while (-not $p.HasExited) {
    try {
        $p.Refresh()
        if ([uint64]$p.WorkingSet64 -gt $peakRss) { $peakRss = [uint64]$p.WorkingSet64 }
        $samples += 1
    } catch {
        break
    }
    Start-Sleep -Milliseconds 1000
}
$p.WaitForExit()
$out = $outTask.Result
$err = $errTask.Result
$elapsed = ([DateTime]::UtcNow - $started).TotalSeconds
$cpu = $p.TotalProcessorTime.TotalSeconds
if ($err.Trim().Length -gt 0) { Write-Error $err }
$line = ($out -split "`r?`n" | Where-Object { $_ -like "SOAK_RESULT *" } | Select-Object -Last 1)
if (-not $line) { throw "run-soak: no SOAK_RESULT line in output: $out" }
$json = $line.Substring("SOAK_RESULT ".Length) | ConvertFrom-Json
$json | Add-Member -NotePropertyName process_elapsed_seconds -NotePropertyValue ([math]::Round($elapsed, 3)) -Force
$json | Add-Member -NotePropertyName process_cpu_seconds -NotePropertyValue ([math]::Round($cpu, 3)) -Force
$json | Add-Member -NotePropertyName process_cpu_percent_avg -NotePropertyValue ([math]::Round(($cpu / [math]::Max($elapsed, 0.001)) * 100.0, 3)) -Force
$json | Add-Member -NotePropertyName process_peak_working_set_bytes -NotePropertyValue $peakRss -Force
$json | Add-Member -NotePropertyName monitor_samples -NotePropertyValue $samples -Force
$dir = Split-Path -Parent $OutFile
if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
$json | ConvertTo-Json -Depth 6 | Set-Content -Path $OutFile -Encoding utf8
Write-Output ($json | ConvertTo-Json -Depth 6)
exit $p.ExitCode
