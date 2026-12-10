"""Tests for the Home Assistant-independent FX core."""

import asyncio
import unittest
from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, Mock, patch

from custom_components.homeassistant_fx import (
    HomeAssistantFX,
    _consume_auto_play_suppression,
    _current_track_metadata,
    _next_track_metadata,
    _track_sequence_id,
)
from custom_components.homeassistant_fx.core import (
    AUDIO_INPUTS,
    DEFAULT_SEQUENCES,
    EFFECT_ENGINES,
    LightFrame,
    MusicTempoTracker,
    PluginRegistry,
    SEQUENCE_EFFECTS,
    SequencePlayer,
    _timeline_clip_for_entity,
    register_sequence_effect,
    sequence_effect_catalog,
    validate_audio_features,
    validate_sequence,
)
from custom_components.homeassistant_fx.audio import ServiceAudioInput
from custom_components.homeassistant_fx.const import (
    CONF_AUTO_PLAY,
    CONF_MEDIA_PLAYER,
    MODE_AUTO,
)
from custom_components.homeassistant_fx.engines.basic import BandsEngine, VUMeterEngine
from custom_components.homeassistant_fx.engines.spectrum import SpectrumEngine


class StartupPlaybackSuppressionTests(unittest.TestCase):
    def test_suppression_is_consumed_once_for_matching_entry(self):
        hass = SimpleNamespace(
            data={"homeassistant_fx_suppress_auto_play": {"entry-1"}}
        )

        self.assertTrue(_consume_auto_play_suppression(hass, "entry-1"))
        self.assertFalse(_consume_auto_play_suppression(hass, "entry-1"))
        self.assertNotIn("homeassistant_fx_suppress_auto_play", hass.data)


class LightTargetConfigurationTests(unittest.TestCase):
    def test_refreshes_light_entities_for_the_existing_output(self):
        light_entities = ["light.old"]
        controller = object.__new__(HomeAssistantFX)
        controller.light_entities = light_entities
        controller.output = SimpleNamespace(_entity_ids=light_entities)
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(
                async_entity_ids=Mock(return_value={"light.z", "light.a"})
            )
        )

        controller.refresh_light_entities()

        self.assertEqual(controller.light_entities, ["light.a", "light.z"])
        self.assertIs(controller.output._entity_ids, controller.light_entities)

    def test_lists_effects_available_on_any_light_for_per_track_selection(self):
        lights = {
            "light.one": SimpleNamespace(
                attributes={"effect_list": ["Colorloop", "Pulse"]}
            ),
            "light.two": SimpleNamespace(attributes={"effect_list": ["Rainbow"]}),
        }
        controller = object.__new__(HomeAssistantFX)
        controller.light_entities = list(lights)
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(get=lights.get)
        )

        self.assertEqual(
            controller.available_home_assistant_effects,
            ("Colorloop", "Pulse", "Rainbow"),
        )


