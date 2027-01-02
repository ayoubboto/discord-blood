# v0.21.0 Batch 3 — Music Framework

This batch extends the existing queue/player/manager/runtime with playlists, persistence, search,
history pagination, restoreable shuffle, per-guild settings, inactivity policies, permissions and
consolidated diagnostics. Existing queue/player APIs remain source-compatible.

## Playlists

- `Playlist`, `PlaylistLibrary`, `PlaylistPage` in `music_playlist.blood`.
- Bounded library (`MAX_PLAYLISTS=64`), playlist tracks (`MAX_PLAYLIST_TRACKS=200`), name/text
  validation, unique playlist/track ids (`pl-N`, `pt-N`), aggregate source-byte budget, create,
  delete, rename, add/remove/move track, search with pagination and library JSON.
- `PlayerManager` owns a `PlaylistLibrary` and exposes create/delete/rename/add/remove/move/search,
  page and `playlist_enqueue` (copies validated tracks into a guild queue). `MusicRuntime` exposes
  the same core playlist operations.

## Queue persistence (existing `StateBackend`)

- `music_persistence.blood` adds versioned JSON serialization (`music_queue_encode_limited`,
  `music_queue_decode_limited`) covering current/upcoming/history and all track source variants
  (synthetic/file/custom references plus bounded hex in-memory bytes/PCM/Opus frames).
- Default serialized-value budget is 16,000 bytes (below StateBackend's default 16 KiB value cap)
  with configurable larger limits up to 1 MiB; oversize output fails with `Capacity`, corrupt or
  mismatched versions fail closed with `InvalidState`.
- Direct helpers `save_music_queue_state`, `load_music_queue_state`, `clear_music_queue_state`
  require the existing optional `bdiscord.StateBackend` capability; no mandatory storage backend is
  introduced. `MusicQueueStore.StateBackend(config)` is an optional service layer over
  `StateBackend.Memory`, `.File`, `.Journal` or custom backends.
- `MusicPlayer.save_queue`/`restore_queue`, `PlayerManager.save_queue`/`restore_queue`,
  `MusicQueue.restore_snapshot`, queue actions are bounded by the player's queue/history limits;
  restore is rejected while playback is active. Manager diagnostics track queue saves/restores.
- **Restore validation and authorization:** restored `WavFile`/`OggOpusFile` paths must satisfy the
  local-path policy (`music_local_source_path_ok`: relative or drive-rooted local paths only;
  URLs/schemes, option-like leading dashes and control bytes are rejected). Custom-provider sources
  are rejected by default and accepted on restore only when the provider id is explicitly listed in
  `MusicQueuePersistenceConfig.allowed_custom_providers` and/or
  `MusicPlayerConfig.allowed_custom_providers` (bounded to 64 clean unique ids). Invalid or tampered
  tracks fail the decode closed with `InvalidState`.
- Restore still never auto-plays: a non-empty restored queue sets
  `restored_pending_authorization` and blocks `start_queued`, `resume`, `skip`, `previous` and
  current-track start with `PlayerError.Unauthorized` until
  `MusicPlayer.authorize_restored_queue` (or manager equivalent) revalidates every retained source
  against the current structural/local-path/custom-provider policy. `start_queued` also rechecks
  source policy for custom providers. `PlayerManager.restored_pending_authorization` and
  `authorize_restored_queue` expose the gate to callers.

## Navigation, search, shuffle and repeat

- `MusicQueue.search(query, offset, limit)` (case-insensitive substring over title, artist, id and
  requester) returns `QueueSearchPage`; `MusicPlayer.search_queue`, `PlayerManager.search_queue`,
  `MusicRuntime.search_queue` and optional `/queue query=...` use it.
- `MusicQueue.history_page` / player/manager/runtime `history_page` paginate playback history;
  `MusicPlayer.next`/`PlayerManager.next`/`MusicRuntime.next` expose explicit next navigation
  alongside skip/previous.
- `MusicQueue.shuffle` retains the pre-shuffle order; `unshuffle` restores it while unedited, and
  structural edits invalidate the saved order. `MusicQueue.json`, `PlaybackSnapshot.json` and
  diagnostics expose `shuffle_saved`; the music-bot panel Shuffle button toggles Unshuffle and the
  History button returns recent history.
- Panel improvements show processing state/stats, shuffle saved state, idle state, gapless count,
  dynamic repeat label and History button; `/queue` supports optional search query.

## Per-guild settings, inactivity and permissions

- `GuildPlayerSettings` (volume, repeat, idle timeout, auto-disconnect, paused timeout,
  alone/no-participant policy, processing) validates and applies over a manager's default config.
  `PlayerManager.set_guild_settings`/`guild_settings`/`clear_guild_settings` store bounded per-guild
  overrides that survive player destruction/recreation and sync manager volume/repeat/processing
  changes back to stored overrides. `MusicRuntime.set_guild_settings`/`guild_settings` expose the
  same integration. `MusicPlayer.apply_guild_settings` is additive.
- `MusicPlayerConfig.paused_timeout_ms` disconnects a paused player after the configured timeout
  (`PlayerDisconnected` reason `inactive_paused`); `disconnect_when_alone` + `alone_timeout_ms`
  disconnects when no recognized voice participants remain (reason `alone`). Both stop playback,
  clear queue, clear Speaking, close media resources and count in manager diagnostics.
- `MusicAction` adds `Next`, `Search`, `History`, `Settings`, `Diagnostics`, `Playlist`.
  `MusicPolicy.authorize` keeps requester/moderator rules: Next follows Skip/Previous ownership,
  Settings/Diagnostics/DJ controls require moderator or DJ (`can_change_settings`), Search/History/
  Playlist are member actions. Existing policy semantics remain preserved.

## Diagnostics

- `MusicPlayerDiagnostics` (`MusicPlayer.diagnostics`, `PlayerManager.player_diagnostics`,
  `MusicRuntime.player_diagnostics`) consolidates guild/player state, current metadata, position,
  repeat/volume, connection/idle/paused timestamps, queue/history/shuffle, failures, transitions,
  processing/stats, timing metrics and lifetime counters with JSON.
- `PlayerManagerDiagnostics` adds playlist count, guild settings overrides, queue save/restore
  counters, idle disconnect and inactivity disconnect counters.
- `PlaybackSnapshot` adds shuffle_saved, idle/paused timestamps, gapless transition count and
  `crossfade_transitions` (also in diagnostics JSON).

## Verification and limitations

- New `music_framework_tests.blood` covers queue search/history/unshuffle, playlist management and
  bounds, persistence encode/decode, StateBackend memory roundtrip, invalid input fail-closed
  (including tampered URL/control-character paths and unallowlisted custom providers), restore
  authorization gate/revalidation, manager restore/save, per-guild settings and validation, policy
  actions, diagnostics and paused/alone inactivity disconnect cleanup. `music_tests.blood` adds
  gapless transition coverage; `audio_processing_tests.blood` adds overlapping crossfade coverage.
- Queue persistence is explicit/opt-in; automatic save on every mutation is intentionally not
  imposed on consumers, and StateBackend single-writer limitations remain as documented by the
  core SDK. Playlists are in-memory per manager and not automatically persisted.
