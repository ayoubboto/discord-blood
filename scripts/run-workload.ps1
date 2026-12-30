param(
    [string]$OutFile = "docs/workload-0.17.0-m6.json",
    [string]$Blood = "blood"
)

# Runs the offline M6 real-provider workload (official libopus/libdave, controlled fake network
# transports, multi-guild scaling, capacity and bounded resource stress) and samples process
# working set/private memory/handles/threads/CPU while it runs. No Discord connection or user audio.
$ErrorActionPreference = "Stop"

& $Blood build --dev apps/bdiscord-voice-workload -o bdiscord-voice-workload
if ($LASTEXITCODE -ne 0) { throw "run-workload: build failed" }
$exe = Join-Path (Get-Location) "bdiscord-voice-workload.exe"
if (-not (Test-Path $exe)) { throw "run-workload: built binary not found: $exe" }

$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $exe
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
    Start-Sleep -Milliseconds 50
}
$p.WaitForExit()
$out = $outTask.Result
$err = $errTask.Result
$elapsed = ([DateTime]::UtcNow - $started).TotalSeconds
$cpu = $p.TotalProcessorTime.TotalSeconds
if ($err.Trim().Length -gt 0) { Write-Error $err }
$line = ($out -split "`r?`n" | Where-Object { $_.Trim().Length -gt 0 } | Select-Object -Last 1)
if (-not $line) { throw "run-workload: no JSON output: $out" }
$json = $line | ConvertFrom-Json
$process = [ordered]@{
    elapsed_seconds = [math]::Round($elapsed, 3)
    cpu_seconds = [math]::Round($cpu, 3)
    cpu_percent_avg = [math]::Round(($cpu / [math]::Max($elapsed, 0.001)) * 100.0, 3)
    working_set_start_bytes = $wsStart
    peak_working_set_bytes = $peakRss
    working_set_end_bytes = $(if ($wsEnd -gt 0) { $wsEnd } else { $peakRss })
    private_start_bytes = $privStart
    private_peak_bytes = $privPeak
    private_end_bytes = $(if ($privEnd -gt 0) { $privEnd } else { $privPeak })
    handles_start = $handlesStart
    handles_peak = $handlesPeak
    handles_end = $(if ($handlesEnd -gt 0) { $handlesEnd } else { $handlesPeak })
    threads_start = $threadsStart
    threads_peak = $threadsPeak
    threads_end = $(if ($threadsEnd -gt 0) { $threadsEnd } else { $threadsPeak })
    monitor_samples = $samples
}
$json | Add-Member -NotePropertyName process -NotePropertyValue ([pscustomobject]$process) -Force
$dir = Split-Path -Parent $OutFile
if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
$json | ConvertTo-Json -Depth 8 | Set-Content -Path $OutFile -Encoding utf8
Write-Output ($json | ConvertTo-Json -Depth 8)
exit $p.ExitCode