class TrackSequenceGenerationTests(unittest.IsolatedAsyncioTestCase):
    async def test_music_frames_feed_an_active_synchronized_sequence(self):
        state = SimpleNamespace(state="playing")
        player = SimpleNamespace(is_playing=True, set_audio_features=Mock())
        controller = object.__new__(HomeAssistantFX)
        controller.player = player
        controller.playing_sequence_id = "sync_sequence"
        controller.sequences = {
            "sync_sequence": {
                "steps": [{"sync_to_music": True}],
            }
        }
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(get=lambda _entity_id: state)
        )
        controller.entry = SimpleNamespace(
            data={CONF_MEDIA_PLAYER: "media_player.spotify"}
        )
        controller.mode = "off"

        await HomeAssistantFX.async_process_audio_frame(
            controller, {"bass": 0.4, "mid": 0.3, "treble": 0.2, "rms": 0.5}
        )

        player.set_audio_features.assert_called_once_with(
            {"bass": 0.4, "mid": 0.3, "treble": 0.2, "rms": 0.5}
        )

    async def test_persists_ai_prefetch_agent_and_can_disable_it(self):
        controller = object.__new__(HomeAssistantFX)
        controller.settings_store = SimpleNamespace(async_save=AsyncMock())
        controller.prefetch_agent_id = None
        controller._prefetch_task = None
        controller._prefetch_sequence_id = None
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(get=lambda _entity_id: None)
        )
        controller.entry = SimpleNamespace(
            data={CONF_MEDIA_PLAYER: "media_player.spotify"}
        )

        await HomeAssistantFX.async_set_track_prefetch(
            controller, True, "conversation.test"
        )

        self.assertEqual(controller.prefetch_agent_id, "conversation.test")
        controller.settings_store.async_save.assert_awaited_with(
            {"prefetch_enabled": True, "prefetch_agent_id": "conversation.test"}
        )

        await HomeAssistantFX.async_set_track_prefetch(controller, False, None)

        self.assertIsNone(controller.prefetch_agent_id)
        controller.settings_store.async_save.assert_awaited_with(
            {"prefetch_enabled": False, "prefetch_agent_id": ""}
        )

    def test_reads_next_track_metadata_and_builds_stable_cache_key(self):
        state = SimpleNamespace(
            attributes={
                "media_next_title": " Next Song ",
                "media_next_artist": "Example Artist",
                "media_next_album_name": "Next Album",
                "media_content_id": "private-stream-url",
            }
        )

        metadata = _next_track_metadata(state)

        self.assertEqual(metadata["title"], "Next Song")
        self.assertEqual(metadata["artist"], "Example Artist")
        self.assertNotIn("private-stream-url", str(metadata))
        self.assertEqual(
            _track_sequence_id(metadata),
            _track_sequence_id(
                {"artist": "Example Artist", "title": "Next Song", "album": "Next Album"}
            ),
        )
        self.assertNotEqual(
            _track_sequence_id(metadata),
            _track_sequence_id({**metadata, "artist": "Another Artist"}),
        )
        self.assertEqual(
            _next_track_metadata(
                SimpleNamespace(
                    attributes={
                        "media_next_track": {
                            "title": "Dictionary Track",
                            "artist": "Dictionary Artist",
                        }
                    }
                )
            ),
            {"title": "Dictionary Track", "artist": "Dictionary Artist"},
        )

    async def test_auto_play_uses_cached_sequence_for_current_track(self):
        state = SimpleNamespace(
            attributes={"media_title": "Night Drive", "media_artist": "Example Artist"}
        )
        metadata = _current_track_metadata(state)
        sequence_id = _track_sequence_id(metadata)
        sequence = {
            "id": sequence_id,
            "name": "Night Drive",
            "repeat": True,
            "steps": [{"duration": 2, "color": [20, 40, 60], "brightness": 100}],
        }
        controller = object.__new__(HomeAssistantFX)
        controller._audio_live_active = False
        controller.playing_sequence_id = None
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(get=lambda _entity_id: state)
        )
        controller.entry = SimpleNamespace(
            data={CONF_MEDIA_PLAYER: "media_player.spotify"}
        )
        controller.light_entities = []
        controller.sequences = {sequence_id: sequence}
        controller.output = SimpleNamespace(available_effects=())
        controller.ledfx_client = None
        controller.ledfx_effects = ()
        controller.wled_output = None
        controller.player = SimpleNamespace(play=AsyncMock())

        await HomeAssistantFX._play_default_sequence(controller)

        self.assertEqual(controller.playing_sequence_id, sequence_id)
        controller.player.play.assert_awaited_once()
        self.assertEqual(
            controller.player.play.await_args.args[0]["id"], sequence_id
        )

    async def test_manual_generation_uses_selected_track_metadata_only(self):
        state = SimpleNamespace(
            attributes={
                "media_title": "Night Drive",
                "media_artist": "Example Artist",
                "media_album_name": "After Hours",
                "media_content_id": "private-stream-url",
            }
        )
        controller = object.__new__(HomeAssistantFX)
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(get=lambda _entity_id: state)
        )
        controller.entry = SimpleNamespace(
            data={CONF_MEDIA_PLAYER: "media_player.spotify"}
        )
        controller.sequences = {}
        controller.async_generate_ambience = AsyncMock()

        await HomeAssistantFX.async_generate_track_sequence(
            controller, "track_123", "conversation.test", None
        )

        prompt = controller.async_generate_ambience.await_args.args[0]
        self.assertIn("Night Drive", prompt)
        self.assertIn("Example Artist", prompt)
        self.assertIn("After Hours", prompt)
        self.assertNotIn("private-stream-url", prompt)
        controller.async_generate_ambience.assert_awaited_once_with(
            prompt, "track_123", "conversation.test", None
        )

    async def test_manual_generation_requires_track_title(self):
        state = SimpleNamespace(attributes={})
        controller = object.__new__(HomeAssistantFX)
        controller.hass = SimpleNamespace(
            states=SimpleNamespace(get=lambda _entity_id: state)
        )
        controller.entry = SimpleNamespace(
            data={CONF_MEDIA_PLAYER: "media_player.spotify"}
        )
        controller.sequences = {}
        controller.async_generate_ambience = AsyncMock()

        with self.assertRaisesRegex(ValueError, "current track title"):
            await HomeAssistantFX.async_generate_track_sequence(
                controller, "track_123", "conversation.test", None
            )

        controller.async_generate_ambience.assert_not_awaited()


