# v0.21.0 Batch 2 — Audio Processing

The optional processing pipeline is Blood-native, 48 kHz stereo PCM16, disabled by default and
resource-bounded. When disabled the original unity-volume zero-copy path and per-frame volume path
are unchanged (no extra codec contexts are opened).

## Public API

- `AudioProcessingConfig`: `enabled`, `gain_db` (-60..+24), `fade_in_ms`, `fade_out_ms`,
  `crossfade_ms`, `bass_db`, `treble_db`, `bass_cutoff_hz`, `treble_cutoff_hz`,
  `equalizer: Vec<AudioEqualizerBand>`, `clipping_prevention` (default true). Validation rejects
  out-of-range values with `PlaybackError.InvalidAudio`.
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
  codec context, so worst-case explicit context usage remains two per music player. Disabling
  processing with unity volume closes the codec and restores the original fast paths.
- `MusicPlayerConfig.processing` provides the initial per-guild pipeline;
  `MusicPlayer.set_processing` applies validated settings immediately (or before next track start)
  without reconnect. Automatic gapless transitions with `crossfade_ms > 0` apply a boundary
  crossfade envelope: fade-out on the outgoing tail when a following track exists and fade-in on
  the incoming head. This is a non-overlapping resource-safe boundary fade (no second decoder
  context), documented explicitly as such.
- Per-guild settings integrate with `PlayerManager.set_processing` /
  `processing_config` and `MusicRuntime.set_processing` / `processing_config`.
- `PlaybackSnapshot` and `MusicPlayerDiagnostics` expose processing config and stats JSON.

## Verification and limitations

- `audio_processing_tests.blood` covers validation, dB conversion, gain/fades/clipping, equalizer
  and bass/treble response, continuous state across blocks, disabled fast paths, streaming
  integration + cleanup, per-guild isolation and crossfade boundaries. `music_runtime_tests.blood`
  covers runtime per-guild processing API.
- Processing intentionally uses stateful shelf filters rather than high-order biquad peaks; no
  claim of audiophile-grade equalization or loudness normalization is made.
