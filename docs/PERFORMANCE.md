# Performance baselines

This document records reproducible native Blood measurements for the SDK hot paths. It is a baseline, not a cross-machine comparison. Re-run on the same machine and compiler before comparing changes.

## v0.21.0-preview verification note (Blood 0.0.30; published 2027-01-02)

The published v0.21.0-preview release changes optional voice/audio/music code paths
(streaming/seek/gapless scheduling, processing and opt-in overlapping crossfade, music
framework, metadata/source providers) and aligns package versions while preserving the existing
**87** benchmarks. Release verification checked **87/87 benchmark availability** on Windows
x86-64 with a single-sample availability run (`--samples 1 --min-ms 1 --json`, `ok=true`; 57
core + 30 voice/DAVE/audio/music). A same-host measured comparison against the published
v0.20.0-preview commit `f603192` used `--samples 3 --min-ms 20 --json` for all 87 benchmarks:
median per-benchmark delta **-0.03%** (43 faster / 44 slower; host variance, no speedup claim),
allocations unchanged in 84/87, with expected increases in three music snapshot/diagnostics/
shuffle benchmarks from the new fields and unchanged opus-frames allocations/copies. This is a
targeted comparison, not a broad performance campaign; no throughput, latency or
distributed-scalability claim is made. The 22 strict native tests and fresh
core/voice/legacy-`Command`/Opus/DAVE/FFmpeg consumers passed in an isolated environment
(providers not bundled). See [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md)
and [TESTING.md](TESTING.md).

## v0.20.0-preview verification note (Blood 0.0.30; previous published)

The v0.20.0-preview release changes runtime scheduling, worker queues, rolling-restart
coordination and diagnostics while preserving the existing 87 benchmarks. Release verification
checked **87/87 benchmark availability** on Windows x86-64 with a single-sample availability run
(`--samples 1 --min-ms 1 --json`, `ok=true`; 43 `bdiscord-bench` + 11 `bdiscord-bench-effect` + 3
`bdiscord-bench-scheduler` = 57 core + 30 voice/DAVE/audio/music), **not** a comparative
performance campaign. One focused synthetic Gateway/sharding stress run was justified by the
scheduler/worker changes and completed offline; no unrelated voice soak campaign was run. No
broad throughput, latency or distributed-scalability claim is made. The published historical
baselines below remain reference records; the 22 strict native tests and fresh
core/voice/Opus/DAVE/FFmpeg/legacy-`Command` consumers passed in an isolated environment
(providers not bundled). See [release-notes-0.20.0-preview.md](release-notes-0.20.0-preview.md)
and [TESTING.md](TESTING.md).

## v0.19.0-preview verification note (Blood 0.0.30; previous published)

The v0.19.0-preview release adds HTTP interaction/Webhook Events endpoints, OAuth2,
role connections and REST additions, command-framework additions, Gateway cache consistency fixes,
bounded pagination collectors, structured error diagnostics and release documentation. No
playback scheduling, audio, voice or pump-cadence hot path changed. Release verification checked
**87/87 benchmark availability** on Windows x86-64 with a single-sample availability run
(`--samples 1 --min-ms 1 --json`, `ok=true`; 43 `bdiscord-bench` + 11 `bdiscord-bench-effect` + 3
`bdiscord-bench-scheduler` = 57 core + 30 voice/DAVE/audio/music), **not** a comparative
performance campaign. No broad performance claim is made. The published **87-benchmark** Blood
0.0.29 full baseline below remains the reference record; no new soak or workload campaign was run
for this release, and the corrected 1800 s soak remains historical Blood 0.0.28
evidence. The 22 strict native tests and fresh Opus/DAVE/FFmpeg consumers passed in an isolated
environment (providers not bundled). See
[release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md) and
[TESTING.md](TESTING.md).

## v0.18.0-preview verification note (Blood 0.0.30; previous published)