class SequenceValidationTests(unittest.TestCase):
    def test_default_sequences_are_valid(self):
        for sequence in DEFAULT_SEQUENCES:
            self.assertEqual(validate_sequence(sequence)["id"], sequence["id"])

    def test_rejects_out_of_range_color_and_duration(self):
        sequence = {
            "id": "invalid",
            "name": "Invalid",
            "steps": [{"duration": 0, "color": [256, 0, 0], "brightness": 100}],
        }
        with self.assertRaisesRegex(ValueError, "duration"):
            validate_sequence(sequence)

    def test_validates_brightness_curve_points(self):
        sequence = {
            "id": "envelope",
            "name": "Envelope",
            "steps": [
                {
                    "duration": 2,
                    "color": [255, 0, 0],
                    "brightness": 180,
                    "brightness_curve": [
                        {"time": 0, "value": 0},
                        {"time": 0.5, "value": 0.5},
                        {"time": 1, "value": 1},
                    ],
                }
            ],
        }
        normalized = validate_sequence(sequence)
        self.assertEqual(
            normalized["steps"][0]["brightness_curve"],
            [
                {"time": 0.0, "value": 0.0},
                {"time": 0.5, "value": 0.5},
                {"time": 1.0, "value": 1.0},
            ],
        )

        invalid_curves = (
            [{"time": 0.1, "value": 0}, {"time": 1, "value": 1}],
            [{"time": 0, "value": 0}, {"time": 0, "value": 1}],
            [{"time": 0, "value": 0}, {"time": 1, "value": 1.1}],
        )
        for curve in invalid_curves:
            with self.subTest(curve=curve):
                invalid = {
                    **sequence,
                    "steps": [{**sequence["steps"][0], "brightness_curve": curve}],
                }
                with self.assertRaisesRegex(ValueError, "brightness curve"):
                    validate_sequence(invalid)

        for kind, options in (
            ("off", {}),
            ("ledfx", {"effect": "sparkle"}),
        ):
            with self.subTest(kind=kind):
                invalid = {
                    "id": "unsupported_curve",
                    "name": "Unsupported curve",
                    "steps": [
                        {
                            "duration": 1,
                            "kind": kind,
                            "brightness_curve": [
                                {"time": 0, "value": 0},
                                {"time": 1, "value": 1},
                            ],
                            **options,
                        }
                    ],
                }
                with self.assertRaisesRegex(ValueError, "not supported"):
                    validate_sequence(invalid, allowed_ledfx_effects=["sparkle"])

    def test_rejects_non_normalized_audio_features(self):
        with self.assertRaisesRegex(ValueError, "bass"):
            validate_audio_features({"bass": 1.1, "mid": 0, "treble": 0, "rms": 0})


