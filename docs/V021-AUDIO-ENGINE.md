# v0.21.0 Batch 1 — Audio Engine

This batch hardens the existing deterministic streaming audio engine while preserving the original
zero-copy fast paths when processing and volume are at defaults.

## Streaming Ogg Opus boundary correction

- `OpusFrame` now carries optional Ogg boundary metadata: `trimmed`, `trim_start`, `trim_end` and
  bounded `leading_packets` (packets dropped before pre-skip retained to prime stateful decoders).
- `AudioStreamProvider.Builtin` retains pre-skip metadata when streaming local Ogg files and
  in-memory Ogg bytes, including final-granule trimming, and keeps leading pre-skip packets bounded.
- `StreamingAudioPlayer` repacks partial Ogg boundaries into aligned 20 ms reference frames when
  volume is non-unity. Full frames keep the existing per-frame volume path. Repack carry is bounded
  to one maximum-duration packet plus one reference frame, uses one isolated codec context per
  player, and closes it on completion, failure, cancellation, stop, destroy and volume disable.
- The previous M5.7 fail-closed partial-boundary test was replaced with regression coverage proving
  both final-granule and pre-skip boundaries play successfully at non-unity volume in
  `StreamingAudioPlayer` and `MusicPlayer`.
- In-memory `AudioTrack.apply_volume` now primes stateful decoders with leading packets just like
  `apply_volume_with_context`, and both paths preserve exact playable duration metadata when fixed
  frame encoders pad the final frame.

## Seeking and position

- `AudioStreamInfo`/`AudioStreamProvider` keeps Ogg Opus file metadata probing bounded: local Ogg
  files are linearly validated and indexed after `info()` and are now seekable. Seeking resolves to
  the next packet boundary at or after the requested position and reports the actual start through
  the additive `StreamChunk.start_samples` field.
- `StreamingAudioPlayer.seek` reports actual provider position, and `position_samples()` exposes
  sample-accurate position. `AudioPlayer.seek`, `position_ms` and `position_samples` were added to
  the in-memory player with frame-aligned seeking and duration bounds.
- `MusicPlayer.position_samples()` and seekable Ogg file sources are integrated with `MusicPlayer`.

## Timing, buffering and lifecycle

- Playback scheduling now tracks cumulative scheduled samples and converts to deadlines from an
  anchor time, avoiding per-frame rounding drift for non-20 ms frames (for example 648-sample
  Ogg boundaries). Overrun re-anchor, pause/resume, seek and gapless transitions all reset the
  sample anchor consistently. `PlaybackMetrics.scheduled_ms` uses the cumulative sample timeline.
- Stream prefetch/refill requests are clamped to `STREAM_PLAYER_MAX_CHUNK_FRAMES` (64) even when a
  larger queue capacity is configured, eliminating provider rejection and keeping queue growth
  bounded. `buffered_bytes()` exposes compressed queue bytes.
- `MusicPlayerConfig.gapless_transitions` (default true) aligns the next automatic track to the
  previous track's exact end deadline via `StreamingAudioPlayer.next_due_ms()` /
  `set_next_due_ms()`; same-time duplicate frames are not emitted and `gapless_transition_count()`
  records transitions.
- Voice recovery now clears Speaking for transient `AudioPlayer` transport loss as well as the
  streaming path; existing reconnect/recovery timeout and session replacement behavior is
  preserved. `StreamingAudioPlayer.recovering()` and `codec_active()` expose bounded recovery/codec
  state.
- Bounded Ogg pre-skip packet retention, queue prefetch, repack PCM carry, prepared frame caches and
  decoder contexts are cleared on all lifecycle exits.

## Verification and limitations

- Focused regressions: `audio_stream_tests.blood`, `audio_tests.blood`, `music_tests.blood`,
  `audio_processing_tests.blood`, `music_framework_tests.blood` and the existing voice suite (134
  pure/offline tests in `bdiscord-voice` after Batch 4 additions).
- Ogg file metadata probing scans the local file once (bounded memory, one page/packet at a time) to
  discover final granule/duration; very large files take time proportional to their size.
- Partial-boundary repacking re-encodes through the configured `AudioCodecContexts` provider;
  missing codec dependencies fail closed with `MissingDependency`.
