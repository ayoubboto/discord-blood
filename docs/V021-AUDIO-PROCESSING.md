# v0.21.0 Batch 2 — Audio Processing

The optional processing pipeline is Blood-native, 48 kHz stereo PCM16, disabled by default and
resource-bounded. When disabled the original unity-volume zero-copy path and per-frame volume path
are unchanged (no extra codec contexts are opened).

## Public API

- `AudioProcessingConfig`: `enabled`, `gain_db` (-60..+24), `fade_in_ms`, `fade_out_ms`,
  `crossfade_ms`, `overlap_crossfade` (default false), `bass_db`, `treble_db`, `bass_cutoff_hz`,
  `treble_cutoff_hz`, `equalizer: Vec<AudioEqualizerBand>`, `clipping_prevention` (default true).
  Validation rejects out-of-range values with `PlaybackError.InvalidAudio`.
- `AudioEqualizerBand` + `EqBandKind` (`LowShelf`, `HighShelf`) with constructors
  `AudioEqualizerBand.low_shelf(...)` / `.high_shelf(...)`; up to 16 bands.
- `AudioProcessor`, `AudioProcessingStats`, `audio_db_to_linear`, `audio_shelf_alpha`,
  `audio_processing_apply_pcm`, `audio_processing_apply_track` for offline and deterministic tests.
- `AudioProcessingConfig.json`, `AudioProcessingStats.json`.

## Behavior

- Master gain is converted from dB using a bounded range-reduced Taylor exponential (no external
  math dependency) and combined with player volume before clipping prevention.
- Fades are sample-accurate linear envelopes: fade-in uses a sample position ramp from zero;
  fade-out counts down from the trailing boundary to zero on the final sample. Fades use the
  absolute track sample position, so seeking past a fade-in does not restart it and block-split
  processing matches single-pass output exactly (continuous filter memory).
- Bass/treble use one-pole low/high shelf filters derived from their cutoff frequencies; explicit
  equalizer bands are applied in order before bass/treble.
- Clipping prevention soft-limits peaks above ~0.8 full scale with a smooth bounded rational curve
  and tracks `peak_limited_samples`; disabling prevention falls back to deterministic hard clamping
  and tracks `clipped_samples`.
- `StreamingAudioPlayer.set_processing`, `processing_config`, `processing_active`,
  `processing_stats` integrate the pipeline per player. Processing uses the existing isolated player
  codec context; default/disabled paths keep the worst-case two explicit contexts per music player.
  Disabling processing with unity volume (or `set_volume(1.0)`) closes the player codec and restores
  the original fast paths; volume/processing changes during a trimmed/processing repack preserve
  and reprocess raw buffered PCM rather than dropping it.
- `MusicPlayerConfig.processing` provides the initial per-guild pipeline;
  `MusicPlayer.set_processing` applies validated settings immediately (or before next track start)
  without reconnect.
- **Boundary fade (default):** with `overlap_crossfade = false` and `crossfade_ms > 0`, automatic
  gapless transitions apply a non-overlapping boundary envelope (fade-out on the outgoing tail when
  a following track exists and fade-in on the incoming head; no second decoder context).
- **Overlapping crossfade (opt-in):** with `enabled = true`, `overlap_crossfade = true` and
  `crossfade_ms > 0`, `MusicPlayer` starts the next track (repeat off/all/one) before the current
  ends and mixes both streams genuinely:
  - `StreamingAudioPlayer.begin_crossfade` opens a separate bounded incoming lane (own provider
    lease, prefetched queue, isolated decoder/processor state, raw PCM carry bounded like the primary
    lane) while the primary lane keeps rendering the outgoing tail. Transitions are 20 ms
    (960-sample) sample-aligned chunks; the final partial chunk is zero-padded and its metadata
    sample duration clamped.
  - Linear complementary gain envelopes are sample-indexed over the clamped fade window
    (`min(crossfade_ms, outgoing_remaining, incoming_total)` so short tracks and repeat-one clamp
    safely). Per-lane volume/processing runs first, then the summed mix goes through
    `audio_mix_limit_sample` clipping prevention (soft limiter above ~0.8 full scale or hard clamp
    when prevention is disabled).
  - Queue/now-playing advances at overlap start: `TrackEnded` for the outgoing track and
    `TrackStarted` for the incoming track are emitted, history follows repeat semantics, and
    `crossfade_transitions` is exposed in snapshots/diagnostics. On fade completion the incoming
    lane is promoted to the primary lane with decoder/processing state preserved and the outgoing
    stream/codec are closed.
  - Skip/stop/cancel/destroy/session replacement/failure close both lanes and both stream slots;
    pause/reconnect/DAVE temporary unavailability freezes and resumes the fade; seek promotes the
    now-current incoming lane before seeking.
  - Bounded context budget: default/disabled paths use at most 2 explicit contexts per player;
    active overlap uses at most 4 (outgoing slot + outgoing player codec + incoming slot + incoming
    lane decoder; mix encoding reuses the outgoing player codec). `MUSIC_PLAYER_OVERLAP_WORST_CASE_CONTEXTS`
    and `music_effective_max_players_for_config` reflect this for runtime capacity planning.
- Per-guild settings integrate with `PlayerManager.set_processing` /
  `processing_config` and `MusicRuntime.set_processing` / `processing_config`.
- `PlaybackSnapshot` and `MusicPlayerDiagnostics` expose processing config/stats and
  `crossfade_transitions` JSON.

## Verification and limitations

- `audio_processing_tests.blood` covers validation, dB conversion, gain/fades/clipping, equalizer
  and bass/treble response, continuous state across blocks, disabled fast paths, streaming
  integration + cleanup, per-guild isolation, legacy boundary crossfade and opt-in overlapping
  crossfade mixing/envelopes/short-track clamping/clipping/stop/skip/seek/repeat/voice reconnect/
  DAVE transition/cleanup. `music_runtime_tests.blood` covers runtime per-guild processing API.
- Processing intentionally uses stateful shelf filters rather than high-order biquad peaks; no
  claim of audiophile-grade equalization or loudness normalization is made.
- Overlap crossfade intentionally requires `enabled = true` (opt-in); when disabled the original
  fast paths and two-context default budget are unchanged.