class MusicTempoTrackerTests(unittest.TestCase):
    def test_player_exposes_tempo_estimated_from_music_frames(self):
        player = SequencePlayer(AsyncMock())
        player._task = SimpleNamespace(done=lambda: False)
        frames = (
            (0.0, 0.8),
            (0.1, 0.1),
            (0.5, 0.8),
            (0.6, 0.1),
            (1.0, 0.8),
            (1.1, 0.1),
            (1.5, 0.8),
        )
        for timestamp, bass in frames:
            with patch(
                "custom_components.homeassistant_fx.core.monotonic",
                return_value=timestamp,
            ):
                player.set_audio_features(
                    {"bass": bass, "mid": 0.0, "treble": 0.0, "rms": bass}
                )

        self.assertEqual(player.detected_bpm, 120)
        self.assertEqual(player._audio_features["beat_phase"], 0)

    def test_detects_bpm_and_phase_from_bass_onsets(self):
        tracker = MusicTempoTracker()
        detected = {}
        for beat_time in (0.0, 0.5, 1.0, 1.5):
            if beat_time:
                tracker.update(0.1, beat_time - 0.1)
            detected = tracker.update(0.8, beat_time)

        self.assertEqual(detected["bpm"], 120)
        self.assertAlmostEqual(
            tracker.update(0.1, 1.75)["beat_phase"], 0.5
        )
        self.assertEqual(tracker.update(0.1, 4.1), {})

    def test_validates_timeline_targets_and_light_specific_effects(self):
        timeline = {
            "id": "timeline",
            "name": "Timeline",
            "repeat": False,
            "tracks": [
                {
                    "id": "one",
                    "name": "One",
                    "entity_ids": ["light.one"],
                    "clips": [
                        {
                            "id": "effect",
                            "start": 1,
                            "duration": 2,
                            "kind": "home_assistant",
                            "effect": "Colorloop",
                            "transition": 0.75,
                        }
                    ],
                }
            ],
        }

        normalized = validate_sequence(
            timeline,
            allowed_entity_ids=["light.one", "light.two"],
            home_assistant_effects_by_entity={
                "light.one": ["Colorloop"],
                "light.two": ["Rainbow"],
            },
        )

        self.assertEqual(normalized["tracks"][0]["clips"][0]["start"], 1.0)
        self.assertEqual(
            normalized["tracks"][0]["clips"][0]["transition"], 0.75
        )
        invalid_targets = {
            **timeline,
            "tracks": [{**timeline["tracks"][0], "entity_ids": ["light.unknown"]}],
        }
        with self.assertRaisesRegex(ValueError, "unconfigured light"):
            validate_sequence(invalid_targets, allowed_entity_ids=["light.one"])
        unsupported_group_effect = {
            **timeline,
            "tracks": [
                {**timeline["tracks"][0], "entity_ids": ["light.one", "light.two"]}
            ],
        }
        with self.assertRaisesRegex(ValueError, "not available"):
            validate_sequence(
                unsupported_group_effect,
                allowed_entity_ids=["light.one", "light.two"],
                home_assistant_effects_by_entity={
                    "light.one": ["Colorloop"],
                    "light.two": ["Rainbow"],
                },
            )

    def test_rejects_invalid_transitions_and_ledfx_transition_field(self):
        clip = {"duration": 1, "color": [255, 0, 0], "brightness": 100}
        for transition in (True, -0.1, 3600.1):
            with self.subTest(transition=transition):
                with self.assertRaisesRegex(ValueError, "transition"):
                    validate_sequence(
                        {
                            "id": "invalid",
                            "name": "Invalid",
                            "steps": [{**clip, "transition": transition}],
                        }
                    )

        with self.assertRaisesRegex(ValueError, "LedFx transition"):
            validate_sequence(
                {
                    "id": "invalid_ledfx",
                    "name": "Invalid LedFx",
                    "steps": [
                        {
                            "duration": 1,
                            "kind": "ledfx",
                            "effect": "sparkle",
                            "transition": 1,
                        }
                    ],
                },
                allowed_ledfx_effects=["sparkle"],
            )

    def test_overlapping_clips_prefer_specific_track_then_latest_start(self):
        tracks = [
            {
                "entity_ids": ["light.one", "light.two"],
                "clips": [
                    {"start": 0, "duration": 4, "kind": "color", "id": "group"}
                ],
            },
            {
                "entity_ids": ["light.one"],
                "clips": [
                    {"start": 0.5, "duration": 2, "kind": "color", "id": "specific"},
                    {"start": 1, "duration": 1, "kind": "color", "id": "latest"},
                ],
            },
        ]

        self.assertEqual(
            _timeline_clip_for_entity(tracks, "light.one", 1.2)["id"], "latest"
        )
        self.assertEqual(
            _timeline_clip_for_entity(tracks, "light.two", 1.2)["id"], "group"
        )