The Blood 0.0.30 migration and 0.18 command/CLI features change compiler/toolchain pins, lockfile
refs, preflight, command/CLI/scaffold/simulator code and documentation; no runtime, audio, voice or
playback scheduling hot path changed. Release verification checked **87/87 benchmark
availability** on Windows x86-64 with a single-sample availability run (`--samples 1 --min-ms 1
--json`, `ok=true`; 57 core + 30 voice/DAVE/audio/music), **not** a comparative performance
campaign. No broad performance claim is made. The published **87-benchmark** Blood 0.0.29 full
baseline below remains the reference record; workload/soak runners were not rerun in release
preparation (the corrected 1800 s soak remains historical Blood 0.0.28 evidence). The 22 strict native tests and Opus/DAVE/FFmpeg consumers passed in an isolated
environment, while comparative benchmark/profiling and workload/soak runs remain deferred to the v1.0 stabilization checklist.
See [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [TESTING.md](TESTING.md)
and [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md).

## 0.17.0 Blood 0.0.29 migration verification (published v0.17.0-preview)

Windows x86-64, Blood 0.0.29, offline. All **87** benchmarks remain present and pass (`ok=true`;
**57** core + **30** voice/DAVE/audio/music) with raw files
[`performance-baseline-0.17.0-0.0.29-core.json`](performance-baseline-0.17.0-0.0.29-core.json)
and [`performance-baseline-0.17.0-0.0.29-voice.json`](performance-baseline-0.17.0-0.0.29-voice.json)
(`--samples 5 --min-ms 50 --json`). This was a single host run with wide dispersion: compared
with the 0.0.28 raw runs, median per-benchmark delta was **+1.52%** on core (24 faster/33 slower)
and **+9.31%** on voice/DAVE/audio/music (9 faster/21 slower); allocation counters were
unchanged on 81/87 (six core counters differed). Variance is consistent with host/compiler
conditions, no benchmark path changed except internal stream FD ownership in pure voice, and
**no performance improvement is claimed**. The workload/poll-budget runner passed
(`ok=true`, [workload-0.17.0-0.0.29.json](workload-0.17.0-0.0.29.json), process CPU avg
**22.754%** over **6.661 s**, native 3-guild 121 frames through official libopus+libdave,
14 contexts/6 DAVE sessions closed). No new soak was run because no playback scheduling or
pump-cadence path changed; the corrected 1800 s production-config soak remains historical
Blood 0.0.28 evidence (see below). No live Discord operation occurred under Blood 0.0.29.

## 0.17.0 Blood 0.0.28 compiler migration comparison (historical checkpoint, locally integrated, unpublished)

Measured Windows x86-64, same host, offline/no Discord network, with official Blood 0.0.26 vs
verified official Blood 0.0.28; host-load variance applies and no broad speedup claim is made.
3-run benchmark medians (`--samples 5 --min-ms 50 --json`) from alternating runs are summarized
here; representative raw runs are in
[`performance-baseline-0.17.0-migration-0.0.26-core.json`](performance-baseline-0.17.0-migration-0.0.26-core.json),
[`...-voice.json`](performance-baseline-0.17.0-migration-0.0.26-voice.json),
[`...0.0.28-core.json`](performance-baseline-0.17.0-migration-0.0.28-core.json) and
[`...0.0.28-voice.json`](performance-baseline-0.17.0-migration-0.0.28-voice.json). Raw migration
soak/workload artifacts: [`soak-0.17.0-migration-0.0.26.json`](soak-0.17.0-migration-0.0.26.json),
[`soak-0.17.0-migration-0.0.28.json`](soak-0.17.0-migration-0.0.28.json),
[`workload-0.17.0-migration-0.0.26.json`](workload-0.17.0-migration-0.0.26.json) and
[`workload-0.17.0-migration-0.0.28.json`](workload-0.17.0-migration-0.0.28.json).

| Metric | Blood 0.0.26 | Blood 0.0.28 |
| --- | --- | --- |
| Clean CLI build (fresh compiler DB) | 7,212 ms, peak WS 1,088.5 MB | 5,410 ms, peak WS 1,106.5 MB |
| Incremental CLI build (touch edit) | 2,000 ms, peak WS 139.1 MB | 1,767 ms, peak WS 133.5 MB |
| CLI `--dev` binary size | 5,752,320 bytes | 5,830,656 bytes (+78,336 / +1.36%) |
| Showcase `--dev` binary size | 4,743,680 bytes | 4,826,624 bytes (+82,944 / +1.75%) |
| Warm full pure-test wall time (3 runs) | 14.57 / 16.16 / 14.63 s | 18.47 / 16.88 / 18.31 s |
| 57 core benchmark medians | baseline | median per-benchmark delta **-2.97%** (42 faster / 15 slower); allocations unchanged 52/57, lower on 5 file/journal/log benchmarks |
| 30 voice benchmark medians | baseline | median per-benchmark delta **-2.89%** (23 faster / 7 slower); allocations unchanged 30/30 |
| Workload runner overall | ok, CPU 22.685% / 6.819 s | ok, CPU 21.414% / 6.786 s |
| Native workload (3 guilds, 121 frames) | ok, 337 ms, 14 contexts / 6 DAVE sessions closed | ok, 338 ms, 14 contexts / 6 DAVE sessions closed |
| Poll-budget tick median us (1/3/5/10/16/31) | 1754/5022/6904/8214/9605/13531 | 1814/5146/6719/7598/8941/12715 |
| Poll fairness/deadlines | 0 ms spread, 0 missed, gap 21 ms, drift 1 ms | 0 ms spread, 0 missed, gap 21 ms, drift 1 ms |
| 600 s soak | `ok=true`, 90,078 frames, 0 underruns, 3 overruns, max drift 359 ms, 840 missed deadlines | `ok=true`, 90,138 frames, **0 underruns/0 overruns**, drift median/p95/p99/max **5/9/10/22 ms**, 3 missed deadlines (0.0033%), 0 dropped/skipped/failed tracks, 726 contexts closed/0 active, CPU 1.095% avg |

Representative in-repo microbenchmarks (3-run medians): `json_decode` 157.0 -> 155.2 ns,
`json_string` 11.6 -> 10.9 ns, `multipart_build` 338.2 -> 321.7 ns, Gateway
`event_parse_chunk` 1,892.9 -> 1,943.9 ns, `ingest_message` 1,958.0 -> 1,841.6 ns, voice
`media_seal_aes` 448.6 -> 438.0 ns, `media_open_aes` 471.6 -> 420.7 ns, `media_seal_xchacha`
219.3 -> 216.8 ns, `endpoint_validate` 32.1 -> 17.1 ns (host variance; no improvement claim).
The 5 measured allocation reductions under 0.0.28 were in `bench_log_async_emit_append`,
`bench_log_file_append`, `bench_state_file_put`, `bench_state_journal_put` and
`bench_state_journal_put_durable`; allocator counters in the other 82 benchmarks were unchanged.
The accepted M7-C Phase C short encrypted playback smoke test was performed under Blood 0.0.28
at `3709e5f` (audible synthetic Demo Tone, equal 938 frames played/encrypted/sent, peer
submission) and demonstrated the live media path; it is smoke evidence, not a performance
measurement. The subsequent focused offline correction pass changed production diagnostics JSON
serialization and lifetime counter retention only—not playback scheduling—so the **87**
benchmarks remain preserved and no new long soak was required. Broader live controls were not
performed under Blood 0.0.28.

## 0.17.0 M7-C corrected production-config soak and final offline measurements (Blood 0.0.28, locally integrated)

Final M7-C runs on the integrated `develop/0.17.0` tree under verified Blood 0.0.28 (Windows
x86-64, offline) preserve all **87** benchmarks (`ok=true`; 57 core + 30 voice/DAVE/audio/music)
with raw files
[`performance-baseline-0.17.0-m7c-0.0.28-core.json`](performance-baseline-0.17.0-m7c-0.0.28-core.json)
and [`...-voice.json`](performance-baseline-0.17.0-m7c-0.0.28-voice.json); no benchmark path
changed and no performance improvement claim is made. The final workload run
(`scripts/run-workload.ps1`, raw [`workload-0.17.0-m7c-0.0.28.json`](workload-0.17.0-m7c-0.0.28.json))
is `ok=true`, process CPU avg **21.271%** over **6.758 s**, with all native
workload/scale/capacity/stress/concurrency and synthetic poll-budget cases passing; the 1 ms
idle poll-budget figures are controlled fake-transport measurements, not live network latency
(see [M7-D-INVESTIGATION-PLAN.md](M7-D-INVESTIGATION-PLAN.md)).

The corrected 30-minute wall-clock offline soak
(`scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m7c-0.0.28.json`) exercises the
effective production player configuration recorded in the JSON (`volume=0.30`,
`audio.max_frames_per_pump=4`, `audio.max_catchup_ms=200`, frame buffer capacity/initial 25/2):
`ok=true`, elapsed **1,800,007 ms**, 3 guilds, **269,721** frames played = **270,081** sink
pushes - **360** cancel ops (exact lifetime match), **0** underruns, **51** overruns,
original-deadline lateness median/p95/p99/max **5/9/21/503 ms**, post-recovery max drift
**196 ms**, late frames **244,029**, missed deadlines **2,835** (1.05%), max consecutive late
**98**, cadence avg/max gap **20/479 ms**, catch-up bursts **1,596** / max catch-up frames **4**,
max delivery gap **479 ms**, dropped/skipped/delayed **0/0/0**, buffer high-water **25**,
track-queue high-water **9**, **540** tracks started/537 ended/0 failed; 360 cancel probes avg
**3,556 ns**/max **89,600 ns**; 360 provider cycles/0 errors; **2,160** contexts
opened/closed/reset max active **6** final **0**; RSS start/peak/end
**4,059,136/5,554,176/5,537,792** bytes; process CPU **19.844 s** over 1,800.658 s (**1.102%**
avg); working set **5,423,104/5,554,176/5,533,696** bytes; private
**3,039,232/3,043,328/2,953,216** bytes; handles **62/62/62**, threads **4/4/1** over **1,772**
samples; cumulative heap **13,670,534,960** bytes / **11,758,669** allocations (not live
memory). Clean final cleanup; the workload is **synthetic deterministic in-process codec/sink +
synthetic stream provider**, not live Discord/native-provider audio. Observed overruns and
lateness outliers are reported as measured; no host-scheduling cause is asserted, and no
improvement over earlier runs is claimed (effective production config and run conditions differ;
historical artifacts are preserved separately). Earlier Blood 0.0.26/M7-B/M7-C runs below remain
preserved as historical evidence.

## 0.17.0 M7-B/M7-C offline verification and 600-second soak (historical Blood 0.0.26)

M7-B minimal live verification passed at `ac2734b` (see [TESTING.md](TESTING.md)); M7-C offline
preparation changed the multi-guild poll scheduling path, production music-bot pump cadence and
default catch-up budget, and catalog fixtures. Benchmarks were preserved and re-run on Windows
x86-64, Blood 0.0.26 (`--samples 5 --min-ms 50 --json`): **57/57** core benchmarks
(`blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler`) and
**30/30** voice/DAVE/audio/music benchmarks (`blood bench apps/bdiscord-voice-bench`) passed
(`ok=true`, 87 total); no benchmark path was rewritten and no performance improvement is claimed
from these single noisy runs. M7-A raw baseline files remain the detailed timing record.

The synthetic multi-guild poll-budget workload (`scripts/run-workload.ps1`, overall `ok=true`,
process CPU avg **22.973%** over **6.869 s**) measured a 1 ms idle live-poll model at
1/3/5/10/16/31 guilds: idle poll calls **40/120/160/160/160/160**, polls per session
**40/40, 40/40, 32/32, 16/16, 10/10, 5..6**, pump busy **72/208/283/334/404/539 ms**
(**8/25/32/34/38/41%**), tick median **1840/5207/7010/8367/10114/13862 us**, tick max
**2193/5710/7841/10460/12332/17429 us**; all cases `ready_guilds=guild_count`,
`play_failures=0`, 0 missed deadlines, fairness spread 0 ms, max delivery gap 21 ms, max drift
1 ms. This is a controlled fake-transport model, not a live Discord multi-guild measurement.

A real 600-second wall-clock offline soak was repeated after the scheduling/playback changes
(`scripts/run-soak.ps1 -Seconds 600`; raw kept outside the repository): `ok=true`, elapsed
**600,005 ms**, 3 guilds, **90,078** frames played = **90,198** sink pushes - **120** cancel ops,
**0** underruns, **3** overruns, drift median/p95/p99/max **5/9/19/359 ms**, post-recovery max
drift **151 ms**, late frames **81,606**, missed deadlines **840** (0.93%), max consecutive late
**107**, cadence avg/max gap **19/359 ms**, catch-up bursts **603** / max catch-up frames **4**,
max delivery gap **170 ms**, dropped/skipped/delayed **0/0/0**, frame-buffer high-water **25**,
track-queue high-water **9**, **183** tracks started/180 ended/0 failed; 120 cancel probes avg
**3,747 ns**/max **25,900 ns**; 120 provider cycles/0 errors; **726** contexts
opened/closed/reset, max active **6**, final **0**; RSS start/peak/end
**4,063,232/5,488,640/5,472,256** bytes; process CPU **7.672 s** over 600.384 s (**1.278%** avg);
working set **5,378,048/5,488,640/5,472,256** bytes; private
**3,022,848/3,026,944/2,928,640** bytes; handles **59/59/59**, threads **4/4/1** over **592**
samples; cumulative heap **4,566,700,056** bytes / **3,928,117** allocations (not live memory).
The 359 ms original-deadline lateness (legacy `drift_max_ms` field name) / 151 ms post-recovery
drift outlier and 3 overruns are recorded as observed outliers (0.93% missed deadlines, zero
underruns/dropped/failed tracks, clean final cleanup); the historical run does not establish a
host-scheduling cause (controlled delay injection reproduces a similar signature but does not
prove the cause of this event). The M6.1 30-minute soak remains preserved as historical evidence; no live
Discord playback, production CPU/RSS or cross-machine claim is made.

## 0.17.0 M7-A benchmark preservation and targeted lifetime-counter soak

M7-A preserves all **87** existing benchmarks (57 core + 30 voice/DAVE/audio/music) with 0 lint
findings; raw M7-A runs are in
[`performance-baseline-0.17.0-m7a-core.json`](performance-baseline-0.17.0-m7a-core.json) and
[`performance-baseline-0.17.0-m7a-voice.json`](performance-baseline-0.17.0-m7a-voice.json)
(`--samples 5 --min-ms 50 --json`, Windows x86-64, Blood 0.0.26; host variance applies and no
performance improvement is claimed). M6.1 benchmark artifacts remain preserved separately.

Final live-readiness corrections (sanitized diagnostics, journaled deployment/recovery, preview
and guarded cleanup, initial-snapshot presence, stale/reconnect handling) changed no benchmark,
audio timing or playback path; the **87** benchmarks and M7-A raw baseline files remain the
record and no new performance run or improvement claim is made. The correction pass did not rerun
a soak.

A targeted 12-second wall-clock offline soak was run only to verify the lifetime delivery
counter fix across track resets (`scripts/run-soak.ps1 -Seconds 12 -OutFile
docs/soak-0.17.0-m7a-short.json`): `ok=true`, elapsed **12,005 ms**, 3 guilds, **1,803** frames
played = **1,806** sink pushes − **3** cancellation probe pushes (exact match), 6 tracks started /
3 ended / 0 failed, 0 underruns/overruns, 0 dropped/skipped/delayed frames, 21 contexts
opened/closed/final 0, process CPU 0.188 s / 1.521% avg. The full 30-minute soak was intentionally
not repeated because no scheduling/timing behavior changed; the M6.1 30-minute artifact remains
preserved as historical evidence.

## 0.17.0 M6.1 timing correction, native contention and corrected wall-clock soak

M6.1 preserves all **87** existing benchmarks (57 core + 30 voice/DAVE/audio/music); raw M6.1
runs are in [`performance-baseline-0.17.0-m6.1-core.json`](performance-baseline-0.17.0-m6.1-core.json)
and [`performance-baseline-0.17.0-m6.1-voice.json`](performance-baseline-0.17.0-m6.1-voice.json).
M6 benchmark artifacts remain preserved separately.

**Corrected audio timing:** `AudioPlayer`/`StreamingAudioPlayer` now record original deadline
lateness before overrun re-anchor and separately record post-recovery scheduling drift,
missed deadlines, consecutive late frames, catch-up bursts, max catch-up frames, max delivery
gap and delayed frames. Soak reports per-guild timing and bounded outlier diagnostics. Short 30 s
direct vs external-monitor runs were equivalent (drift median/p95/p99/max **5/9/10/11 ms**,
overruns/missed deadlines **0**, cadence avg/max gap **19/22 ms**, outliers 0; monitor CPU
~1.08%, working-set peak 5,402,624 bytes, private peak 2,998,272 bytes). Controlled 250 ms delay
injection every 1 s reproduced **24 overruns**, **24 missed deadlines**, original lateness max
**260 ms**, cadence max gap **271 ms**, post-recovery drift max **10 ms**, and outliers with
`sleep_overshoot_ms` ~250 ms. The original M6 soak (including its 197 ms drift max, 42 overruns,
1,815 missed deadlines and 521 ms cadence gap) remains preserved as historical evidence; its
exact root cause is not proven beyond the recorded host evidence, while controlled injection
demonstrates the mechanism that produces this signature.

**Native concurrency:** 4-worker contention with official libopus/libdave and blocking
`SRWLOCK`/`pthread_mutex_t` shim locks completed with zero errors/deadlocks: opus baseline
64 ops vs contended 256 ops; dave baseline 32 ops vs contended 128 ops; contexts 954/954 final 0;
dave sessions 166/166 final 0; native logs discarded 1,706. Isolated concurrency run CPU ~75%
(short single-core-equivalent sample); max operation latency increased under 4-worker
contention as expected (reported in `workload-0.17.0-m6.1-concurrency.json`).

**Corrected 30-minute wall-clock soak:** `scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m6.1.json`: `ok=true`, elapsed **1,800,000 ms**, 3 guilds, **270,744** sink pushes / **270,384** drift samples, **269,394** frames played, **0** underruns, **0** overruns, original-deadline drift median/p95/p99/max **5/9/11/112 ms**, late frames **245,382**, missed deadlines **2,031** (0.75%), max consecutive late **74**, cadence avg/max gap **19/122 ms**, catch-up bursts **762**, max catch-up frames **4**, max delivery gap **122 ms**, dropped/skipped/delayed **0/0/0**, frame-buffer high-water **25**, track-queue high-water **9**, **543** tracks started/540 ended/0 failed; **360** cancellation probes avg **3,238 ns**/max **12,500 ns**; **360** provider cycles/0 errors; **2,166** contexts opened/closed/reset, max active **6**, final **0**; RSS start/peak/end **4,083,712/5,496,832/5,464,064** bytes; process CPU **18.516 s** over 1,800.493 s (**1.028%** avg); working set **5,406,720/5,496,832/5,455,872** bytes; private **3,014,656/3,018,752/2,908,160** bytes; handles **59/59/59**; threads **4/4/1** over **1,776** samples; cumulative heap **13,703,699,232** bytes / **11,787,800** allocations (not live memory). Bounded outliers (16) show `late_frame` recoveries with sleep overshoot ~87–112 ms and tick duration up to ~20 ms, consistent with short host pauses and within the 200 ms re-anchor threshold (hence zero overruns). Original M6 soak remains preserved at [`soak-0.17.0-m6.json`](soak-0.17.0-m6.json). Corrected raw: [`soak-0.17.0-m6.1.json`](soak-0.17.0-m6.1.json). These are bounded offline synthetic/local-host measurements, not live Discord or production claims.

## 0.17.0 M6 reliability/performance/resource-management checkpoint (57 core + 30 voice pure benchmarks; real-provider workload and 30-minute wall-clock soak)

M6 preserved all **83** existing pure benchmarks and added **4** additive reliability benchmarks in `apps/bdiscord-voice-bench` (57 core + 30 voice/DAVE/audio/music = **87** total). Raw results: [`performance-baseline-0.17.0-m6-core.json`](performance-baseline-0.17.0-m6-core.json) and [`performance-baseline-0.17.0-m6-voice.json`](performance-baseline-0.17.0-m6-voice.json) (`blood bench --samples 5 --min-ms 50 --json`, Windows x86-64, Blood 0.0.26; host variance visible, no performance improvement is claimed). New reliability benchmarks (single-run medians; allocations are per iteration):

| M6 benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_voice_outbound_queue_backpressure` | 17.32 | 1 |
| `bench_voice_media_open_reordered` | 1,215.42 | 3 |
| `bench_voice_music_runtime_diagnostics_json` | 1,070.68 | 36 |
| `bench_music_checked_move_stale_reject` | 0.44 | 0 |

**M6.1 drift investigation:** alternating 30-second M5.6/M5.7 runs (3 pairs each, same host) using the enhanced soak instrumentation measured both median **5 ms**, p95 **9 ms**, p99 **10 ms**, max **11–12 ms**, missed deadlines **0**, underruns/overruns **0**, cadence average **19 ms** / max gap **22 ms**. The earlier M5.7 long-soak maximum of 43 ms was not reproduced; the cause was not established, so no scheduling code was changed and no variance improvement is claimed. Raw: [`drift-0.17.0-m6.json`](drift-0.17.0-m6.json).

**M6.2/M6.3/M6.5 real-provider workload, scaling and stress** (`scripts/run-workload.ps1`, raw [`workload-0.17.0-m6.json`](workload-0.17.0-m6.json), official libopus 1.6.1 + libdave 1.3.0, synthetic audio, controlled fake transports): native workload 3 guilds, 6 tracks started/ended/0 failed, 121 verified frames, 14 contexts opened/closed/0 active, 6 libdave sessions created/destroyed/0 active, pause isolated/queue progressed/cancel clean. Scale cases 1/3/5/10/16 guilds: frames sent 40/120/200/400/640, tracks ended 2/6/10/20/32, tick median 116/356/653/1313/1869 µs, p95 145/593/1472/2976/3339 µs, p99 328/2214/3771/4478/4834 µs, max 1.9/4.4/10.0/19.9/29.8 ms, fairness spread 0/60/60/60/60 ms, pause isolated true, contexts opened==closed 18/30/50/90/154, final sessions/transport/UDP 0. Provider-aware capacity: 31 effective players with libopus (63 contexts / worst-case 2 per player), 32nd join rejected `Capacity`, leave recovers without restart. Bounded stress (32 cycles × 2 guilds): 64 joins/leaves/player destroys, 192 tracks started/160 ended/0 failed/32 skipped, 64 stream opens/closes, 64 source failures, 11 cancellations, 64 context cycles; max active contexts 4, contexts 634/634/0 final; sessions/players/transport/UDP final 0; queued tracks high-water 3, buffer frames high-water 4; RSS start/after-warmup/peak/end 8.61/8.60/8.88/8.60 MB (flat after warm-up); cumulative heap delta 24.78 MB / 28,183 allocations (cumulative allocation, not live memory); process working set 7.09/11.0/8.81 MB, private memory 4.12/6.69/4.44 MB, handles 85/85/80, threads 4/4/4 over 13 samples.

**M6.8 real 30-minute wall-clock soak:** `scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m6.json` (Windows x86-64, Blood 0.0.26, synthetic deterministic in-process codec/sink + synthetic stream provider; no Discord connection; independent real official libopus+libdave workload/stress and audio/dave measurement runners cover the native providers): `ok=true`, elapsed **1,800,002 ms**, 3 guilds, **270,099** sink pushes (**269,739** drift samples), **268,761** frames played, **0** underruns, **42** overruns, drift median/p95/p99/max **5/9/11/197 ms**, late frames **244,149**, missed deadlines **1,815** (0.67% of samples), max consecutive late **57**, cadence avg **20 ms**/max gap **521 ms**, frame-buffer high-water **25**, track-queue high-water **9**, **540** tracks started/537 ended/0 failed; **360** cancellation probes avg **3,272 ns**/max **5,900 ns**; **360** provider cycles/0 errors; **2,160** contexts opened/closed/reset, max active **6**, final **0**; RSS start/peak/end **4,059,136/5,439,488/5,398,528** bytes; process CPU **20.125 s** over 1,800.786 s (**1.118%** average), working set start/peak/end **5,152,768/5,439,488/5,394,432** bytes, private memory **2,867,200/3,006,464/2,887,680** bytes, handles **58/59/59**, threads **4/4/1** over **1,775** monitor samples; cumulative heap **13,671,490,056** bytes / **11,760,288** allocations (cumulative allocation, not live memory). The 197 ms drift outlier and 42 overruns are recorded as observed outliers (0.67% missed deadlines, zero underruns, zero failed tracks, clean final cleanup); the cause is not established by this run and no host-scheduling attribution is made (deterministic M6.4 recovery tests and workload pause/resume/cancel cover recovery). Raw: [`docs/soak-0.17.0-m6.json`](soak-0.17.0-m6.json). These are bounded offline measurements, not live Discord playback or production CPU/RSS claims.

## 0.17.0 M5.7 final correctness/production-provider checkpoint (57 core + 26 voice pure benchmarks preserved; real wall-clock soak)

All **83/83** pure benchmarks are preserved with unchanged allocations on all 83 (`blood bench` samples 5, min-ms 50, Windows x86-64, Blood 0.0.26). Against the M5.6 candidate on the same host the 83-benchmark median delta was **-1.44%** (54 faster / 29 slower; host variance visible; no improvement claim). Native audio/music measurement runner (`apps/bdiscord-voice-audio-bench`, single run): `ok=true`; libopus encode avg **134,797 ns/frame**, decode avg **39,832 ns/frame**, 1000-frame deterministic playback pump avg **406 ns**, cancellation avg **506 ns** (max 800 ns), 100-frame wall-clock runs **1,980 ms** normal / **1,979 ms** loaded with 0 underruns/overruns, max drift 16 ms / 7 ms, jitter 10 ms / 7 ms; 1000 music queue stress operations **438,900 ns**; 100-frame music player pump **757,600 ns**; 4 interleaved guild players 100 frames; 50 create/play/stop/destroy cycles cleaned up; RSS ~4.31 MB -> ~6.50 MB (includes runner layers). Native libdave runner `ok=true`: 181 sessions created/destroyed, 0 active, 1,165 native logs discarded. Real wall-clock offline soak (`apps/bdiscord-voice-soak`, `scripts/run-soak.ps1 -Seconds 600 -OutFile docs/soak-0.17.0-m5.7.json`, Windows x86-64, Blood 0.0.26): `ok=true`, elapsed **600,003 ms**, 3 guilds with repeat-all synthetic 10-second tracks, **90,255** sink pushes (**89,805** sampled guild frames), **0** underruns, **0** overruns, max drift **43 ms**, max jitter **43 ms**, frame-buffer high-water **25**, track-queue high-water **9**, 183 tracks started / 180 ended / 0 failed; 120 cancellation probes avg **2,910 ns** (max **5,900 ns**), 120 provider handle cycles with 0 errors, 726 contexts opened/closed/reset, max active 6, final active 0; RSS **4,063,232** start / **5,427,200** peak / **5,410,816** end bytes; process CPU **5.672 s** over 600.104 s (**0.945%** average), peak working set **5,427,200** bytes. Heap counters are cumulative allocation (4.57 GB over the run) and are not live RSS. Raw result: [`docs/soak-0.17.0-m5.7.json`](soak-0.17.0-m5.7.json). Simulated benchmarks remain separate in `apps/bdiscord-voice-audio-bench`; these are bounded offline measurements, not live Discord playback or production CPU/RSS claims.

## 0.17.0 M5.6 correctness/integration/reliability checkpoint (57 core + 26 voice pure benchmarks preserved; real wall-clock soak)

All **83/83** pure benchmarks are preserved with unchanged allocations on all 83 (`blood bench` samples 5, min-ms 50, Windows x86-64, Blood 0.0.26). Against M5.5 commit `f4ddc06` on the same host the 83-benchmark median delta was **-0.10%** (43 faster / 40 slower; host variance visible; no improvement claimed). In the recorded run `bench_music_queue_enqueue_pagination` was 1,257.86 ns/iter (+7.71% vs M5.5; 5 allocs) and `bench_music_queue_shuffle_move` was 3,311.28 ns/iter (-0.34%; 5 allocs); the queue generated-ID fast path avoids scanning for explicit IDs unless a custom ID is present.

Native audio/music measurement runner (`apps/bdiscord-voice-audio-bench`, single run): `ok=true`; libopus encode avg **110,937 ns/frame**, decode avg **27,652 ns/frame**, 1000-frame deterministic playback pump avg **324 ns**, cancellation avg **277 ns** (max 500 ns), 100-frame wall-clock runs **1,983 ms** normal / **1,982 ms** loaded with 0 underruns/overruns, max drift 5 ms, jitter 4 ms; 1000 music queue stress operations **547,200 ns**; 100-frame music player pump **1,223,700 ns**; 4 interleaved guild players 100 frames; 50 create/play/stop/destroy cycles cleaned up; RSS ~4.31 MB → ~6.52 MB (includes runner layers). Native libdave runner `ok=true`: 181 sessions created/destroyed, 0 active, 1,165 native logs discarded.

Real wall-clock offline soak (`apps/bdiscord-voice-soak`, `scripts/run-soak.ps1 -Seconds 600`, Windows x86-64, Blood 0.0.26): `ok=true`, elapsed **600,001 ms**, 3 guilds with repeat-all synthetic 10-second tracks, **90,261** sink pushes (**89,802** sampled guild frames), **0** underruns, **0** overruns, max drift **12 ms**, max jitter **12 ms**, frame-buffer high-water **25**, track-queue high-water **9**, 183 tracks started / 180 ended / 0 failed; 120 cancellation probes avg **3,268 ns** (max **5,400 ns**), 120 provider handle cycles with 0 errors, 726 contexts opened/closed/reset, max active 6, final active 0; RSS **4,063,232** start / **5,419,008** peak / **5,402,624** end bytes; process CPU **5.812 s** over 600.47 s (**0.968%** average), peak working set **5,419,008** bytes. Heap counters are cumulative allocation (4.57 GB over the run) and are not live RSS. Raw result: [`docs/soak-0.17.0-m5.6.json`](soak-0.17.0-m5.6.json). Simulated benchmarks remain separate in `apps/bdiscord-voice-audio-bench`.

These are bounded offline measurements, not live Discord playback or production CPU/RSS claims.

## 0.17.0 M4.1 + M5 offline music/audio checkpoint (57 core benchmarks preserved + 26 voice/DAVE/audio/music pure benchmarks + native audio measurements)

Pure-Blood benchmarks: `blood bench apps/bdiscord-voice-bench --samples 5 --min-ms 100 --json` exited 0 with **26/26** entries (22 M4 preserved + 4 M5 music). Core suite `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 3 --min-ms 50 --json` exited 0 with **57/57** preserved. Single-run Windows x86-64 medians (host variance applies; no improvement claim):

| M5 music benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_music_queue_enqueue_pagination` | 1,070.12 | 5 |
| `bench_music_queue_shuffle_move` | 2,667.04 | 5 |
| `bench_music_policy_authorize` | 21.14 | 0 |
| `bench_music_snapshot_json` | 569.20 | 23 |

Native audio/music measurement runner (`apps/bdiscord-voice-audio-bench`, Windows x86-64, Blood 0.0.26, official libopus 1.6.1 + FFmpeg 9.0.1, single run): `ok=true`; libopus encode/decode and WAV-to-track timings as recorded in the M4 section below; 1000 music queue stress operations **302,600 ns**; 100-frame music player pump **2,342,600 ns** (100 frames completed, 0 failures); 4 interleaved guild music players x 25 frames **100 frames**; 50 repeated create/play/stop/destroy cycles all cleaned up; `music_player_heap_delta` ~51.8 KB and `music_player_cleanup_delta` ~1.37 MB during the runner (runtime/layer allocations included). M4.1 wall-clock runs: 100 frames (~2 s audio) normal **1,982 ms** and loaded **1,980 ms**, 0 underruns/overruns, max drift **5 ms**, jitter **4 ms**; 60 s WAV (11,520,044 bytes) streamed 100 frames with RSS ~4.30 MB → ~6.46 MB and bounded heap growth; streaming cancellation avg **1.1 us**, max **2.1 us**. These are bounded offline measurements, not live Discord playback or CPU-percentage claims.

## 0.17.0 M4 offline audio/media checkpoint (57 core benchmarks preserved + 22 voice/DAVE/audio pure benchmarks + native audio measurements)

Pure-Blood benchmarks: `blood bench apps/bdiscord-voice-bench --samples 5 --min-ms 50 --json` exited 0 with **22/22** entries (16 M2/M3 preserved + 6 M4). All **57** core benchmarks remain unchanged/preserved. Single-run Windows x86-64 medians (host variance applies; no improvement claim):

| M4 benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_voice_media_seal_aes` | 418.99 | 3 |
| `bench_voice_media_open_aes` | 427.04 | 1 |
| `bench_voice_media_seal_xchacha` | 206.37 | 3 |
| `bench_voice_wav_parse` | 4,938.62 | 10 |
| `bench_voice_opus_frames_track` | 316.90 | 26 |
| `bench_voice_playback_metrics_json` | 139.70 | 7 |

Native audio measurement runner (`apps/bdiscord-voice-audio-bench`, Windows x86-64, Blood 0.0.26, official libopus 1.6.1 + FFmpeg 9.0.1, synthetic fixtures, single run): `ok=true`; 200 libopus 20 ms stereo encodes avg **80,944 ns/frame**; 200 decodes avg **18,342 ns/frame**; 20 WAV→AudioTrack conversions of a 200 ms synthetic clip avg **1,069,040 ns**; 1000-frame deterministic continuous playback (20 s simulated, 1 frame/pump at 20 ms cadence) total **291,200 ns**, avg **291 ns/pump**, 0 underruns, 0 overruns, max drift 0 ms, buffer high-water 25 frames; 100 cancellation pumps avg **310 ns**, max **900 ns**; 100 load/play/stop lifecycles total **109,800 ns**; four independent guild players × 100 frames total **138,700 ns**; 3 FFmpeg CLI decodes of a 100 ms synthetic WAV avg **31,576,900 ns** producing 19,278 bytes each; heap 0 → ~13.28 MB and RSS ~4.29 MB → ~6.07 MB during the runner (includes runtime/layer allocations). These are bounded offline measurements, not live Discord playback or CPU-percentage claims.

## 0.17.0 M1–M3 voice/DAVE checkpoint (57 existing benchmarks preserved + 16 voice/DAVE benchmarks + native provider measurements)

Pure-Blood benchmarks: `blood bench apps/bdiscord-voice-bench --samples 10 --min-ms 200 --json` exited 0 with **16/16** entries (11 M2 preserved + 5 M3). Existing suite `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 5 --min-ms 50 --json` exited 0 with all **57** preserved entries. Single-run Windows x86-64 medians (host variance applies; no improvement claim):

| Benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_voice_close_classify` | 0.52 | 0 |
| `bench_voice_dave_diagnostics_json` | 325.22 | 13 |
| `bench_voice_dave_frame_parse` | 10.97 | 1 |
| `bench_voice_dave_provider_info_json` | 218.23 | 6 |
| `bench_voice_dave_readiness_transition` | 0.40 | 0 |
| `bench_voice_dave_unavailable_provider` | 0.39 | 0 |
| `bench_voice_diagnostics_json` | 686.21 | 24 |
| `bench_voice_discovery_packet` | 83.24 | 4 |
| `bench_voice_endpoint_validate` | 22.58 | 0 |
| `bench_voice_heartbeat_payload` | 34.25 | 1 |
| `bench_voice_identify_payload` | 131.76 | 5 |
| `bench_voice_lifecycle_transition` | 0.29 | 0 |
| `bench_voice_log_redacted_json` | 271.26 | 7 |
| `bench_voice_outbound_queue` | 21.48 | 1 |
| `bench_voice_resume_payload` | 122.64 | 3 |
| `bench_voice_select_protocol_payload` | 308.67 | 4 |

Native libdave v1.3.0 measurements (`apps/bdiscord-voice-dave-bench`, Windows x86-64, single run): layer acquire/release (SHA-256 verification + dynamic load + symbol validation + release) avg **2,343,960 ns** over 5 cycles; native session create+init+destroy avg **87,401 ns** over 100 cycles; key-package generation avg **118,812 ns** over 50 calls; four independent guild sessions (create + key package each + destroy) avg **973,555 ns** over 20 cycles; official media missing-key-ratchet fail-closed probe avg **446 ns** over 50 calls. 181 sessions created and destroyed, 0 active sessions, 1,165 native log messages discarded with no raw native output, heap ended ~13.76 MB, RSS ~4.06 MB → ~6.03 MB, single-threaded. These are bounded offline measurements, not live voice/audio performance claims.

## 0.17.0 M1–M2 voice checkpoint (57 existing benchmarks preserved + 11 voice benchmarks)

Raw voice run: `blood bench apps/bdiscord-voice-bench --samples 10 --min-ms 200 --json` on Windows x86-64, Blood 0.0.26. Existing suite: `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 5 --min-ms 50 --json` exited 0 with all **57** preserved entries. No existing benchmark path was rewritten. Single-run voice medians (host variance applies; no improvement claim):

| Benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_voice_close_classify` | 0.54 | 0 |
| `bench_voice_diagnostics_json` | 259.37 | 14 |
| `bench_voice_discovery_packet` | 65.48 | 4 |
| `bench_voice_endpoint_validate` | 19.49 | 0 |
| `bench_voice_heartbeat_payload` | 33.50 | 1 |
| `bench_voice_identify_payload` | 101.00 | 5 |
| `bench_voice_lifecycle_transition` | 0.28 | 0 |
| `bench_voice_log_redacted_json` | 179.93 | 7 |
| `bench_voice_outbound_queue` | 15.11 | 1 |
| `bench_voice_resume_payload` | 66.48 | 3 |
| `bench_voice_select_protocol_payload` | 79.48 | 4 |

Offline stress: `examples/voice-recovery` (100 cycles) ended with zero active transport/UDP handles, zero sessions, zero queued frames, one thread (no voice threads), RSS ~4.07 MB -> ~4.76 MB and heap ~1.16 MB. The package stress test runs 200 cycles and asserts cleanup and bounded heap growth. These are bounded offline measurements, not live voice performance claims.

## 0.16.0-preview (M7-A/M7-B) checkpoint (57 benchmarks preserved)

M7-A changes are limited to REST path validation, command-permission documentation, standalone bot integration and packaging; no benchmark path was rewritten. All **57** benchmarks remain present and the final offline baseline remains [`performance-baseline-0.16.0-m6.json`](performance-baseline-0.16.0-m6.json) (M6-vs-M5.2 three-run median +2.34% with host variance; M5.2-vs-pre-M5.2 median +0.06%; allocations unchanged except prior logging floating rounding). M7-A did not claim a performance improvement. The final M7-A full-suite run completed all 57 benchmarks: derived registration **2,193.12 ns/iter** (39 allocs; 12,264 heap bytes), derived dispatch **1,823.43 ns/iter** (12 allocs; 1,288 heap bytes), `bench_log_redacted_json` **372.33 ns/iter** (2 allocs; 464 heap bytes); benchmark median RSS **4,423,680** bytes, max RSS **12,038,144**, max peak RSS **25,964,544**. Host-load caveats from M6 still apply. No authenticated live latency measurement was performed.

## 0.16.0 M6 release-candidate checkpoint (57 benchmarks preserved)

Raw final baseline: [`performance-baseline-0.16.0-m6.json`](performance-baseline-0.16.0-m6.json). Environment: Windows x86-64, Blood 0.0.26, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`, three runs. Host load varied; no speed improvement is claimed from noisy measurements.

- All **57** benchmarks are preserved (M5.2's 55 + 2 derived-command benchmarks).
- **M5.2 vs pre-M5.2 on Blood 0.0.26** (pre-M5.2 `e7b345a`, M5.2 `a65abfe`, alternating three pairs): pair medians **+1.82%**, **-0.90%**, **+0.66%**; three-run per-benchmark median **+0.06%** (28 faster, 27 slower). Allocations/heap unchanged except the prior `bench_log_file_append` floating rounding (`17.0055786` -> `17.0055908`). This shows no measurable M5.2 overhead beyond noise.
- **M6 vs M5.2**: median **+2.34%** (18 faster, 39 slower), with host variance visible; allocations unchanged apart from the same logging rounding. Derived-command dispatch now validates declared choices/bounds, so its higher median is an intentional correctness cost. New M6 medians: `bench_derived_command_registration` **2,498.09 ns/iter** (39 allocs; 12,264 heap bytes), `bench_derived_command_dispatch` **2,038.93 ns/iter** (12 allocs; 1,288 heap bytes); `bench_log_redacted_json` remained 2 allocs/464 heap bytes.
- **Cross-toolchain reference vs published `v0.15.0-preview` recorded baseline** (51 common benchmarks, Blood 0.0.25 vs 0.0.26): median **-4.17%** (36 faster, 15 slower). This mixes compiler and host changes and is not claimed as an SDK speed improvement.
- **Memory:** benchmark median RSS pre-M5.2 **4,444,160** bytes; M5.2 **4,423,680**; M6 **4,448,256**. M6 max RSS **12,210,176** bytes; max peak RSS **26,152,960** bytes.
- **Executable sizes (M6):** `bdiscord.exe` **5,747,712** bytes; `showcase.exe` **4,739,072** bytes. M6 incremental build probe: CLI 4,369.6 ms; showcase 3,527.5 ms (single run, host-load dependent).
- M6 code changes are on derived-command validation, log redaction, CLI output redaction and REST path validation; existing benchmark paths were not rewritten. A later post-refactor full-suite rerun was heavily host-load affected (roughly 2x slower on unchanged benchmarks, with 100% CPU load observed); it is not used as the baseline. Targeted post-refactor runs preserved the same allocation counts (registration 39, dispatch 12, log redaction 2) but had unstable timings. No authenticated live verification was performed.

## 0.16.0 M5.2 checkpoint (57 benchmarks; 55 preserved + 2 derived-command benchmarks)

Raw targeted results: [`performance-baseline-0.16.0-m5.2-derived.json`](performance-baseline-0.16.0-m5.2-derived.json). Environment: Windows x86-64, Blood 0.0.26, `blood bench apps/bdiscord-bench -k bench_derived_command --samples 10 --min-ms 200 --json` (three runs; medians below).

- All 55 M4-M5.1 benchmarks are preserved; M5.2 adds `bench_derived_command_registration` and `bench_derived_command_dispatch` (57 total).
- `bench_derived_command_registration`: **2,231.15 ns/iter** median (39 allocs/iter; 12,264 heap bytes) for constructing a client and registering a derived command through `command_decl`.
- `bench_derived_command_dispatch`: **1,857.73 ns/iter** median (12 allocs/iter; 1,288 heap bytes) for dispatching a derived command with typed `UserRef` + optional `str` decoding.
- A full-suite run during this checkpoint was heavily affected by host load (all benchmarks roughly 2x slower, including unchanged dispatch benchmarks); targeted reruns of the new benchmarks were stable across three runs. No performance improvement is claimed for M5.2.
- M5.2 changes are on the new derive declaration module, simulator subcommand support and examples; existing benchmark paths were not rewritten. No authenticated live verification was performed.

## 0.16.0 Blood 0.0.26 migration comparison (55 benchmarks preserved)

Raw results: [`performance-baseline-0.16.0-migration-0.0.25-baseline.json`](performance-baseline-0.16.0-migration-0.0.25-baseline.json) (Blood 0.0.25, `dee7c6a`) and [`performance-baseline-0.16.0-migration-0.0.26-candidate.json`](performance-baseline-0.16.0-migration-0.0.26-candidate.json) (Blood 0.0.26, migration branch). Environment: Windows x86-64, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 55 M4-M5.1 benchmarks are preserved; no benchmark was removed or renamed.
- Alternating baseline/candidate 3-pair comparison: pair median deltas **-0.28%**, **+3.22%**, **+2.67%**; 3-run per-benchmark median **+5.51%** (17 faster, 38 slower). Host variance is visible; no performance improvement is claimed.
- Allocations and heap bytes are unchanged on all 55 benchmarks.
- Targeted reruns of the largest full-run outliers (`bench_percent_encode`, `bench_collector_filter`, `bench_permission_calc`, `bench_effective_permissions`, `bench_state_journal_put`, `bench_rest_result_show`) did not reproduce a consistent regression; individual runs varied widely with host load.
- Benchmark median RSS 4,411,392 -> 4,444,160 bytes (+0.7%); max RSS 12,218,368 -> 12,234,752 (+0.1%); max peak RSS 26,091,520 -> 26,116,096 (+0.1%).
- Executable sizes: `bdiscord.exe` 6,161,408 -> 5,745,152 (-6.76%); `showcase.exe` 5,121,536 -> 4,738,048 (-7.49%); consumer 2,036,736 -> 1,964,544 (-3.54%); bot 7,093,248 -> 6,695,936 (-5.60%).
- Build times (3-run median, incremental): CLI 1,841.0 -> 1,961.3 ms (+6.53%); showcase 4,462.1 -> 2,981.9 ms (-33.17%); host variance visible, no reproducible regression.
- Migration changes are on the dependency lock, partial `MESSAGE_UPDATE` cache merge and migration tests; existing benchmark paths were not rewritten. No authenticated live verification was performed.

## 0.16.0 M4-M5.1 checkpoint (55 benchmarks; 51 preserved + 4 new)

Raw results: [`docs/performance-baseline-0.16.0-m4-m5-candidate.json`](performance-baseline-0.16.0-m4-m5-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M3.1 benchmarks are preserved; no benchmark was removed or renamed. M4-M5.1 adds four benchmarks in `bdiscord-bench`: `bench_gateway_ingest_message`, `bench_gateway_event_parse_chunk`, `bench_collector_filter` and `bench_simulator_slash` (55 total).
- New benchmark medians: `bench_gateway_ingest_message` **2,024.59 ns/iter** (8 allocs/iter; 560 heap bytes), `bench_gateway_event_parse_chunk` **1,850.78 ns/iter** (25 allocs/iter; 6,208 heap bytes), `bench_collector_filter` **15.07 ns/iter** (0 allocs/iter), `bench_simulator_slash` **1,148.96 ns/iter** (6 allocs/iter; 904 heap bytes).
- M4-M5.1 candidate medians versus the M3.1 candidate on the 51 common benchmarks: median delta **+3.33%** (20 faster, 31 slower), with host variance visible. No performance improvement is claimed.
- Allocations are unchanged on all 51 common benchmarks. Dispatch/component allocations remain unchanged (for example `bench_dispatch_slash_1` 6 allocs/904 bytes).
- M4-M5.1 changes are on Gateway event parsing/cache, collector filtering, developer metadata/help and the offline simulator; existing benchmark paths were not rewritten. No authenticated live verification was performed in M4-M5.1.

## 0.16.0 M3.1 checkpoint (51 benchmarks preserved)

Raw results: [`docs/performance-baseline-0.16.0-m3.1-candidate.json`](performance-baseline-0.16.0-m3.1-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M3 benchmarks are preserved; no benchmark was removed or renamed. M3.1 adds no new benchmark entries, so the suite remains 51.
- M3.1 candidate medians versus the M3 candidate: median delta **-2.57%** (38 faster, 13 slower), with host variance visible. No performance improvement is claimed.
- Allocations are unchanged on 50 of 51 benchmarks; `bench_log_file_append` shows only the prior floating-point rounding difference in `allocs_per_iter` (17.0055908 -> 17.0055786) and heap bytes (1723.52 -> 1723.52). Dispatch/component allocations remain unchanged (for example `bench_dispatch_slash_1` 6 allocs/904 bytes).
- M3.1 changes are on command deployment safety/reporting, schema normalization, Bearer errors, Components V2 builders/validation and the multi-shard test harness; existing benchmark paths were not rewritten. No authenticated live verification was performed in M3.1.

## 0.16.0 M3 checkpoint (51 benchmarks preserved)

Raw results: [`docs/performance-baseline-0.16.0-m3-candidate.json`](performance-baseline-0.16.0-m3-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M2 benchmarks are preserved; no benchmark was removed or renamed. M3 adds no new benchmark entries, so the suite remains 51.
- Final M3 candidate medians versus the M2 candidate: median delta **-1.72%** (29 faster, 22 slower), with host variance visible. No performance improvement is claimed.
- Allocations are unchanged on 50 of 51 benchmarks; `bench_log_file_append` shows only a floating-point rounding difference in `allocs_per_iter` (17.0055786 -> 17.0055908) and heap bytes (1723.52 -> 1742.72), consistent with prior logging benchmark notes.
- An initial M3 run showed median **+8.25%** and two extra allocations in dispatch/component benchmarks because raw message validation used `json_field` (which clones values) on every interaction reply. `message_value_valid` was tightened to use `get_view` for top-level fields and `cv_uint_value`/`cv_bool`; the final run restored the dispatch allocations (for example `bench_dispatch_slash_1` 6 allocs/904 bytes) and moved the median to **-1.72%**.
- M3 changes are on new command CRUD/deployment, interaction metadata/resolved data, reply/modal helpers and Components V2 builders/validation; existing benchmark paths were not rewritten. No authenticated live verification was performed in M3.

## 0.16.0 M2 checkpoint (51 benchmarks preserved)

Raw results: [`docs/performance-baseline-0.16.0-m2-candidate.json`](performance-baseline-0.16.0-m2-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M1 benchmarks are preserved; no benchmark was removed or renamed. M2 adds no new benchmark entries, so the suite remains 51.
- Initial M2 candidate medians versus the M1 candidate: median delta **+8.86%** (6 faster, 45 slower), with host variance visible. Versus the M6 candidate the median delta is **-2.62%** (31 faster, 20 slower). No performance improvement is claimed.
- Alternating baseline/candidate investigation (6 pairs, alternating order) produced pair medians from **-0.80% to +10.06%**; the 6-run per-benchmark median was **+2.58%** (15 faster, 36 slower). Dispatch benchmarks were slower while cache/state benchmarks were mixed, consistent with host/code-layout variance rather than a targeted hot-path change. No optimization was attempted.
- Allocations are unchanged on all 51 benchmarks.
- M2 changes are on new REST endpoint helpers, typed models, validation and shared typed helpers; existing benchmark paths were not rewritten. No authenticated live verification was performed in M2.

## 0.16.0 M1 checkpoint (51 benchmarks preserved)

Raw results: [`docs/performance-baseline-0.16.0-m1-candidate.json`](performance-baseline-0.16.0-m1-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M6 benchmarks are preserved; no benchmark was removed or renamed. M1 adds no new benchmark entries, so the suite remains 51.
- M1 candidate medians versus the M6 candidate: median delta **-8.70%** (42 faster, 9 slower), with host variance visible. No performance improvement is claimed.
- Allocations are unchanged on all 51 benchmarks; the async/file logging benchmarks show only floating-point rounding differences. `bench_audit_parse` remains at 7 allocations and 1688 heap bytes per iteration after avoiding a duplicate scheduled-event vector clone; its median moved from 276.88 ns to 352.10 ns (+27.16%) with the added model fields and host variance. `bench_attachment_parse` remains at 0 allocations and moved from 103.19 ns to 144.94 ns (+40.46%) while parsing the added attachment fields.
- M1 changes are on bounded structured error parsing, reusable cursor pagination and additive model expansion; existing benchmark paths were not rewritten. No authenticated live verification was performed in M1.

## 0.15.0-preview M6 checkpoint (51 benchmarks preserved)

Raw results: [`docs/performance-baseline-0.15.0-m6-candidate.json`](performance-baseline-0.15.0-m6-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M5 benchmarks are preserved; no benchmark was removed or renamed. M6 adds no new benchmark entries, so the suite remains 51.
- Final M6 candidate medians versus the M5 candidate: median delta **+6.10%** (17 faster, 34 slower), with host variance and the added logging accounting work visible; allocations are unchanged on all 51 benchmarks. No performance improvement is claimed for M6.
- M6 changes are on application-permission parsing/checks, credential-key redaction, private file permission helpers, async logging accounting and the standalone bot's composition; the existing benchmark paths were not rewritten. Focused live verification was completed for v0.15.0-preview; the live REST comparison measured a **29.7% median latency reduction** (v0.14.0 n=40 median 276.5 ms vs v0.15.0 n=40 median 194.5 ms), consistent with connection reuse. The sample is small and the 500 ms p95 target is not claimed achieved. See [LIVE-VERIFICATION-0.15.0.md](LIVE-VERIFICATION-0.15.0.md).

## 0.15.0 M5 checkpoint (51 benchmarks preserved)

Raw results: [`docs/performance-baseline-0.15.0-m5-candidate.json`](performance-baseline-0.15.0-m5-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- All 51 M4 benchmarks are preserved; no benchmark was removed or renamed. M5 adds no new benchmark entries, so the suite remains 51.
- M5 candidate medians versus the M4 candidate: median delta **+2.91%** (15 faster, 36 slower), with host variance visible; allocations are unchanged on all 51 benchmarks (the async logging benchmark shows only a floating-point rounding difference). No performance improvement is claimed for M5.
- M5 changes are on shard supervision, presence pacing, scheduler gating/readiness and logging queue diagnostics; the existing benchmark paths were not rewritten. No authenticated live verification was performed in M5.

## 0.15.0 M4 checkpoint (51 benchmarks; 49 preserved + 2 logging benchmarks)

Raw results: [`docs/performance-baseline-0.15.0-m4-candidate.json`](performance-baseline-0.15.0-m4-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- The 49-benchmark M3 suite is preserved. M4 adds `bench_log_file_append` and `bench_log_async_emit_append` to `bdiscord-bench-effect` (51 total). Both run on `std.sys.MemFs` with one redacted JSON Lines record per iteration; the async benchmark enqueues and synchronously drains the record to measure the queue plus append path. MemFs isolates logging overhead and does not model real disk latency.
- M4 benchmark medians: `bench_log_file_append` **47,124 ns/iter** (p95 74,000; 17.01 allocs/iter; 1,724 heap bytes/iter); `bench_log_async_emit_append` **38,290 ns/iter** (p95 67,577; 17.01 allocs/iter; 1,743 heap bytes/iter).
- Manual real-disk logging probe (Windows x86-64 temp directory, 2,000 records, 3 runs, medians): synchronous `Log.File` append **136,476 ns/record**; asynchronous `Log.AsyncFile` emit **3,609 ns/record** (non-blocking enqueue); asynchronous flush **134,494 ns/record** end-to-end; single-record async flush latency **1,554,700 ns** (~1.55 ms); 2,001 records written, 0 dropped. The async worker performs file I/O outside the queue mutex, so emit latency does not include disk I/O.
- Preserved 49 benchmarks: median delta -0.36% (30 faster, 19 slower) with host variance visible. Allocations are unchanged on 47 preserved benchmarks; the two journal benchmarks (`bench_state_journal_put`, `bench_state_journal_put_durable`) increased allocations because the M3 follow-up revalidates snapshot sequence/journal size under the operation lock and writes the manifest on compaction. No authenticated live verification was performed in M4.

## 0.15.0 M3 checkpoint (49 benchmarks; 46 preserved + 3 storage benchmarks)

Raw results: [`docs/performance-baseline-0.15.0-m3-candidate.json`](performance-baseline-0.15.0-m3-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- The 46-benchmark M2 suite is preserved. M3 adds `bench_state_file_put`, `bench_state_journal_put` and `bench_state_journal_put_durable` to `bdiscord-bench-effect` (49 total). The new benchmarks run on `std.sys.MemFs` with a 128-entry state and update one key per iteration; MemFs isolates storage-algorithm overhead and does not model real `fsync` latency.
- M3 benchmark medians: `bench_state_file_put` **40,870 ns/iter** (p95 61,645; 83.00 allocs/iter; 5,672 heap bytes/iter); `bench_state_journal_put` **130,514 ns/iter** (p95 201,717; 46.26 allocs/iter; 3,762 heap bytes/iter); `bench_state_journal_put_durable` **118,913 ns/iter** (p95 206,023; 47.27 allocs/iter; 3,892 heap bytes/iter). On MemFs the journal path is slower than whole-file rewrite for this small state because each append takes an advisory lock and opens/closes the journal; no improvement is claimed for the MemFs benchmark.
- Manual real-disk comparison (Windows x86-64 temp directory, 128-entry state, 200 updates, 3 runs, medians): `StateBackend.File` whole-file rewrite **787,747 ns/op**; `StateBackend.Journal` with `journal_sync = false` **305,573 ns/op**; `StateBackend.Journal` with `journal_sync = true` **3,966,997 ns/op**. The atomic journal avoids rewriting the whole snapshot; the durable journal pays the `SyncMode.Stable` flush cost per append. This is a single-host probe, not a cross-machine claim.
- Preserved 46 benchmarks: allocations are unchanged; median delta +1.33% (22 faster, 24 slower) with host variance visible. No authenticated live verification was performed in M3.

## 0.15.0 M2 checkpoint (46 benchmarks; 44 preserved + 2 reservation benchmarks)

Raw results: [`docs/performance-baseline-0.15.0-m2-candidate.json`](performance-baseline-0.15.0-m2-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- The 44-benchmark M1 suite is preserved as 35 original (`bdiscord-bench`), 6 effectful (`bdiscord-bench-effect`) and 3 scheduler (`bdiscord-bench-scheduler`) benchmarks. M2 adds `bench_rate_reserve_grant` and `bench_rate_reserve_wait` to `bdiscord-bench` (46 total).
- New reservation benchmarks: `bench_rate_reserve_grant` median **296.25 ns/iter** (p95 333.59, 6 allocs, 408 heap bytes/iter); `bench_rate_reserve_wait` median **291.76 ns/iter** (p95 349.12, 6 allocs, 408 heap bytes/iter). Existing `bench_rate_observe` measured 101.59 ns (2 allocs) and `bench_rate_wait` 114.34 ns (2 allocs).
- Allocations are unchanged on all 44 preserved benchmarks. Wall-clock comparison against the M1 candidate gave a median delta of +5.2% (6 faster, 38 slower), but repeated runs on this host showed >20% swings in both directions on unrelated benchmarks (for example `bench_audit_parse`, `bench_background_tick_idle` and `bench_background_tick_due`), so no CPU performance improvement is claimed. Peak RSS stayed around 4.4 MiB.
- M2 changes the rate-limit admission path (`RateBook.reserve`/`complete`/`cancel`, `RateLimits` service ops, `Rest.perform_shared`, `worker_http`, `HandlerRuntime.request_once` and `ack_http`) and adds opt-in `RuntimeConfig.ack_workers` (default 1). No authenticated live verification was performed in M2; the published v0.14.0-preview measured bot-side p95 remains **941 ms** (18 interactions, 0 failed/expired) as the historical reference.

## 0.15.0 M1 checkpoint (44 benchmarks; baseline before optimization and candidate)

Raw results: [`docs/performance-baseline-0.15.0-m1-baseline.json`](performance-baseline-0.15.0-m1-baseline.json) and [`docs/performance-baseline-0.15.0-m1-candidate.json`](performance-baseline-0.15.0-m1-candidate.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 10 --min-ms 200 --json`.

- The 44-benchmark suite is preserved as 35 original (`bdiscord-bench`), 6 effectful (`bdiscord-bench-effect`) and 3 scheduler (`bdiscord-bench-scheduler`) benchmarks. The effectful and scheduler benchmark sources were restored as separate workspace packages so the published 44-benchmark count is reproducible from source.
- Baseline was recorded before M1 optimization. Candidate was recorded after M1 instrumentation and deadline-aware acknowledgement changes.
- Candidate vs baseline: median delta **-4.2%** (host-load variance is visible; no CPU performance improvement is claimed), allocations unchanged for all 44 benchmarks.
- M1 adds acknowledgement-path instrumentation only: queue wait from enqueue to acknowledgement-worker start, total HTTP request duration around the single callback attempt, and connection dials/reuses when the HTTP transport exposes them. The current `http.Client` service does not expose connect/TLS/header phase timings, so those phases are not reported. `ClientFetch` reports no pool counters; `HttpPoolMetrics.Reactor` reads `http.ClientReactorCtrl.dials()`/`reuses()`.
- Pooled HTTP feasibility was verified with Blood 0.0.25 against a local HTTP/1.1 keep-alive server: two sequential `http.Client.get` calls returned `200/200` with `dials=1` and `reuses=1`. This is a feasibility check, not a live Discord latency result.
- The 500 ms p95 target remains a measurement objective, not a guaranteed result. No authenticated live verification was performed in M1; the published v0.14.0-preview measured bot-side p95 remains **941 ms** (18 interactions, 0 failed/expired) as the historical reference.

## 0.14.0-preview (35 existing + 6 effectful + 3 scheduler benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m7.json`](performance-baseline-0.14.0-m7.json), [`docs/performance-baseline-0.14.0-m7-effect.json`](performance-baseline-0.14.0-m7-effect.json), [`docs/performance-baseline-0.14.0-m7-scheduler.json`](performance-baseline-0.14.0-m7-scheduler.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench --samples 10 --min-ms 200 --json`.

- All 44 benchmarks are preserved: 35 original, 6 effectful and 3 scheduler.
- M7 adds an opt-in event-routing branch and an immediate-ack guard; no performance improvement is claimed. The M6 alternating baseline/candidate investigation (median -0.60%, allocations unchanged) remains the reference comparison.
- M7 separate effectful benchmark medians: `bench_effect_ack_strategy` 2.89 ns, `bench_effect_prepare_allow` 55.25 ns, `bench_effect_prepare_deny` 139.74 ns, `bench_rest_result_show` 111.93 ns, `bench_state_backend_memory_get` 36.40 ns, `bench_state_backend_memory_put` 295.28 ns.
- M7 separate scheduler benchmark medians: `bench_background_tick_idle` 288.50 ns, `bench_background_tick_due` 499.72 ns, `bench_background_add_cancel` 22.42 ns.

## Unreleased 0.14.0 M6 checkpoint (35 existing + 6 effectful + 3 scheduler benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m6.json`](performance-baseline-0.14.0-m6.json), [`docs/performance-baseline-0.14.0-m6-effect.json`](performance-baseline-0.14.0-m6-effect.json), [`docs/performance-baseline-0.14.0-m6-scheduler.json`](performance-baseline-0.14.0-m6-scheduler.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench --samples 10 --min-ms 200 --json`.

### Alternating baseline/candidate investigation (35 existing benchmarks)

To investigate the M5 checkpoint's +5.3% reading, baseline (`5042f3a`, v0.13.2-preview) and candidate (`693c517`, M6) worktrees were benchmarked in alternating pairs (baseline, candidate, baseline, candidate, baseline, candidate) on the same host.

- Per-benchmark medians across the 3 alternating runs: median delta **-0.60%** (18 faster, 17 slower); allocations unchanged for all 35.
- Largest slower deltas: `bench_log_redacted_json` +10.37%, `bench_component_match` +8.04%, `bench_collector_accept` +5.38%, `bench_gateway_backoff` +5.15%, `bench_attachment_parse` +5.06%.
- The earlier +5.3% M5 reading was not reproduced under comparable alternating host load; it is treated as host-load variance. No improvement is claimed.

### Separate 6 effectful benchmarks (median of 3 runs)

| Benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_effect_ack_strategy` | 2.61 | 0 |
| `bench_effect_prepare_allow` | 58.80 | 0 |
| `bench_effect_prepare_deny` | 141.64 | 3 |
| `bench_rest_result_show` | 106.68 | 5 |
| `bench_state_backend_memory_get` | 37.87 | 0 |
| `bench_state_backend_memory_put` | 278.55 | 10 |

### Separate 3 M6 scheduler benchmarks (median of 3 runs)

| Benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_background_tick_idle` (32 jobs, no due) | 274.07 | 0 |
| `bench_background_tick_due` (32 jobs, all due) | 491.05 | 4 |
| `bench_background_add_cancel` | 21.11 | 0 |

## Unreleased 0.14.0 M5 checkpoint (35 existing benchmarks + 6 effectful benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m5.json`](performance-baseline-0.14.0-m5.json) and [`docs/performance-baseline-0.14.0-m5-effect.json`](performance-baseline-0.14.0-m5-effect.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench --samples 10 --min-ms 200 --json`.

### Existing 35 benchmarks

- Final 3-run set vs 0.13.2 baseline: median delta **+5.3%** (6 faster, 28 slower); allocations unchanged for all 35.
- Largest slower deltas: `bench_state_get` +17.43%, `bench_json_string` +15.40%, `bench_attachment_parse` +13.50%, `bench_task_tick` +12.53%, `bench_typed_dispatch` +12.46%.
- Host load produced high run-to-run variance during this checkpoint: an M4 worktree measured on the same host during the same session gave a median **-6.6%** vs M5 (28 faster, 7 slower), and earlier M5 runs under heavier load were slower still. No improvement is claimed; the existing benchmark suite is preserved and allocations are unchanged.

### New effectful paths (separate package, median of 3 runs)

| Benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_effect_ack_strategy` | 2.72 | 0 |
| `bench_effect_prepare_allow` | 57.50 | 0 |
| `bench_effect_prepare_deny` | 156.28 | 3 |
| `bench_rest_result_show` | 114.89 | 5 |
| `bench_state_backend_memory_get` | 38.78 | 0 |
| `bench_state_backend_memory_put` | 339.22 | 10 |

These measure policy preparation, acknowledgement-strategy selection, redacted `RestResult` formatting and the reference memory `StateBackend`; they are not part of the existing 35-benchmark suite.

## Unreleased 0.14.0 M4 checkpoint (35 benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m4.json`](performance-baseline-0.14.0-m4.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json`, three full-suite runs; values below are per-benchmark medians compared with the 0.13.2-preview baseline.

- 35 benchmarks, exit 0; median delta **-1.84%** (23 faster, 12 slower); allocations unchanged for all 35.
- Largest slower deltas: `bench_cache_get_hit` +4.17%, `bench_permission_calc` +3.62%, `bench_dispatch_button` +3.12%, `bench_cache_put` +2.53%, `bench_cache_get_miss` +2.00%.
- The M4 changes add a new `StateBackend` service and layers; no benchmarked hot path changed its allocation count. Run-to-run variance is visible on this host; no improvement is claimed.

## Unreleased 0.14.0 M3 checkpoint (35 benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m3.json`](performance-baseline-0.14.0-m3.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json`, three full-suite runs; values below are per-benchmark medians compared with the 0.13.2-preview baseline.

- 35 benchmarks, exit 0; median delta **-0.765%** (22 faster, 13 slower); allocations unchanged for all 35.
- Largest slower deltas: `bench_log_redacted_json` +9.28%, `bench_json_string` +8.06%, `bench_typed_dispatch` +3.67%, `bench_rate_observe` +3.38%, `bench_percent_encode` +2.81%.
- `bench_log_redacted_json` remains within the documented 10% wall-clock tolerance; run-to-run variance is visible on this host. The M3 changes add effectful logging layers and helpers; no benchmarked hot path changed its allocation count. No improvement is claimed.

## Unreleased 0.14.0 M2 checkpoint (35 benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m2.json`](performance-baseline-0.14.0-m2.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json`, three full-suite runs; values below are per-benchmark medians compared with the 0.13.2-preview baseline.

- 35 benchmarks, exit 0; median delta **-0.21%** (18 faster, 17 slower); allocations unchanged for all 35.
- Largest slower deltas: `bench_collector_accept` +5.39%, `bench_reply_action` +4.86%, `bench_cache_put` +4.11%, `bench_deferred_plan` +3.87%, `bench_multipart_build` +3.11%.
- The M2 changes add shared rate-limit service layers and shared REST/preflight entry points; no benchmarked hot path changed its allocation count. Run-to-run variance is visible on this host; no improvement is claimed.

## Unreleased 0.14.0 M1 checkpoint (35 benchmarks)

Raw results: [`docs/performance-baseline-0.14.0-m1.json`](performance-baseline-0.14.0-m1.json). Environment: Windows x86-64, Blood 0.0.25, `blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json`, three full-suite runs; values below are per-benchmark medians compared with the 0.13.2-preview baseline.

- 35 benchmarks, exit 0; median delta **-2.425%** (32 faster, 3 slower); allocations unchanged for all 35.
- Largest slower deltas: `bench_task_tick` +3.08%, `bench_dispatch_slash_100` +1.48%, `bench_reply_action` +1.01%.
- `bench_middleware_dispatch` measured 1123.29 ns vs 3142.65 ns (-64.26%) consistently across runs. This is recorded as an observed layout/compiler or baseline effect, not claimed as an optimization.
- No benchmarked hot path changed its allocation count; the M1 changes are additive sync planning, scope counters and typed context-menu dispatch.

## 0.13.2-preview Blood 0.0.25 baseline (35 benchmarks)

Raw results: [`docs/performance-baseline-0.13.2-0.0.25.json`](performance-baseline-0.13.2-0.0.25.json). Environment: Windows x86-64, AMD Ryzen 7 7800X3D, Blood 0.0.25 (`#02fef4fd`, store vintage `#e480e909`), `blood bench --samples 10 --min-ms 200 --json`.

The 0.13.2-preview release is a toolchain compatibility migration; the benchmarked SDK code is unchanged from v0.13.1-preview. Values below are medians of three full-suite runs for each toolchain on the same host and source tree. Deltas compare Blood 0.0.25 against Blood 0.0.24. Run-to-run variance is visible; the median delta is +0.02% (17 benchmarks faster, 18 slower), so this migration is treated as performance-neutral rather than an improvement.

| Benchmark | 0.0.24 median ns/iter | 0.0.25 median ns/iter | Delta | Allocs/iter |
| --- | ---: | ---: | ---: | ---: |
| `bench_attachment_parse` | 103.27 | 103.67 | +0.39% | 0 -> 0 |
| `bench_audit_parse` | 268.09 | 273.80 | +2.13% | 7 -> 7 |
| `bench_cache_get_hit` | 125.59 | 127.95 | +1.87% | 0 -> 0 |
| `bench_cache_get_miss` | 59.68 | 59.19 | -0.81% | 0 -> 0 |
| `bench_cache_put` | 2391.15 | 2299.80 | -3.82% | 2 -> 2 |
| `bench_client_describe` | 152.62 | 153.54 | +0.61% | 3 -> 3 |
| `bench_collector_accept` | 62.44 | 61.73 | -1.13% | 2 -> 2 |
| `bench_component_match` | 663.76 | 654.59 | -1.38% | 11 -> 11 |
| `bench_config_check` | 6.23 | 6.25 | +0.27% | 0 -> 0 |
| `bench_deferred_plan` | 87.65 | 87.10 | -0.62% | 5 -> 5 |
| `bench_dispatch_button` | 338.22 | 337.26 | -0.28% | 6 -> 6 |
| `bench_dispatch_empty_handler` | 188.81 | 187.07 | -0.92% | 0 -> 0 |
| `bench_dispatch_modal` | 334.30 | 336.84 | +0.76% | 6 -> 6 |
| `bench_dispatch_slash_1` | 329.98 | 331.90 | +0.58% | 6 -> 6 |
| `bench_dispatch_slash_10` | 387.77 | 382.17 | -1.44% | 6 -> 6 |
| `bench_dispatch_slash_100` | 836.72 | 815.15 | -2.58% | 6 -> 6 |
| `bench_effective_permissions` | 41.88 | 42.39 | +1.21% | 0 -> 0 |
| `bench_gateway_backoff` | 0.44 | 0.45 | +2.53% | 0 -> 0 |
| `bench_gateway_due` | 0.42 | 0.44 | +3.99% | 0 -> 0 |
| `bench_json_decode` | 146.02 | 143.65 | -1.62% | 3 -> 3 |
| `bench_json_string` | 10.83 | 10.55 | -2.60% | 0 -> 0 |
| `bench_log_off` | 5.37 | 5.47 | +1.80% | 0 -> 0 |
| `bench_log_redacted_json` | 255.09 | 254.82 | -0.10% | 2 -> 2 |
| `bench_middleware_dispatch` | 3141.91 | 3142.65 | +0.02% | 6 -> 6 |
| `bench_multipart_build` | 309.27 | 312.56 | +1.06% | 14 -> 14 |
| `bench_percent_encode` | 50.05 | 50.04 | -0.03% | 2 -> 2 |
| `bench_permission_calc` | 61.08 | 62.31 | +2.00% | 0 -> 0 |
| `bench_rate_observe` | 97.36 | 97.74 | +0.39% | 2 -> 2 |
| `bench_rate_wait` | 113.47 | 111.05 | -2.14% | 2 -> 2 |
| `bench_reply_action` | 38.46 | 38.41 | -0.13% | 2 -> 2 |
| `bench_scheduled_event_parse` | 185.76 | 185.63 | -0.07% | 0 -> 0 |
| `bench_state_get` | 40.95 | 41.80 | +2.07% | 2 -> 2 |
| `bench_state_increment` | 70.75 | 70.36 | -0.55% | 2 -> 2 |
| `bench_task_tick` | 101.00 | 103.62 | +2.59% | 3 -> 3 |
| `bench_typed_dispatch` | 1059.67 | 1069.03 | +0.88% | 14 -> 14 |

Allocations are unchanged for all 35 benchmarks. Benchmark process memory: median RSS 4.15 MiB both; max RSS 4.71 MiB both; max peak RSS 6.54 -> 6.55 MiB. Benchmark command wall time median 24.404 s -> 24.377 s (-0.11%).

Compilation and artifact comparison (same source tree, 3 runs, `.blood` removed before each run):

| Operation | 0.0.24 | 0.0.25 | Delta |
| --- | ---: | ---: | ---: |
| `blood check` | 352 ms / 38.0 MiB peak | 359 ms / 38.6 MiB peak | +1.99% / +1.49% |
| `blood lint` | 2612 ms / 695.1 MiB peak | 2430 ms / 684.8 MiB peak | -6.97% / -1.49% |
| `blood test --engine native` | 3867 ms / 481.8 MiB peak | 3824 ms / 480.9 MiB peak | -1.11% / -0.18% |
| `blood build --dev apps/bdiscord-cli` | 624 ms / 134.2 MiB peak | 636 ms / 134.9 MiB peak | +1.92% / +0.53% |
| `blood build --dev apps/hello` | 606 ms / 139.0 MiB peak | 607 ms / 139.0 MiB peak | +0.17% / -0.02% |

Executable sizes are identical: `bdiscord.exe` 5,295,616 bytes; `showcase.exe` 4,608,512 bytes; `bdiscord.pdb` 2,850,816 bytes; `showcase.pdb` 2,691,072 bytes. `bdiscord --version` and `showcase --demo` both measured 30 ms / 2.6 MiB peak under both toolchains.

## 0.13.0-preview baseline (M0–M6, 35 benchmarks)

The 0.13.1 security hotfix did not change the benchmarked hot paths; the 0.13.0-preview measurement remains preserved below.

Raw results: [`docs/performance-baseline-0.13.0-m6.json`](performance-baseline-0.13.0-m6.json). Environment: Windows x86-64, AMD Ryzen 7 7800X3D, Blood 0.0.24, `blood bench --samples 10 --min-ms 200 --json`.

| Benchmark | Median ns/iter | Allocs/iter | Notes |
| --- | ---: | ---: | --- |
| `bench_task_tick` | 97.87 | 3 | Non-blocking scheduler tick with bounded queue |
| `bench_log_off` | 5.15 | 0 | Disabled logging fast path |
| `bench_log_redacted_json` | 225.35 | 2 | Redaction + JSON formatting |
| `bench_client_describe` | 155.22 | 3 | Identifier-free static summary |
| `bench_middleware_dispatch` | 1125.09 | 6 | Typed command through module middleware |
| `bench_component_match` | 652.96 | 11 | Parameterized component route dispatch |
| `bench_deferred_plan` | 86.70 | 5 | Bounded deferred plan construction |
| `bench_state_get` | 41.07 | 2 | Bounded atomic state read |
| `bench_state_increment` | 73.47 | 2 | Atomic increment |
| `bench_typed_dispatch` | 1039.12 | 14 | Typed command + state + reply |
| `bench_dispatch_slash_1` | 351.98 | 6 | +9.3% vs 0.12.1 baseline (322.12) |
| `bench_dispatch_slash_10` | 371.57 | 6 | +6.4% vs baseline (349.23) |
| `bench_dispatch_slash_100` | 843.62 | 6 | +8.5% vs baseline (777.64) |
| `bench_gateway_backoff` | 0.43 | 0 | Allocation-free |
| `bench_gateway_due` | 0.44 | 0 | Allocation-free |

All existing hot paths remain within the documented 10% wall-clock tolerance; allocation counts are unchanged. Peak RSS for the benchmark process stayed around 4.0–4.2 MiB. The 0.13.0 additions are bounded: `StateStore` is a fixed atomic table, `TaskScheduler` is capped at 32 tasks, and deferred/action plans are capped at 8 REST actions. The 0.12.1 baseline remains in [`docs/performance-baseline.json`](performance-baseline.json).

### Live interaction latency (v0.13.0-preview, Windows x86-64)

The authorized 60-minute soak measured **callback request-start latency** (interaction snowflake creation → `http.Client.open` start) across 10 callbacks: min 666 ms, median 690 ms, **p95 718 ms**, max 718 ms. **This missed the original 500 ms p95 target by 218 ms.** It is not Discord-confirmed acknowledgement latency. The separate `http.Client.open` duration was 399–532 ms (request start to response headers), so total to response headers was approximately 1065–1205 ms. Existing logs do not timestamp interaction receipt, so the pre-open split cannot be isolated without new instrumentation. No rate-limit suppression, queue saturation, expiry or duplicate interactions occurred. No optimization rewrite was attempted for this release; the shortfall is documented in [TESTING.md](TESTING.md) and [release notes](release-notes-0.13.0-preview.md).

## Environment

| Item | Value |
| --- | --- |
| Date | 2026-12-27 |
| OS | Windows NT 10.0.26300.0 (Windows x86-64) |
| CPU | AMD Ryzen 7 7800X3D 8-Core Processor |
| Compiler | Blood 0.0.24 (`#2f887fb2`, store vintage `#e480e909`) |
| Build | `blood bench` default release (`-O3`) |
| Raw results | [`docs/performance-baseline-0.13.0-m6.json`](performance-baseline-0.13.0-m6.json) |
| Previous published baseline | [`docs/performance-baseline-0.11.0.json`](performance-baseline-0.11.0.json) (Blood 0.0.22) |

## Reproduce

```sh
blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json
blood bench apps/bdiscord-bench --samples 5 --min-ms 100
```

The benchmark functions live in [`apps/bdiscord-bench/bench.blood`](../apps/bdiscord-bench/bench.blood). They are public `bench_*` functions taking `mut b: std.perf.Bencher` and returning `u64`, with no `needs`, `fails`, `requires` or type parameters.

The benchmarks are kept in the separate `apps/bdiscord-bench` package rather than inside the `bdiscord` library package. `std.perf.Bencher.step` requires the root machine capability, which an independent consumer cannot grant to a dependency; keeping the benchmark functions in the library would make `blood check` fail in consumer projects. The benchmark package depends on `bdiscord` and is not part of the published library package.

## Baseline results

`median` and `p95` are nanoseconds per iteration. `allocs` and `heap bytes` are per iteration from `std.perf` counters. `peak RSS` is the benchmark process peak resident set size reported by `blood bench`.

| Benchmark | Median ns/iter | p95 ns/iter | Allocs/iter | Heap bytes/iter | Samples | Iters/sample | Total iters | Peak RSS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `bench_attachment_parse` | 102.77 | 111.70 | 0 | 0 | 10 | 262,144 | 2,621,440 | 4,022,272 |
| `bench_audit_parse` | 260.68 | 292.96 | 7 | 1688 | 10 | 131,072 | 1,310,720 | 4,083,712 |
| `bench_cache_get_hit` | 122.80 | 127.52 | 0 | 0 | 10 | 262,144 | 2,621,440 | 4,050,944 |
| `bench_cache_get_miss` | 57.41 | 80.47 | 0 | 0 | 10 | 524,288 | 5,242,880 | 4,055,040 |
| `bench_cache_put` | 2411.35 | 2819.81 | 2 | 14408 | 10 | 16,384 | 163,840 | 4,120,576 |
| `bench_collector_accept` | 63.91 | 66.24 | 2 | 208 | 10 | 524,288 | 5,242,880 | 4,026,368 |
| `bench_dispatch_button` | 318.00 | 393.48 | 6 | 904 | 10 | 65,536 | 655,360 | 4,104,192 |
| `bench_dispatch_empty_handler` | 161.79 | 205.06 | 0 | 0 | 10 | 131,072 | 1,310,720 | 4,050,944 |
| `bench_dispatch_modal` | 306.85 | 393.97 | 6 | 904 | 10 | 131,072 | 1,310,720 | 4,112,384 |
| `bench_dispatch_slash_1` | 322.12 | 365.59 | 6 | 904 | 10 | 65,536 | 655,360 | 4,108,288 |
| `bench_dispatch_slash_10` | 349.23 | 355.93 | 6 | 904 | 10 | 65,536 | 655,360 | 4,116,480 |
| `bench_dispatch_slash_100` | 777.64 | 895.74 | 6 | 904 | 10 | 32,768 | 327,680 | 4,157,440 |
| `bench_effective_permissions` | 48.12 | 55.48 | 0 | 0 | 10 | 524,288 | 5,242,880 | 4,014,080 |
| `bench_gateway_backoff` | 0.46 | 0.58 | 0 | 0 | 10 | 16,777,216 | 167,772,160 | 3,977,216 |
| `bench_gateway_due` | 0.44 | 0.48 | 0 | 0 | 10 | 16,777,216 | 167,772,160 | 3,985,408 |
| `bench_json_decode` | 142.28 | 170.26 | 3 | 632 | 10 | 262,144 | 2,621,440 | 4,038,656 |
| `bench_json_string` | 10.55 | 11.32 | 0 | 0 | 10 | 2,097,152 | 20,971,520 | 3,989,504 |
| `bench_multipart_build` | 311.01 | 342.67 | 14 | 2368 | 10 | 65,536 | 655,360 | 4,026,368 |
| `bench_percent_encode` | 52.87 | 63.40 | 2 | 96 | 10 | 524,288 | 5,242,880 | 4,014,080 |
| `bench_permission_calc` | 66.24 | 69.13 | 0 | 0 | 10 | 524,288 | 5,242,880 | 4,001,792 |
| `bench_rate_observe` | 96.10 | 97.50 | 2 | 136 | 10 | 262,144 | 2,621,440 | 4,018,176 |
| `bench_rate_wait` | 111.98 | 115.23 | 2 | 136 | 10 | 262,144 | 2,621,440 | 4,042,752 |
| `bench_scheduled_event_parse` | 167.58 | 172.56 | 0 | 0 | 10 | 131,072 | 1,310,720 | 4,026,368 |

### Comparison with the 0.11.0 baseline (Blood 0.0.22)

Same machine, same benchmark source. Run-to-run wall-clock variance on this machine is roughly ±5–10%, so small deltas are noise; allocation counts are deterministic.

| Benchmark | 0.11.0 median | 0.12.0 median | Delta | Allocs 0.11 → 0.12 |
| --- | ---: | ---: | ---: | ---: |
| `bench_audit_parse` | 1491.04 | 260.68 | **-82.5%** | 48 → 7 |
| `bench_multipart_build` | 346.67 | 311.01 | -10.3% | 14 → 14 |
| `bench_dispatch_button` | 277.96 | 318.00 | +14.4% | 6 → 6 |
| `bench_dispatch_empty_handler` | 143.61 | 161.79 | +12.7% | 0 → 0 |
| `bench_dispatch_modal` | 280.64 | 306.85 | +9.3% | 6 → 6 |
| `bench_dispatch_slash_1` | 280.79 | 322.12 | +14.7% | 6 → 6 |
| `bench_dispatch_slash_10` | 334.08 | 349.23 | +4.5% | 6 → 6 |
| `bench_dispatch_slash_100` | 704.19 | 777.64 | +10.4% | 6 → 6 |
| `bench_cache_put` | 2189.19 | 2411.35 | +10.1% | 2 → 2 |
| `bench_percent_encode` | 47.79 | 52.87 | +10.6% | 2 → 2 |
| `bench_gateway_backoff` | 0.41 | 0.46 | +11.0% | 0 → 0 |
| Other 12 benchmarks | — | — | within ±6% | unchanged |

The audit-parse improvement comes from reading JSON fields through borrowed views (`get_view`) instead of cloning values (`json_field`). The dispatch delta is the cost of the larger 0.12 `Event` model: the six large new snapshot fields (AutoModeration rule/execution, stage instance, soundboard sound, entitlement, subscription) are stored as raw JSON strings and parsed lazily by the typed accessors, which removed most of the initial regression (the first 0.12 run measured empty-handler dispatch at ~172 ns and slash_1 at ~318 ns before this change). Allocations are unchanged on every path except audit parsing. All deltas are within the documented 15% wall-clock tolerance.

### Migration-only vs final candidate attribution (Blood 0.0.24)

To separate compiler effects from SDK changes, the migration-only commit `0d3dc01` (0.11.0 code on Blood 0.0.24) and final candidate `15951ff` were benchmarked with the same Blood 0.0.24 binary, fixtures, build settings and three full runs each (`--samples 10 --min-ms 200 --json`). Medians of the three run medians:

| Benchmark | 0.11.0 / Blood 0.0.22 | `0d3dc01` / Blood 0.0.24 | `15951ff` / Blood 0.0.24 | Compiler effect (0.11.0 → `0d3dc01`) | SDK effect (`0d3dc01` → `15951ff`) |
| --- | ---: | ---: | ---: | ---: | ---: |
| `bench_audit_parse` | 1491.04 ns | 1447.38 ns | 260.14 ns | -2.9% | **-82.0%** (48 → 7 allocs) |
| `bench_dispatch_empty_handler` | 143.61 ns | 135.49 ns | 158.16 ns | -5.7% | +16.7% (0 allocs) |
| `bench_dispatch_slash_1` | 280.79 ns | 282.62 ns | 304.97 ns | +0.7% | +7.9% (6 allocs) |
| `bench_dispatch_slash_10` | 334.08 ns | 332.02 ns | 350.49 ns | -0.6% | +5.6% (6 allocs) |
| `bench_dispatch_slash_100` | 704.19 ns | 726.35 ns | 795.96 ns | +3.1% | +9.6% (6 allocs) |
| `bench_multipart_build` | 346.67 ns | 299.50 ns | 303.67 ns | -13.6% | +1.4% (14 allocs) |
| `bench_cache_put` | 2189.19 ns | 2299.22 ns | 2311.86 ns | +5.0% | +0.6% (2 allocs) |
| `bench_percent_encode` | 47.79 ns | 48.30 ns | 49.40 ns | +1.1% | +2.3% (2 allocs) |

**Conclusion:** Blood 0.0.24 itself is neutral to slightly faster on the 0.11.0 code (dispatch within ±6%, audit parse -2.9%, multipart -13.6%). The remaining dispatch cost is SDK-related `Event` growth from the new 0.12 fields, not the compiler. The 100-command benchmark was investigated specifically: in three full-suite runs it moved from 726.35 ns (`0d3dc01`) to 795.96 ns (`15951ff`), **+9.6%**, and four additional dispatch-only runs measured 735.7–807.0 ns (`0d3dc01`) vs 758.8–784.8 ns (`15951ff`), a median delta of roughly +2–5%. It stays within the documented 15% tolerance; the earlier apparent >15% observation was run-to-run variance, not a reproducible regression. No broad optimization rewrite was started. The empty-handler delta (+16.7% vs migration-only, still 0 allocations) is the constant cost of copying the larger `Event` into handler calls; the lazy raw-JSON snapshots already removed most of the initial growth.

### v0.12.1 Gateway hotfix benchmarks

The Gateway reliability hotfix changes only error classification and loop control; it does not alter the benchmarked Gateway helpers. Re-run on the hotfix branch with Blood 0.0.24 (`blood bench apps/bdiscord-bench -k gateway --samples 10 --min-ms 200 --json`):

| Benchmark | Median ns/iter | p95 ns/iter | Allocs/iter |
| --- | ---: | ---: | ---: |
| `bench_gateway_backoff` | 0.42 | 0.46 | 0 |
| `bench_gateway_due` | 0.41 | 0.43 | 0 |

### Startup (process wall clock)

Ten runs each on the same machine, measured with PowerShell `Measure-Command` around the built executable (includes process creation):

| Command | Median | Range |
| --- | ---: | --- |
| `showcase.exe --demo` | 5.96 ms | 5.42–17.97 ms |
| `bdiscord.exe --version` | 6.93 ms | 5.94–12.21 ms |

The slowest run of each batch was an outlier; the range includes it.

## What the numbers mean

- **Dispatch:** a valid deferred reply (`Reply { kind: 5 }`) dispatches in ~162 ns with zero heap allocations. A reply that builds message JSON (`reply("ok")`) costs ~318 ns and 6 allocations / 904 bytes. Linear route scanning is visible at 100 routes (~778 ns vs ~322 ns at 1 route). The 0.12 `Event` keeps the six large new snapshots as raw JSON strings parsed lazily by accessors, so dispatch stays within the recorded tolerance of the 0.11 baseline.
- **Cache:** a hit is ~123 ns and allocation-free; a miss is ~57 ns and allocation-free. `Cache.put` is dominated by key/value cloning and bounded eviction (~2.4 µs, 2 allocations).
- **REST helpers:** `RateBook.wait_ms` and `RateBook.observe` are ~96–112 ns with 2 allocations (route-key string construction). JSON decode of a small object is ~142 ns with 3 allocations; `json_string` is ~10.5 ns and allocation-free.
- **Gateway helpers:** `next_backoff` and `GatewaySession.due` are sub-nanosecond and allocation-free. Live reconnect/RESUME is verified separately by `--resume-check`; the production loop is also exercised deterministically on an injected `GatewayTransport` in `transport_tests.blood`.
- **Management and models:** `Channel.permissions_for` is ~66 ns and `Channel.effective_permissions` is ~48 ns, both allocation-free. `AuditLog.parse` is ~0.26 µs with 7 allocations for the fixture (down from ~1.5 µs / 48 allocations in 0.11.0); `ScheduledEvent.parse` is ~168 ns and `Attachment.parse` is ~103 ns, both allocation-free.
- **Collectors and uploads:** `Collector.accept` is ~64 ns with 2 allocations for a fresh message collector; `build_multipart` is ~311 ns with 14 allocations for a two-file payload.
- **Optimization guard:** the benchmark functions use `black_box` on inputs/results where the compiler could otherwise constant-fold or eliminate the measured helper (`next_backoff`, `GatewaySession.due`, the empty-handler dispatch, the cache miss, permission calculations, collector acceptance, multipart length and parse results). The IR was inspected for the 0.10 guards; the new benchmarks follow the same pattern.
- **Memory:** benchmark process peak RSS is ~4 MiB. The SDK keeps bounded caches/queues (128 REST cache entries, 256 display-name entries, 64 pagers, 4096 dispatch entries, bounded worker queues).

## Performance budget tests

`apps/bdiscord/bench_budget_tests.blood` adds `@budget` tests for hot paths:

- dispatch with a valid deferred reply: `max_heap_allocs: 8`, `max_buffer_copies: 0`
- cache hit: `max_heap_allocs: 0`, `max_buffer_copies: 0`
- rate book wait: `max_heap_allocs: 4`, `max_buffer_copies: 0`
- `next_backoff`, `GatewaySession.due`, `json_string`: `max_heap_allocs: 0`, `max_buffer_copies: 0`

These are regression guards, not absolute performance claims. If a compiler or platform change legitimately moves a budget, update the budget with the measured value and record why.

## Policy

- Pull requests run benchmarks in report-only mode; they do not fail on wall-clock variance.
- Release verification compares against this baseline on the same machine/compiler and investigates regressions beyond the agreed tolerance (for example >10% instructions/allocations or >15% wall-clock).
- Do not fabricate or copy numbers from another machine. Re-run the commands above and replace this table with the new environment and results.
- Known limitations (Linux/GitHub Actions not run for 0.12.0, TLS unaudited, live verification separate) are tracked in [`docs/TESTING.md`](TESTING.md) and [`docs/ROADMAP.md`](ROADMAP.md).
