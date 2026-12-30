param(
    [int]$Seconds = 600,
    [string]$OutFile = "docs/soak-0.17.0-m6.json",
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
$wsStart = [uint64]0
$wsEnd = [uint64]0
$privStart = [uint64]0
$privPeak = [uint64]0
$privEnd = [uint64]0
$handlesStart = [int]0
$handlesPeak = [int]0
$handlesEnd = [int]0
$threadsStart = [int]0
$threadsPeak = [int]0
$threadsEnd = [int]0
$samples = 0
while (-not $p.HasExited) {
    try {
        $p.Refresh()
        $ws = [uint64]$p.WorkingSet64
        if ($ws -eq 0 -or $p.HasExited) { break }
        $priv = [uint64]$p.PrivateMemorySize64
        $handles = [int]$p.HandleCount
        $threads = [int]$p.Threads.Count
        if ($samples -eq 0) {
            $wsStart = $ws
            $privStart = $priv
            $handlesStart = $handles
            $threadsStart = $threads
        }
        $wsEnd = $ws
        $privEnd = $priv
        $handlesEnd = $handles
        $threadsEnd = $threads
        if ($ws -gt $peakRss) { $peakRss = $ws }
        if ($priv -gt $privPeak) { $privPeak = $priv }
        if ($handles -gt $handlesPeak) { $handlesPeak = $handles }
        if ($threads -gt $threadsPeak) { $threadsPeak = $threads }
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
$json | Add-Member -NotePropertyName process_working_set_start_bytes -NotePropertyValue $wsStart -Force
$json | Add-Member -NotePropertyName process_peak_working_set_bytes -NotePropertyValue $peakRss -Force
$json | Add-Member -NotePropertyName process_working_set_end_bytes -NotePropertyValue $wsEnd -Force
$json | Add-Member -NotePropertyName process_private_start_bytes -NotePropertyValue $privStart -Force
$json | Add-Member -NotePropertyName process_private_peak_bytes -NotePropertyValue $privPeak -Force
$json | Add-Member -NotePropertyName process_private_end_bytes -NotePropertyValue $privEnd -Force
$json | Add-Member -NotePropertyName process_handles_start -NotePropertyValue $handlesStart -Force
$json | Add-Member -NotePropertyName process_handles_peak -NotePropertyValue $handlesPeak -Force
$json | Add-Member -NotePropertyName process_handles_end -NotePropertyValue $handlesEnd -Force
$json | Add-Member -NotePropertyName process_threads_start -NotePropertyValue $threadsStart -Force
$json | Add-Member -NotePropertyName process_threads_peak -NotePropertyValue $threadsPeak -Force
$json | Add-Member -NotePropertyName process_threads_end -NotePropertyValue $threadsEnd -Force
$json | Add-Member -NotePropertyName monitor_samples -NotePropertyValue $samples -Force
$dir = Split-Path -Parent $OutFile
if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
$json | ConvertTo-Json -Depth 6 | Set-Content -Path $OutFile -Encoding utf8
Write-Output ($json | ConvertTo-Json -Depth 6)
exit $p.ExitCode