class PluginTests(unittest.TestCase):
    def test_registry_creates_registered_plugins_and_rejects_duplicates(self):
        registry = PluginRegistry[str]()
        registry.register("example", lambda value: value)
        self.assertEqual(registry.create("example", value="ready"), "ready")
        with self.assertRaises(ValueError):
            registry.register("example", lambda: None)
        self.assertIn("spectrum", EFFECT_ENGINES.names)
        self.assertIn("service", AUDIO_INPUTS.names)

    def test_registered_sequence_effect_uses_the_shared_bridge_contract(self):
        class TestBridge:
            label = "Test pulse"
            source = "test_bridge"
            supports_music_sync = True

            def render(self, step, elapsed, features=None):
                return LightFrame((1, 2, 3), step["brightness"])

        register_sequence_effect("test_bridge_pulse", TestBridge)
        sequence = validate_sequence(
            {
                "id": "plugin_test",
                "name": "Plugin test",
                "repeat": False,
                "steps": [
                    {
                        "duration": 1,
                        "kind": "plugin",
                        "plugin_id": "test_bridge_pulse",
                        "brightness": 100,
                        "sync_to_music": True,
                    }
                ],
            }
        )
        player = SequencePlayer(AsyncMock())
        frame = player._frame_for_step(
            sequence["steps"][0],
            {"bass": 0.1, "mid": 0.2, "treble": 0.3, "rms": 0.5},
            sync_to_music=True,
        )

        self.assertIn(
            {
                "id": "test_bridge_pulse",
                "label": "Test pulse",
                "label_fr": "Test pulse",
                "source": "test_bridge",
                "supports_music_sync": True,
                "options": [],
            },
            sequence_effect_catalog(),
        )
        self.assertEqual(frame, LightFrame((1, 2, 3), 60))

    def test_yaml_multi_light_gradient_renders_by_target_order(self):
        sequence = validate_sequence(
            {
                "id": "gradient_test",
                "name": "Gradient test",
                "repeat": False,
                "tracks": [
                    {
                        "id": "room",
                        "name": "Room",
                        "entity_ids": ["light.one", "light.two", "light.three"],
                        "clips": [
                            {
                                "id": "gradient",
                                "start": 0,
                                "duration": 2,
                                "kind": "plugin",
                                "plugin_id": "multi_gradient",
                                "color": [0, 0, 0],
                                "brightness": 200,
                            }
                        ],
                    }
                ],
            },
            allowed_entity_ids=["light.one", "light.two", "light.three"],
        )
        clip = sequence["tracks"][0]["clips"][0]
        effect = SEQUENCE_EFFECTS.create("multi_gradient")
        first = effect.render(
            {**clip, "_target_entity_ids": ("light.one", "light.two", "light.three"), "_target_index": 0},
            0,
        )
        last = effect.render(
            {**clip, "_target_entity_ids": ("light.one", "light.two", "light.three"), "_target_index": 2},
            0,
        )

        self.assertEqual(clip["options"]["end_color"], "#35d7c5")
        self.assertEqual(clip["options"]["reverse"], False)
        self.assertEqual(clip["options"]["spread"], 1.0)
        self.assertEqual(first.color, (0, 0, 0))
        self.assertEqual(last.color, (53, 215, 197))
        reverse_first = effect.render(
            {
                **clip,
                "options": {**clip["options"], "reverse": True},
                "_target_entity_ids": ("light.one", "light.two", "light.three"),
                "_target_index": 0,
            },
            0,
        )
        self.assertEqual(reverse_first.color, (53, 215, 197))

    def test_yaml_multi_light_wave_validates_options_and_varies_by_position(self):
        raw = {
            "id": "wave_test",
            "name": "Wave test",
            "repeat": False,
            "tracks": [
                {
                    "id": "room",
                    "name": "Room",
                    "entity_ids": ["light.one", "light.two"],
                    "clips": [
                        {
                            "id": "wave",
                            "start": 0,
                            "duration": 2,
                            "kind": "plugin",
                            "plugin_id": "multi_wave",
                            "color": [255, 0, 0],
                            "brightness": 200,
                        }
                    ],
                }
            ],
        }
        sequence = validate_sequence(
            raw, allowed_entity_ids=["light.one", "light.two"]
        )
        clip = sequence["tracks"][0]["clips"][0]
        effect = SEQUENCE_EFFECTS.create("multi_wave")
        first = effect.render(
            {**clip, "_target_entity_ids": ("light.one", "light.two"), "_target_index": 0},
            0,
        )
        second = effect.render(
            {**clip, "_target_entity_ids": ("light.one", "light.two"), "_target_index": 1},
            0,
        )

        self.assertEqual(clip["options"]["speed"], 1.0)
        self.assertEqual(clip["options"]["tempo_bpm"], 120.0)
        self.assertNotEqual(first.color, second.color)
        beat_start = effect.render(
            {
                **clip,
                "_target_entity_ids": ("light.one",),
                "_target_index": 0,
            },
            0,
            {"bass": 0.0, "mid": 0.0, "treble": 0.0, "rms": 0.0, "beat_phase": 0.75},
        )
        self.assertEqual(beat_start.color, (53, 215, 197))
        invalid = {
            **raw,
            "tracks": [
                {
                    **raw["tracks"][0],
                    "clips": [
                        {
                            **raw["tracks"][0]["clips"][0],
                            "options": {"speed": 10},
                        }
                    ],
                }
            ],
        }
        with self.assertRaisesRegex(ValueError, "speed"):
            validate_sequence(invalid, allowed_entity_ids=["light.one", "light.two"])
        invalid_boolean = {
            **raw,
            "tracks": [
                {
                    **raw["tracks"][0],
                    "clips": [
                        {
                            **raw["tracks"][0]["clips"][0],
                            "options": {"reverse": "yes"},
                        }
                    ],
                }
            ],
        }
        with self.assertRaisesRegex(ValueError, "boolean"):
            validate_sequence(
                invalid_boolean, allowed_entity_ids=["light.one", "light.two"]
            )
        invalid_tempo = {
            **raw,
            "tracks": [
                {
                    **raw["tracks"][0],
                    "clips": [
                        {
                            **raw["tracks"][0]["clips"][0],
                            "options": {"tempo_bpm": 241},
                        }
                    ],
                }
            ],
        }
        with self.assertRaisesRegex(ValueError, "tempo_bpm"):
            validate_sequence(
                invalid_tempo, allowed_entity_ids=["light.one", "light.two"]
            )

    def test_native_sequence_effect_sync_scales_brightness_with_audio(self):
        player = SequencePlayer(AsyncMock())
        frame = player._frame_for_step(
            {
                "kind": "native",
                "effect": "rainbow",
                "duration": 2,
                "color": [255, 0, 0],
                "brightness": 200,
            },
            {"bass": 0.5, "mid": 0.1, "treble": 0.3, "rms": 0.5},
            elapsed=1,
            sync_to_music=True,
        )

        self.assertEqual(frame.brightness, 120)
        self.assertNotEqual(frame.color, (255, 0, 0))

    def test_ledfx_sequence_step_uses_catalog_effect_and_configuration(self):
        sequence = validate_sequence(
            {
                "id": "ledfx_test",
                "name": "LedFx test",
                "repeat": False,
                "steps": [
                    {
                        "duration": 2,
                        "kind": "ledfx",
                        "effect": "spectrum",
                        "options": {"blur": 2},
                    }
                ],
            },
            allowed_ledfx_effects={"spectrum"},
        )
        frame = SequencePlayer(AsyncMock())._frame_for_step(
            sequence["steps"][0],
            {"bass": 0.0, "mid": 0.0, "treble": 0.0, "rms": 0.0},
        )

        self.assertEqual(
            frame,
            LightFrame(
                (255, 255, 255),
                255,
                effect="spectrum",
                effect_source="ledfx",
                effect_config={"blur": 2},
            ),
        )

    def test_ledfx_steps_require_catalog_effect_and_cannot_sync_to_music(self):
        sequence = {
            "id": "ledfx_test",
            "name": "LedFx test",
            "repeat": False,
            "steps": [
                {"duration": 2, "kind": "ledfx", "effect": "unknown_effect"}
            ],
        }

        with self.assertRaisesRegex(ValueError, "not available"):
            validate_sequence(sequence, allowed_ledfx_effects={"spectrum"})
        with self.assertRaisesRegex(ValueError, "do not support music"):
            validate_sequence(
                {
                    **sequence,
                    "steps": [
                        {
                            **sequence["steps"][0],
                            "effect": "spectrum",
                            "sync_to_music": True,
                        }
                    ],
                },
                allowed_ledfx_effects={"spectrum"},
            )


