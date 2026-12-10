# Home Assistant FX

[![Open your Home Assistant instance and add Home Assistant FX to HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=belese&repository=homeassistant-fx&category=integration)

Home Assistant FX is a modular, local-first lighting engine for Home Assistant.
It is designed around replaceable audio inputs, effect engines, and light
outputs. The initial spectrum engine adapts the RGB/transient approach from
LedFx's `SpectrumAudioEffect`; see `THIRD_PARTY_NOTICES.md`.

The project is distributed under GPL-3.0-only; see `LICENSE`.

## What works in this MVP

- Configure a media player (including a Spotify entity) once; choose any
  available Home Assistant lights per track in the sequencer, not during setup.
- Store, replace, and play named lighting sequences.
- Use the Home Assistant sidebar sequencer to arrange editable clips on a
  multi-track timeline. Create one-light or group tracks, drag clips to position
  them, resize their duration, and edit color, effects, brightness, transitions,
  and explicit on/off states. Save sequences to the library, reopen them later,
  and continue editing. Existing step-based sequences are displayed as per-light
  tracks and remain compatible.
- Pick lights in a searchable, Home Assistant-style list grouped by their
  registry area and labels; select or deselect a whole group when creating or
  editing a track. The sequencer refreshes its light list from Home Assistant
  when opened, and the refresh button also discovers lights added later.
- Shape each clip's brightness with a visual, draggable envelope: click to add
  keyframes, drag them in time and level, and remove points individually. The
  bottom of the curve is black; the top is the clip's selected brightness.
- Select a timeline clip to open its compact floating settings panel. Edit the
  envelope, plugin parameters, colors, and timing there without giving up
  timeline space.
- Use the Live view to monitor light colors, on/off states, and brightness,
  see the active sequence or audio-reactive output, and start a saved sequence.
- Use the bundled `multi_gradient` and `multi_wave` sequence effects for
  coordinated per-light colors. Their editable options are declared in
  `sequence_effects/effects.yaml`; lights follow the order assigned to the
  track. Reverse direction and gradient span are configurable, while the wave
  effect adds spacing and a BPM tempo. With music sync enabled, repeated bass
  peaks in incoming audio frames estimate beat tempo and phase.
- Add native `Breathe` and `Rainbow` effect steps, choose a light effect
  exposed by the selected Home Assistant light (including WLED effects exposed
  by the Home Assistant WLED integration), or use a catalogued LedFx effect when
  a LedFx backend is configured.
- Set a per-clip transition time. Home Assistant light outputs pass it through
  as the standard `transition` service parameter on clip entry; LedFx transition
  behavior remains effect-specific and belongs in that effect's options.
- Optionally synchronize an effect step to incoming music frames. Updates
  follow the output cadence; native effects react to audio level and frequency
  bands, while bridged Home Assistant effects follow audio level.
- Start the configured default sequence when media playback starts (optional).
- Switch between `auto`, `live`, and `off` modes.
- Feed audio feature frames to the live spectrum engine using a Home Assistant
  service. This keeps audio capture independent from the integration: an audio
  input plugin or another local integration can provide the frames.
- Use registry APIs to add audio inputs, live effect engines, sequence effect
  plugins, and output bridges.
- Choose between `spectrum`, `bands`, and `vu_meter` live effect engines.
- Use an existing LedFx server as an optional live backend through its REST API.
- Use Home Assistant WLED entities for sequences and optionally stream live RGB
  frames directly to WLED over its UDP real-time protocol.
- Ask a selected Home Assistant conversation agent to create and save a mood
  sequence with `homeassistant_fx.generate_ambience`.
- Manually generate a sequence for the selected media player's current track
  using its title, artist, and album metadata; generation saves the sequence
  but does not start playback.
- Optionally pre-cache an AI sequence for the next track when the configured
  media-player entity exposes `media_next_title` (or `media_next_track`
  metadata). The cached sequence is used when that track starts; generation is
  background work and does not interrupt the current track.
- Use the sequencer's AI setup panel to select a configured Conversation agent
  and automatically choose valid light/media-player entities and an effect
  engine based on Home Assistant areas, labels, and integrations.

Spotify playback state can trigger automatic sequences when the Spotify
integration's media-player entity is selected. Spotify's supported
[Web API](https://developer.spotify.com/documentation/web-api) provides
playback state and metadata, not the raw audio stream, so Home Assistant FX
does not download Spotify audio. For live reactions to Spotify playing on
another device, a separate local analyzer must process the audible audio source
and call `homeassistant_fx.process_audio_frame` with normalized `bass`, `mid`,
`treble`, and `rms` values. In `auto` mode, received frames take over the
sequence while the selected media player is playing for the native and WLED
outputs; pausing stops the output. In `live` mode, frames are rendered
regardless of player state. The integration itself does not capture or analyze
media-player audio.
When LedFx is selected as the live backend, LedFx captures/analyzes audio and
renders the configured effect itself; Home Assistant FX sends it effect-control
commands over HTTP. Sequences remain driven by Home Assistant light entities.
The LedFx server must be reachable from Home Assistant and the selected virtual
must already exist in LedFx.
WLED can be used through the Home Assistant WLED integration for sequences and
light control. Its optional direct live backend sends uniform RGB frames over
UDP (DRGB up to 490 LEDs, DNRGB for longer strips); it needs the WLED host, LED
count, and UDP port (21324 by default). A local audio producer must send feature
frames through `homeassistant_fx.process_audio_frame`.

Frame pacing follows the selected output: Home Assistant light services are
limited to 10 frames per second, while direct WLED UDP output is limited to 50.
Sequence steps shorter than the Home Assistant output interval are extended to
that minimum so they are not sent faster than the target can be updated.
LedFx receives effect start/stop commands and manages its own render cadence.

The AI ambience service sends the prompt to the explicitly selected Home
Assistant conversation agent. Its response is parsed and validated as a
sequence before storage; generation never plays lights by itself. The effect
catalog sent to the agent contains registered sequence plugins, effects
available on Home Assistant lights, and LedFx effects when configured.
Generated effects and their optional `sync_to_music` setting are validated
before storage. Use a conversation agent configured for scene generation
without Home Assistant control tools if you want to avoid unrelated actions by
that agent.
The sequencer also has a manual "Generate for current track" action. It sends
only the selected player's title, artist, and album metadata to the chosen
Conversation agent. It does not generate automatically on track changes, and
the resulting sequence must be explicitly played from the sequencer.
For next-track pre-caching, the sequencer uses a configured Conversation agent.
On first panel load it selects the first available agent and enables
pre-caching; you can change the agent or turn the option off at any time. Home
Assistant FX checks the selected
media-player entity for `media_next_title` / `next_track_title` or a
`media_next_track` / `next_track` object containing a title. These attributes
are not part of the generic media-player contract, so pre-caching works only
when the selected integration exposes them. It caches one next track at a
time, reuses the saved sequence when the track starts, and never starts
playback merely because generation completed.
The sequencer's automatic setup sends only the prompt and a filtered inventory
of available lights and media players (names, areas, labels, integration IDs,
and media-player state) to the selected Home Assistant agent. Its response is
validated against the real entity and engine IDs before being saved; the
integration settings are updated, but playback is not started. The sequencer
panel is registered in the Home Assistant sidebar when the integration is
configured. Its timeline and inspector interaction is inspired by the
sequencer-oriented layouts of xLights and LedFx; no frontend source code is
copied from those projects.

## Install

### HACS

Install HACS first if it is not already set up. Click the button at the top of
this README to add Home Assistant FX as a custom HACS repository. Then find
**Home Assistant FX** in HACS, install it, restart Home Assistant, and add the
integration from **Settings → Devices & services**.

### Manual

Copy `custom_components/homeassistant_fx` into the Home Assistant
`custom_components` directory, restart Home Assistant, then add **Home
Assistant FX** from **Settings → Devices & services**.

## Services

- `homeassistant_fx.play_sequence`: play a stored sequence by `sequence_id`.
- `homeassistant_fx.stop`: stop sequence playback and turn the target lights off.
- `homeassistant_fx.save_sequence`: create or replace a stored sequence.
- `homeassistant_fx.generate_ambience`: generate and save a sequence using the
  supplied prompt, sequence ID, and conversation agent ID.
- `homeassistant_fx.generate_track_sequence`: manually generate and save a
  sequence based on the configured media player's current track metadata.
- `homeassistant_fx.set_track_prefetch`: enable or disable AI pre-caching for
  the next track exposed by the configured media player.
- `homeassistant_fx.delete_sequence`: delete a stored sequence by ID.
- `homeassistant_fx.auto_configure`: use a configured Conversation agent to
  select valid targets and an effect engine, save a sequence, and update the
  integration configuration without starting playback.
- `homeassistant_fx.set_mode`: set `auto`, `live`, or `off`.
- `homeassistant_fx.process_audio_frame`: render a live frame. Provide
  `bass`, `mid`, `treble`, and `rms` values in the range 0–1. In `auto` mode,
  frames are rendered only while the selected media player is playing and
  override the default sequence until playback stops when using the native or
  WLED output. LedFx handles its own audio analysis.

Example legacy step sequence (still supported):

```yaml
sequence:
  id: warm_swell
  name: Warm swell
  repeat: true
  steps:
    - duration: 2
      color: [255, 80, 20]
      brightness: 120
    - duration: 2
      color: [255, 180, 60]
      brightness: 220
    - duration: 6
      kind: native
      effect: breathe
      color: [120, 80, 255]
      brightness: 180
      sync_to_music: true
```

Sequences are stored in Home Assistant's storage and survive restarts. The
`save_sequence` service replaces an existing sequence with the same `id`.

Example timeline sequence:

```yaml
sequence:
  id: living_room_timeline
  name: Living room
  repeat: false
  tracks:
    - id: ambience
      name: Ambient group
      entity_ids: [light.living_room, light.corner_lamp]
      clips:
        - id: warm
          start: 0
          duration: 8
          kind: color
          color: [255, 110, 35]
          brightness: 150
          transition: 1.5
        - id: blackout
          start: 8
          duration: 1
          kind: off
          transition: 0.8
    - id: corner
      name: Corner accent
      entity_ids: [light.corner_lamp]
      clips:
        - id: accent
          start: 3
          duration: 4
          kind: native
          effect: breathe
          color: [110, 70, 255]
          brightness: 180
          transition: 0.5
```

## Architecture

```text
Audio frames ──> Native effect engines ──> Home Assistant light output
Media state ───> LedFx REST backend ─────> LedFx virtual + audio analysis
Audio frames ──> WLED UDP output ─────────> WLED strip
AI prompt ─────> Conversation generator ─> Validated, stored sequence
Media state ───> Sequence player ────────> Home Assistant light output
```

Implementation is grouped by responsibility:

```text
custom_components/homeassistant_fx/
  ai/          ambience generators
  audio/       audio inputs
  backends/    external runtimes such as LedFx
  engines/     built-in live effects
  sequence_effects/ native timeline effects and HA effect bridge
  outputs/     Home Assistant and direct device outputs
  core.py      shared types, registries, validation, and sequence player
```

The core in `custom_components/homeassistant_fx/core.py` has no Home Assistant
dependency, so its data validation and sequence logic can be tested independently.
New timelines store `tracks`, each with one or more `entity_ids` and freely
positioned `clips` (`start` and `duration` in seconds). The player resolves
overlaps per light, preferring a single-light track over a group track and the
most recently started clip within that priority. This keeps groups editable
while allowing individual lights to override them.
Timeline effects implement `SequenceEffectBridge` and register through
`register_sequence_effect`; they render into the shared `LightFrame` contract.
Output bridges translate frames, target lights, and transition times to Home
Assistant services or another output.
The bundled plugins provide native `breathe` and `rainbow` effects plus a Home
Assistant effect bridge, and YAML-catalogued `multi_gradient` and `multi_wave`
effects rendered by the generic multi-light plugin. The YAML catalog declares
their names and bounded color, speed, and music-sync options; rendering
algorithms remain in Python. A custom source can register another plugin
without changing the sequencer or sequence player. Device effects are
discovered from `effect_list` and offered for lights that support them. WLED
effects exposed through the Home Assistant WLED entity use this same bridge;
direct WLED UDP sequences use rendered RGB frames.
LedFx effects are refreshed from the configured server when the sequencer
opens. They use LedFx's `/api/schemas/effects` catalog (with fallback to the
legacy `/api/schema`) and are applied to the configured LedFx virtual through
an output bridge. LedFx effect steps accept an optional JSON configuration
object and are not music-synchronized. The WLED UDP adapter is registered in
the replaceable `LIGHT_OUTPUTS` registry under `outputs/`; it does not live in
`backends/` because it is a frame transport, while `backends/` contains external
runtime clients such as LedFx. WLED effect names are discovered from
the selected Home Assistant entities' `effect_list`; direct WLED UDP remains an
RGB-frame transport and does not issue named-effect commands.

A custom bridge implements `SequenceEffectBridge` and registers a factory:

```python
from custom_components.homeassistant_fx.core import LightFrame, register_sequence_effect


class CustomGlow:
    label = "Custom glow"
    source = "custom_bridge"
    supports_music_sync = True

    def render(self, step, elapsed, features=None):
        return LightFrame(tuple(step["color"]), step["brightness"])


register_sequence_effect("custom_glow", CustomGlow)
```

Its plugin ID and source label then appear in the sequencer and AI effect
catalog. Plugins render through the same `LightFrame` contract. A provider that
needs a device-native effect command can also implement
`EffectOutputBridge.async_write_effect` and register it with
`register_effect_output_bridge`; the output bridge is cached per source.
Output bridges also implement `async_clear_effect` so the previous provider
effect is stopped when a sequence changes to another source or ends.

The native live engines are `spectrum`, `bands`, and `vu_meter`. When LedFx is
selected as the live runtime, automatic playback activates the configured
LedFx effect while the media player is playing. Home Assistant FX calls LedFx's
`POST`/`DELETE /api/virtuals/{virtual_id}/effects` endpoints; LedFx itself
captures audio and renders the effect. The LedFx server must be reachable over
the local network. Prefer HTTPS where available and do not expose its API to
untrusted networks.

The direct WLED backend sends the same RGB color to every pixel in this initial
version. Spatial per-pixel visualizers can be added as separate engines.

LedFx remains a separate service: this repository integrates with it but does
not yet package a Supervisor add-on. Packaging a dedicated add-on needs a
supported base image and audio-device configuration for the target Home
Assistant hardware.

## Development

Run the core tests with:

```sh
python -m unittest discover -s tests
```
