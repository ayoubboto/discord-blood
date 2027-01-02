# v0.21.0 Batch 4 — Audio Source Architecture

This batch adds metadata extraction, an extensible bounded source-provider seam over the existing
stream provider, optional FFmpeg metadata probing and practical offline examples. No external media
fetching or mandatory third-party infrastructure is introduced.

## Metadata extraction

- `AudioMetadataConfig` bounds file scan bytes (default 32 MiB, max 128 MiB), tag bytes, comments
  and timeout (max 60 s); validation fails closed with `InvalidAudio`.
- `AudioMetadata` reports source kind, codec, title/artist/album/vendor, duration, sample/source
  rates, channels, bits, total samples, size, seekability and tag count, with JSON.
- `extract_audio_metadata_memory` handles synthetic, PCM, WAV bytes, Ogg Opus bytes (including
  OpusTags title/artist/album/vendor with bounded comments) and Opus frames without filesystem
  capabilities. `extract_audio_metadata` adds bounded local WAV/Ogg files, rejecting URLs/protocol
  strings and non-local paths. Both honor cancellation (`Cancelled`) and timeouts (`TimedOut`).
- `parse_opus_tags_metadata` and `ogg_opus_tag_fields` expose bounded OpusTags parsing for other
  providers.
- `AudioStreamInfo` gains additive `codec`, `title`, `artist`, `album` and `size_bytes` fields,
  populated for built-in sources and Ogg line-tagged files during the bounded metadata scan.
  `StreamingAudioPlayer.metadata()` returns the normalized `AudioMetadata`.
- `PlaybackError.TimedOut` (`timed_out`) was added for explicit timeout failures.

## Extensible source provider

- New `AudioSourceProvider` service with `info`, `metadata`, `open`, `stream_info`, `next_frames`,
  `seek`, `close`; `Unavailable` fails closed with `MissingDependency`.
- `AudioSourceProvider.Local(config)` wraps an injected `AudioStreamProvider` (for example
  `AudioStreamProvider.Builtin`) with:
  - bounded handle table (`max_handles`, default 32, max 128), provider-owned lease handles with
    stale-handle rejection and idempotent close;
  - per-operation timeout (open/info/next/seek) and cancellation checks (`Cancelled`/`TimedOut`);
  - frame request clamping to `max_frames_per_read` (1..64);
  - bounded metadata extraction using the local metadata limits;
  - custom-spec forwarding to the underlying provider, so replacing the existing
    `AudioStreamProvider` layer with an application provider enables app-owned sources through the
    same local provider. Existing providers keep source compatibility.
- `AudioSourceOpenOptions`, `AudioSourceProviderConfig`, `AudioSourceProviderInfo`,
  `AudioSourceReadSummary` and `audio_source_read_bounded` provide a bounded end-to-end read helper
  that always closes its handle on every path.
- Practical tests define an application-owned `AudioStreamProvider` layer for `Custom` specs and
  exercise open/info/next/bounds/stale-handle behavior through `AudioSourceProvider.Local`.

## Optional FFmpeg improvements

- `ffmpeg_run_cancel` checks a pre-cancelled token before spawning, avoiding unnecessary process
  creation; cancellation/timeout still abort and clean up children.
- `FfmpegMediaMetadata` and `ffprobe_parse_metadata` parse bounded `ffprobe` JSON (format/streams,
  duration decimal to milliseconds, sample rate/channels/bitrate/size/tags) and fail closed.
- `Ffmpeg.probe_metadata` / `probe_metadata_with_program` invoke an optional local `ffprobe` with
  local-path validation, protocol whitelist `file`, bounded output/timeout and cancellation. FFmpeg
  remains optional and isolated in `bdiscord_voice_ffmpeg`.

## Practical examples and verification

- `examples/voice-audio` adds a `metadata_provider` scenario using original in-memory synthetic
  Opus frames through `AudioSourceProvider.Local` and `audio_source_read_bounded`, including
  cancellation; existing local WAV/synthetic/Opus scenarios remain.
- `audio_source_tests.blood` covers metadata extraction for all in-memory/local formats, tags,
  cancellation, config validation, local file bounds/paths, stream info integration, provider local
  handle bounds/stale handles/cancel/read summary and custom provider extensibility.
  `ffmpeg_tests.blood` covers probe JSON/error/validation/missing-program/cancellation.
- Limitations: metadata extraction is local/in-memory only; FFmpeg probing requires an installed
  `ffprobe` and is not bundled; application-owned remote providers must supply their own fetching,
  authorization, cancellation and resource bounds. No network/external media fetching is performed
  by the built-in extractor or provider.