class SpectrumEngineTests(unittest.TestCase):
    def test_maps_audio_bands_to_color_and_level_to_brightness(self):
        engine = SpectrumEngine()
        engine.render({"bass": 0, "mid": 0.2, "treble": 0, "rms": 0})
        frame = engine.render(
            {"bass": 1, "mid": 0.5, "treble": 0.8, "rms": 0.4}
        )
        self.assertEqual(frame.color, (128, 77, 102))
        self.assertEqual(frame.brightness, 109)

    def test_silence_has_no_color_and_low_brightness(self):
        frame = SpectrumEngine().render(
            {"bass": 0, "mid": 0, "treble": 0, "rms": 0}
        )
        self.assertEqual(frame, LightFrame((0, 0, 0), 12))

    def test_selectable_builtin_engines_render_live_frames(self):
        features = {"bass": 0.5, "mid": 1, "treble": 0.25, "rms": 0.5}
        self.assertEqual(
            BandsEngine().render(features),
            LightFrame((128, 255, 64), 134),
        )
        self.assertEqual(
            VUMeterEngine().render(features),
            LightFrame((255, 255, 255), 134),
        )


class SequencePlayerTests(unittest.IsolatedAsyncioTestCase):
    async def test_timeline_interpolates_brightness_curve_during_playback(self):
        write_frame = AsyncMock()
        player = SequencePlayer(write_frame, min_step_interval=0.01)
        sequence = {
            "id": "fade",
            "name": "Fade",
            "repeat": False,
            "tracks": [
                {
                    "id": "light",
                    "name": "Light",
                    "entity_ids": ["light.one"],
                    "clips": [
                        {
                            "id": "clip",
                            "start": 0,
                            "duration": 0.25,
                            "kind": "color",
                            "color": [255, 0, 0],
                            "brightness": 200,
                            "brightness_curve": [
                                {"time": 0, "value": 0},
                                {"time": 1, "value": 1},
                            ],
                        }
                    ],
                }
            ],
        }

        await player.play(sequence, allowed_entity_ids=["light.one"])
        await player._task

        frames = [
            call.args[0]
            for call in write_frame.await_args_list
            if call.args[0].is_on
        ]
        self.assertGreaterEqual(len(frames), 2)
        self.assertEqual(frames[0].brightness, 0)
        self.assertGreater(frames[-1].brightness, frames[0].brightness)
        self.assertLessEqual(frames[-1].brightness, 200)

    async def test_timeline_writes_independent_on_and_off_clips_to_targets(self):
        write_frame = AsyncMock()
        player = SequencePlayer(write_frame, min_step_interval=0.01)
        sequence = {
            "id": "parallel",
            "name": "Parallel",
            "repeat": False,
            "tracks": [
                {
                    "id": "lamp",
                    "name": "Lamp",
                    "entity_ids": ["light.one"],
                    "clips": [
                        {
                            "id": "on",
                            "start": 0,
                            "duration": 0.2,
                            "kind": "on",
                            "color": [255, 0, 0],
                            "brightness": 120,
                        }
                    ],
                },
                {
                    "id": "group",
                    "name": "Group",
                    "entity_ids": ["light.two"],
                    "clips": [
                        {
                            "id": "off",
                            "start": 0,
                            "duration": 0.2,
                            "kind": "off",
                        }
                    ],
                },
            ],
        }

        await player.play(
            sequence,
            allowed_entity_ids=["light.one", "light.two"],
            home_assistant_effects_by_entity={},
        )
        await asyncio.sleep(0.35)

        frames = [call.args[0] for call in write_frame.await_args_list]
        self.assertTrue(any(frame.entity_ids == ("light.one",) and frame.is_on for frame in frames))
        self.assertTrue(any(frame.entity_ids == ("light.two",) and not frame.is_on for frame in frames))
        self.assertFalse(player.is_playing)

    async def test_applies_clip_transition_only_on_entry(self):
        write_frame = AsyncMock()
        player = SequencePlayer(write_frame, min_step_interval=0.01)
        sequence = {
            "id": "fade",
            "name": "Fade",
            "repeat": False,
            "tracks": [
                {
                    "id": "light",
                    "name": "Light",
                    "entity_ids": ["light.one"],
                    "clips": [
                        {
                            "id": "fade_in",
                            "start": 0,
                            "duration": 0.2,
                            "kind": "color",
                            "color": [255, 0, 0],
                            "brightness": 255,
                            "transition": 0.5,
                        }
                    ],
                }
            ],
        }

        await player.play(
            sequence,
            allowed_entity_ids=["light.one"],
            home_assistant_effects_by_entity={},
        )
        await asyncio.sleep(0.35)

        frames = [call.args[0] for call in write_frame.await_args_list]
        self.assertEqual(
            [frame.transition for frame in frames if frame.transition is not None],
            [0.5],
        )

    async def test_play_and_stop_cancel_playback(self):
        frames = []

        async def write_frame(frame):
            frames.append(frame)

        player = SequencePlayer(write_frame)
        sequence = {
            "id": "test",
            "name": "Test",
            "repeat": True,
            "steps": [{"duration": 1, "color": [5, 6, 7], "brightness": 80}],
        }
        await player.play(sequence)
        await asyncio.sleep(0)
        await player.stop()

        self.assertEqual(frames[0], LightFrame((5, 6, 7), 80))
        self.assertIsNone(frames[-1])

    async def test_short_steps_respect_output_minimum_interval(self):
        frames = []
        delays = []

        async def write_frame(frame):
            frames.append(frame)

        async def record_sleep(delay):
            delays.append(delay)

        player = SequencePlayer(write_frame, min_step_interval=0.1)
        sequence = {
            "id": "test",
            "name": "Test",
            "repeat": False,
            "steps": [{"duration": 0.05, "color": [5, 6, 7], "brightness": 80}],
        }

        with patch("custom_components.homeassistant_fx.core.asyncio.sleep", record_sleep):
            await player._run(sequence)

        self.assertEqual(frames, [LightFrame((5, 6, 7), 80)])
        self.assertEqual(delays, [0.1])

    async def test_service_audio_input_forwards_frames_and_requires_start(self):
        received = []

        async def receive(features):
            received.append(features)

        audio_input = ServiceAudioInput()
        with self.assertRaisesRegex(RuntimeError, "not started"):
            await audio_input.async_push({"bass": 0.1})
        await audio_input.async_start(receive)
        frame = {"bass": 0.1, "mid": 0.2, "treble": 0.3, "rms": 0.4}
        await audio_input.async_push(frame)
        await audio_input.async_stop()

        self.assertEqual(received, [frame])


class MultiLightTimelineTests(unittest.IsolatedAsyncioTestCase):
    async def test_yaml_gradient_emits_different_colors_per_target_light(self):
        frames = []

        async def write_frame(frame):
            frames.append(frame)

        sequence = {
            "id": "gradient_timeline",
            "name": "Gradient timeline",
            "repeat": False,
            "tracks": [
                {
                    "id": "room",
                    "name": "Room",
                    "entity_ids": ["light.one", "light.two", "light.three"],
                    "clips": [
                        {
                            "id": "gradient",
                            "start": 0,
                            "duration": 0.3,
                            "kind": "plugin",
                            "plugin_id": "multi_gradient",
                            "color": [0, 0, 0],
                            "brightness": 200,
                        }
                    ],
                }
            ],
        }
        player = SequencePlayer(write_frame)
        await player.play(
            sequence,
            allowed_entity_ids=["light.one", "light.two", "light.three"],
        )
        await player._task

        colors_by_light = {
            frame.entity_ids[0]: frame.color
            for frame in frames
            if frame.is_on and frame.entity_ids
        }
        self.assertEqual(colors_by_light["light.one"], (0, 0, 0))
        self.assertEqual(colors_by_light["light.three"], (53, 215, 197))
        self.assertNotEqual(
            colors_by_light["light.one"],
            colors_by_light["light.two"],
        )


class AutomaticAudioFrameTests(unittest.IsolatedAsyncioTestCase):
    async def test_auto_mode_uses_external_frames_only_while_player_is_playing(self):
        frame = LightFrame((10, 20, 30), 100)
        written_frames = []
        stop_calls = []
        rendered_features = []
        player_state = SimpleNamespace(state="playing")

        class FakeStates:
            def get(self, entity_id):
                self.entity_id = entity_id
                return player_state

        class FakeOutput:
            async def async_write(self, output_frame):
                written_frames.append(output_frame)

        class FakePlayer:
            is_playing = False

            async def stop(self, turn_lights_off=True):
                stop_calls.append(turn_lights_off)

        class FakeEngine:
            def render(self, features):
                rendered_features.append(features)
                return frame

        controller: Any = HomeAssistantFX.__new__(HomeAssistantFX)
        controller.mode = MODE_AUTO
        controller.hass = SimpleNamespace(states=FakeStates())
        controller.entry = SimpleNamespace(
            data={CONF_MEDIA_PLAYER: "media_player.spotify", CONF_AUTO_PLAY: True}
        )
        controller.ledfx_client = None
        controller.wled_output = None
        controller.player = FakePlayer()
        controller.engine = FakeEngine()
        controller.output = FakeOutput()
        controller._audio_live_active = False
        controller._last_live_frame = 0.0
        controller._min_live_frame_interval = 0.0

        features = {"bass": 0.8, "mid": 0.4, "treble": 0.2, "rms": 0.6}
        await controller.async_process_audio_frame(features)
        await controller.async_process_audio_frame(features)

        self.assertEqual(written_frames, [frame, frame])
        self.assertEqual(stop_calls, [False])
        self.assertEqual(
            controller.hass.states.entity_id, "media_player.spotify"
        )
        self.assertEqual(rendered_features, [features, features])

        player_state.state = "paused"
        await controller.async_process_audio_frame(features)
        self.assertEqual(written_frames, [frame, frame])


if __name__ == "__main__":
    unittest.main()
