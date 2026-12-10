"""Home Assistant-independent sequencing and effect primitives."""

# SPDX-License-Identifier: GPL-3.0-only

from __future__ import annotations

import asyncio
import logging
from collections import deque
from collections.abc import Awaitable, Callable, Collection, Mapping
from dataclasses import dataclass, replace
from math import isfinite
from statistics import median
from time import monotonic
from typing import Any, Generic, Protocol, TypeVar

_LOGGER = logging.getLogger(__name__)
T = TypeVar("T")
PluginFactory = Callable[..., T]


class AudioInput(Protocol):
    """Source that forwards normalized audio features to an async callback."""

    async def async_start(
        self, on_frame: Callable[[Mapping[str, float]], Awaitable[None]]
    ) -> None: ...

    async def async_stop(self) -> None: ...

    async def async_push(self, features: Mapping[str, Any]) -> None: ...


class EffectEngine(Protocol):
    """Transform normalized audio features into a light frame."""

    def render(self, features: Mapping[str, float]) -> LightFrame: ...


class SequenceEffectBridge(Protocol):
    """Plugin bridge that renders a timeline effect through the shared frame API."""

    label: str
    source: str
    supports_music_sync: bool

    def render(
        self,
        step: Mapping[str, Any],
        elapsed: float,
        features: Mapping[str, float] | None = None,
    ) -> LightFrame: ...


class EffectOutputBridge(Protocol):
    """Device bridge that applies a provider-specific effect command."""

    async def async_write_effect(self, frame: LightFrame) -> None: ...

    async def async_clear_effect(self) -> None: ...


class AmbienceGenerator(Protocol):
    """Create a validated lighting sequence from a natural-language request."""

    async def async_generate(
        self,
        prompt: str,
        sequence_id: str,
        agent_id: str,
        context: Any,
    ) -> dict[str, Any]: ...


class LightOutput(Protocol):
    """Output adapter that writes a frame to one or more lights."""

    @property
    def min_frame_interval(self) -> float: ...

    @property
    def available_effects(self) -> tuple[str, ...]: ...

    async def async_write(self, frame: LightFrame | None) -> None: ...


NATIVE_SEQUENCE_EFFECTS: dict[str, str] = {}


def register_native_sequence_effect(
    name: str, label: str, factory: PluginFactory[SequenceEffectBridge]
) -> None:
    """Register a native timeline effect plugin and its sequencer label."""
    plugin = factory()
    if plugin.source != "native":
        raise ValueError("Native sequence effect plugins must use source 'native'")
    if not label.strip():
        raise ValueError("Sequence effect label must not be empty")
    register_sequence_effect(name, factory)
    NATIVE_SEQUENCE_EFFECTS[name] = label.strip()


DEFAULT_SEQUENCES: tuple[dict[str, Any], ...] = (
    {
        "id": "ambient",
        "name": "Ambient",
        "repeat": True,
        "steps": [
            {"duration": 8, "color": [255, 110, 45], "brightness": 110},
            {"duration": 8, "color": [255, 185, 90], "brightness": 180},
            {"duration": 8, "color": [100, 45, 180], "brightness": 90},
        ],
    },
    {
        "id": "energy",
        "name": "Energy",
        "repeat": True,
        "steps": [
            {"duration": 0.6, "color": [255, 20, 25], "brightness": 255},
            {"duration": 0.6, "color": [20, 80, 255], "brightness": 200},
            {"duration": 0.6, "color": [255, 160, 10], "brightness": 255},
        ],
    },
)


class PluginRegistry(Generic[T]):
    """Named factory registry shared by audio, effect, and output plugins."""

    def __init__(self) -> None:
        self._factories: dict[str, PluginFactory[T]] = {}

    def register(self, name: str, factory: PluginFactory[T]) -> None:
        if not name or name in self._factories:
            raise ValueError(f"Plugin name is empty or already registered: {name!r}")
        self._factories[name] = factory

    def create(self, name: str, **kwargs: Any) -> T:
        try:
            factory = self._factories[name]
        except KeyError as err:
            raise ValueError(f"Unknown plugin: {name}") from err
        return factory(**kwargs)

    @property
    def names(self) -> tuple[str, ...]:
        return tuple(self._factories)


AUDIO_INPUTS: PluginRegistry[AudioInput] = PluginRegistry()
AMBIENCE_GENERATORS: PluginRegistry[AmbienceGenerator] = PluginRegistry()
EFFECT_ENGINES: PluginRegistry[EffectEngine] = PluginRegistry()
SEQUENCE_EFFECTS: PluginRegistry[SequenceEffectBridge] = PluginRegistry()
EFFECT_OUTPUT_BRIDGES: PluginRegistry[EffectOutputBridge] = PluginRegistry()
LIGHT_OUTPUTS: PluginRegistry[LightOutput] = PluginRegistry()


@dataclass(frozen=True)
class LightFrame:
    """A normalized color and brightness to send to target lights."""

    color: tuple[int, int, int]
    brightness: int
    effect: str | None = None
    effect_source: str | None = None
    effect_config: Mapping[str, Any] | None = None
    entity_ids: tuple[str, ...] | None = None
    is_on: bool = True
    transition: float | None = None


def _validate_brightness_curve(raw_curve: Any, step_index: int) -> list[dict[str, float]]:
    if not isinstance(raw_curve, list) or not 2 <= len(raw_curve) <= 64:
        raise ValueError(
            f"Step {step_index} brightness curve must contain between 2 and 64 points"
        )

    curve: list[dict[str, float]] = []
    previous_time = -1.0
    for point_index, point in enumerate(raw_curve):
        if not isinstance(point, Mapping):
            raise ValueError(
                f"Step {step_index} brightness curve point {point_index} must be an object"
            )
        time = point.get("time")
        value = point.get("value")
        if (
            isinstance(time, bool)
            or not isinstance(time, (int, float))
            or not isfinite(time)
            or not 0 <= time <= 1
        ):
            raise ValueError(
                f"Step {step_index} brightness curve times must be from 0 to 1"
            )
        if (
            isinstance(value, bool)
            or not isinstance(value, (int, float))
            or not isfinite(value)
            or not 0 <= value <= 1
        ):
            raise ValueError(
                f"Step {step_index} brightness curve values must be from 0 to 1"
            )
        if time <= previous_time:
            raise ValueError(
                f"Step {step_index} brightness curve times must be strictly increasing"
            )
        previous_time = float(time)
        curve.append({"time": float(time), "value": float(value)})

    if curve[0]["time"] != 0 or curve[-1]["time"] != 1:
        raise ValueError(
            f"Step {step_index} brightness curve must start at 0 and end at 1"
        )
    return curve


def _apply_brightness_curve(
    frame: LightFrame, step: Mapping[str, Any], elapsed: float
) -> LightFrame:
    curve = step.get("brightness_curve")
    if not curve:
        return frame

    position = min(1.0, max(0.0, elapsed / step["duration"]))
    for left, right in zip(curve, curve[1:]):
        if position <= right["time"]:
            fraction = (position - left["time"]) / (right["time"] - left["time"])
            value = left["value"] + (right["value"] - left["value"]) * fraction
            return replace(frame, brightness=round(frame.brightness * value))
    return replace(frame, brightness=round(frame.brightness * curve[-1]["value"]))


def register_sequence_effect(
    name: str, factory: PluginFactory[SequenceEffectBridge]
) -> None:
    """Register a timeline effect plugin that renders through LightFrame."""
    plugin = factory()
    if not isinstance(plugin.label, str) or not plugin.label.strip():
        raise ValueError("Sequence effect plugins must provide a non-empty label")
    if not isinstance(plugin.source, str) or not plugin.source.strip():
        raise ValueError("Sequence effect plugins must provide a non-empty source")
    if type(plugin.supports_music_sync) is not bool:
        raise ValueError("Sequence effect plugins must declare music-sync support")
    SEQUENCE_EFFECTS.register(name, factory)


def register_effect_output_bridge(
    name: str, factory: PluginFactory[EffectOutputBridge]
) -> None:
    """Register a device bridge for provider-specific effect commands."""
    EFFECT_OUTPUT_BRIDGES.register(name, factory)


def sequence_effect_catalog() -> list[dict[str, Any]]:
    """Return registered effect plugins for the sequencer and AI."""
    catalog = []
    for effect_id in SEQUENCE_EFFECTS.names:
        if effect_id == "home_assistant":
            continue
        plugin = SEQUENCE_EFFECTS.create(effect_id)
        catalog.append(
            {
                "id": effect_id,
                "label": plugin.label,
                "label_fr": getattr(plugin, "label_fr", plugin.label),
                "source": plugin.source,
                "supports_music_sync": plugin.supports_music_sync,
                "options": list(getattr(plugin, "option_schema", ())),
            }
        )
    return catalog


def _validate_plugin_options(
    plugin_id: str,
    plugin: SequenceEffectBridge,
    options: Mapping[str, Any],
    step_index: int,
) -> dict[str, Any]:
    """Validate declarative plugin options while preserving custom plugin data."""
    schema = getattr(plugin, "option_schema", ())
    if not schema:
        return dict(options)

    normalized: dict[str, Any] = {}
    allowed_ids = set()
    for field in schema:
        option_id = field["id"]
        allowed_ids.add(option_id)
        value = options.get(option_id, field["default"])
        if field["type"] == "color":
            color = value[1:] if isinstance(value, str) and value.startswith("#") else value
            if (
                not isinstance(color, str)
                or len(color) != 6
                or any(channel not in "0123456789abcdefABCDEF" for channel in color)
            ):
                raise ValueError(
                    f"Step {step_index} plugin {plugin_id!r} option "
                    f"{option_id!r} must be a six-digit hex color"
                )
            normalized[option_id] = f"#{color.lower()}"
        elif field["type"] == "boolean":
            if type(value) is not bool:
                raise ValueError(
                    f"Step {step_index} plugin {plugin_id!r} option "
                    f"{option_id!r} must be a boolean"
                )
            normalized[option_id] = value
        else:
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not isfinite(value)
                or not field["min"] <= value <= field["max"]
            ):
                raise ValueError(
                    f"Step {step_index} plugin {plugin_id!r} option "
                    f"{option_id!r} must be between {field['min']} and {field['max']}"
                )
            normalized[option_id] = float(value)

    unknown_ids = set(options) - allowed_ids
    if unknown_ids:
        raise ValueError(
            f"Step {step_index} plugin {plugin_id!r} has unknown options: "
            f"{', '.join(sorted(unknown_ids))}"
        )
    return normalized


def validate_sequence(
    raw: Mapping[str, Any],
    allowed_home_assistant_effects: Collection[str] | None = None,
    allowed_ledfx_effects: Collection[str] | None = None,
    allowed_entity_ids: Collection[str] | None = None,
    home_assistant_effects_by_entity: Mapping[str, Collection[str]] | None = None,
) -> dict[str, Any]:
    """Validate and normalize a sequence payload."""
    if not isinstance(raw, Mapping):
        raise ValueError("Sequence must be an object")

    sequence_id = raw.get("id")
    name = raw.get("name")
    if not isinstance(sequence_id, str) or not sequence_id.strip():
        raise ValueError("Sequence id must be a non-empty string")
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Sequence name must be a non-empty string")
    repeat = raw.get("repeat", False)
    if type(repeat) is not bool:
        raise ValueError("Sequence repeat must be a boolean")

    tracks = raw.get("tracks")
    if tracks is not None:
        if raw.get("steps") not in (None, []):
            raise ValueError("A sequence cannot contain both tracks and steps")
        return _validate_timeline_sequence(
            sequence_id,
            name,
            repeat,
            tracks,
            allowed_home_assistant_effects,
            allowed_ledfx_effects,
            allowed_entity_ids,
            home_assistant_effects_by_entity,
        )

    steps = raw.get("steps")
    if not isinstance(steps, list) or not 1 <= len(steps) <= 256:
        raise ValueError("Sequence must contain between 1 and 256 steps")

    normalized_steps = []
    for index, step in enumerate(steps):
        if not isinstance(step, Mapping):
            raise ValueError(f"Step {index} must be an object")
        duration = step.get("duration")
        if (
            isinstance(duration, bool)
            or not isinstance(duration, (int, float))
            or not 0.05 <= duration <= 3600
        ):
            raise ValueError(
                f"Step {index} duration must be between 0.05 and 3600 seconds"
            )
        kind = step.get("kind", "color")
        if kind not in (
            "color",
            "on",
            "off",
            "native",
            "home_assistant",
            "plugin",
            "ledfx",
        ):
            raise ValueError(f"Step {index} has an unsupported kind")

        brightness = step.get("brightness", 255)
        if type(brightness) is not int or not 0 <= brightness <= 255:
            raise ValueError(f"Step {index} brightness must be an integer from 0 to 255")

        normalized_step: dict[str, Any] = {
            "duration": float(duration),
            "brightness": brightness,
        }
        transition = step.get("transition")
        if transition is not None:
            if (
                isinstance(transition, bool)
                or not isinstance(transition, (int, float))
                or not 0 <= transition <= 3600
            ):
                raise ValueError(
                    f"Step {index} transition must be from 0 to 3600 seconds"
                )
            normalized_step["transition"] = float(transition)
        sync_to_music = step.get("sync_to_music", False)
        if type(sync_to_music) is not bool:
            raise ValueError(f"Step {index} sync_to_music must be a boolean")
        if sync_to_music:
            normalized_step["sync_to_music"] = True
        if kind == "off":
            normalized_step.update(kind=kind)
        elif kind == "home_assistant":
            effect = step.get("effect")
            if not isinstance(effect, str) or not effect.strip():
                raise ValueError(f"Step {index} must name a Home Assistant effect")
            effect = effect.strip()
            if (
                allowed_home_assistant_effects is not None
                and effect not in allowed_home_assistant_effects
            ):
                raise ValueError(
                    f"Step {index} Home Assistant effect {effect!r} is not available"
                )
            normalized_step.update(kind=kind, effect=effect)
        elif kind == "plugin":
            plugin_id = step.get("plugin_id")
            if (
                not isinstance(plugin_id, str)
                or plugin_id not in SEQUENCE_EFFECTS.names
                or plugin_id == "home_assistant"
            ):
                raise ValueError(f"Step {index} has an unsupported effect plugin")
            plugin = SEQUENCE_EFFECTS.create(plugin_id)
            if sync_to_music and not plugin.supports_music_sync:
                raise ValueError(
                    f"Step {index} effect plugin does not support music sync"
                )
            options = step.get("options", {})
            if not isinstance(options, Mapping):
                raise ValueError(f"Step {index} plugin options must be an object")
            normalized_step.update(kind=kind, plugin_id=plugin_id)
            normalized_options = _validate_plugin_options(
                plugin_id, plugin, options, index
            )
            color = step.get("color", [255, 255, 255])
            if (
                not isinstance(color, (list, tuple))
                or len(color) != 3
                or any(
                    type(channel) is not int or not 0 <= channel <= 255
                    for channel in color
                )
            ):
                raise ValueError(
                    f"Step {index} color must contain three integers from 0 to 255"
                )
            normalized_step["color"] = list(color)
            if normalized_options:
                normalized_step["options"] = normalized_options
        elif kind == "ledfx":
            if transition is not None:
                raise ValueError(
                    f"Step {index} LedFx transition must be configured in effect options"
                )
            effect = step.get("effect")
            if not isinstance(effect, str) or not effect.strip():
                raise ValueError(f"Step {index} must name a LedFx effect")
            effect = effect.strip()
            if (
                allowed_ledfx_effects is not None
                and effect not in allowed_ledfx_effects
            ):
                raise ValueError(
                    f"Step {index} LedFx effect {effect!r} is not available"
                )
            if sync_to_music:
                raise ValueError("LedFx effects do not support music synchronization")
            options = step.get("options", {})
            if not isinstance(options, Mapping):
                raise ValueError(f"Step {index} LedFx effect options must be an object")
            normalized_step.update(kind=kind, effect=effect)
            if options:
                normalized_step["options"] = dict(options)
        else:
            color = step.get("color", [255, 255, 255])
            if (
                not isinstance(color, (list, tuple))
                or len(color) != 3
                or any(
                    type(channel) is not int or not 0 <= channel <= 255
                    for channel in color
                )
            ):
                raise ValueError(
                    f"Step {index} color must contain three integers from 0 to 255"
                )
            normalized_step["color"] = list(color)
            if kind == "on":
                normalized_step["kind"] = kind
            if kind == "native":
                effect = step.get("effect")
                if not isinstance(effect, str) or effect not in NATIVE_SEQUENCE_EFFECTS:
                    raise ValueError(f"Step {index} has an unsupported native effect")
                plugin = SEQUENCE_EFFECTS.create(effect)
                if sync_to_music and not plugin.supports_music_sync:
                    raise ValueError(
                        f"Step {index} native effect does not support music sync"
                    )
                normalized_step.update(kind=kind, effect=effect)
        if "brightness_curve" in step:
            if kind in ("off", "ledfx"):
                raise ValueError(
                    f"Step {index} brightness curves are not supported for {kind} clips"
                )
            normalized_step["brightness_curve"] = _validate_brightness_curve(
                step["brightness_curve"], index
            )
        normalized_steps.append(normalized_step)

    return {
        "id": sequence_id.strip(),
        "name": name.strip(),
        "repeat": repeat,
        "steps": normalized_steps,
    }


def _validate_timeline_sequence(
    sequence_id: str,
    name: str,
    repeat: bool,
    raw_tracks: Any,
    allowed_home_assistant_effects: Collection[str] | None,
    allowed_ledfx_effects: Collection[str] | None,
    allowed_entity_ids: Collection[str] | None,
    home_assistant_effects_by_entity: Mapping[str, Collection[str]] | None,
) -> dict[str, Any]:
    if not isinstance(raw_tracks, list) or not 1 <= len(raw_tracks) <= 64:
        raise ValueError("A timeline must contain between 1 and 64 tracks")

    allowed_entities = (
        set(allowed_entity_ids) if allowed_entity_ids is not None else None
    )
    normalized_tracks = []
    seen_track_ids: set[str] = set()
    total_clips = 0
    for track_index, track in enumerate(raw_tracks):
        if not isinstance(track, Mapping):
            raise ValueError(f"Track {track_index} must be an object")
        track_id = track.get("id")
        track_name = track.get("name")
        entity_ids = track.get("entity_ids")
        clips = track.get("clips")
        if not isinstance(track_id, str) or not track_id.strip():
            raise ValueError(f"Track {track_index} must have a non-empty id")
        track_id = track_id.strip()
        if track_id in seen_track_ids:
            raise ValueError(f"Track id {track_id!r} is duplicated")
        seen_track_ids.add(track_id)
        if not isinstance(track_name, str) or not track_name.strip():
            raise ValueError(f"Track {track_index} must have a non-empty name")
        if (
            not isinstance(entity_ids, list)
            or not entity_ids
            or any(
                not isinstance(entity_id, str) or not entity_id.strip()
                for entity_id in entity_ids
            )
        ):
            raise ValueError(f"Track {track_index} must target one or more lights")
        entity_ids = list(dict.fromkeys(entity_id.strip() for entity_id in entity_ids))
        if allowed_entities is not None and not set(entity_ids) <= allowed_entities:
            raise ValueError(f"Track {track_index} targets an unconfigured light")
        if not isinstance(clips, list) or not 1 <= len(clips) <= 256:
            raise ValueError(f"Track {track_index} must contain between 1 and 256 clips")
        total_clips += len(clips)
        if total_clips > 512:
            raise ValueError("A timeline cannot contain more than 512 clips")

        track_effects = allowed_home_assistant_effects
        if home_assistant_effects_by_entity is not None:
            effect_sets = [
                set(home_assistant_effects_by_entity.get(entity_id, ()))
                for entity_id in entity_ids
            ]
            track_effects = (
                set.intersection(*effect_sets) if effect_sets else set()
            )

        normalized_clips = []
        seen_clip_ids: set[str] = set()
        for clip_index, clip in enumerate(clips):
            if not isinstance(clip, Mapping):
                raise ValueError(f"Clip {clip_index} in track {track_id!r} must be an object")
            start = clip.get("start")
            if (
                isinstance(start, bool)
                or not isinstance(start, (int, float))
                or not 0 <= start <= 3600
            ):
                raise ValueError(
                    f"Clip {clip_index} in track {track_id!r} start must be from 0 to 3600 seconds"
                )
            clip_id = clip.get("id", f"{track_id}_clip_{clip_index + 1}")
            if not isinstance(clip_id, str) or not clip_id.strip():
                raise ValueError(f"Clip {clip_index} in track {track_id!r} must have an id")
            clip_id = clip_id.strip()
            if clip_id in seen_clip_ids:
                raise ValueError(f"Clip id {clip_id!r} is duplicated in track {track_id!r}")
            seen_clip_ids.add(clip_id)

            validated = validate_sequence(
                {
                    "id": f"{sequence_id}_{track_id}_{clip_index}",
                    "name": name,
                    "repeat": False,
                    "steps": [{key: value for key, value in clip.items() if key != "start"}],
                },
                allowed_home_assistant_effects=track_effects,
                allowed_ledfx_effects=allowed_ledfx_effects,
            )["steps"][0]
            if start + validated["duration"] > 3600:
                raise ValueError(
                    f"Clip {clip_id!r} in track {track_id!r} ends after 3600 seconds"
                )
            normalized_clips.append(
                {**validated, "id": clip_id, "start": float(start)}
            )

        normalized_tracks.append(
            {
                "id": track_id,
                "name": track_name.strip(),
                "entity_ids": entity_ids,
                "clips": normalized_clips,
            }
        )

    ledfx_tracks = [
        track
        for track in normalized_tracks
        if any(clip.get("kind") == "ledfx" for clip in track["clips"])
    ]
    if ledfx_tracks and (
        len(normalized_tracks) != 1
        or (
            allowed_entities is not None
            and set(ledfx_tracks[0]["entity_ids"]) != allowed_entities
        )
    ):
        raise ValueError(
            "LedFx timeline clips must use one track targeting all configured lights"
        )

    return {
        "id": sequence_id.strip(),
        "name": name.strip(),
        "repeat": repeat,
        "tracks": normalized_tracks,
    }


class MusicTempoTracker:
    """Estimate beat tempo and phase from rising bass transients."""

    _LOW_THRESHOLD = 0.3
    _HIGH_THRESHOLD = 0.6
    _MIN_INTERVAL = 0.25
    _MAX_INTERVAL = 2.0
    _MIN_INTERVALS = 3

    def __init__(self) -> None:
        self._intervals: deque[float] = deque(maxlen=8)
        self._last_beat: float | None = None
        self._armed = True

    def reset(self) -> None:
        self._intervals.clear()
        self._last_beat = None
        self._armed = True

    def update(self, bass: float, now: float) -> dict[str, float]:
        if bass <= self._LOW_THRESHOLD:
            self._armed = True
        elif self._armed and bass >= self._HIGH_THRESHOLD:
            self._armed = False
            if self._last_beat is None:
                self._last_beat = now
            else:
                interval = now - self._last_beat
                if interval >= self._MIN_INTERVAL:
                    if interval > self._MAX_INTERVAL:
                        self._intervals.clear()
                    else:
                        self._intervals.append(interval)
                    self._last_beat = now

        if not self._intervals or self._last_beat is None:
            return {}

        beat_interval = median(self._intervals)
        if now - self._last_beat > max(2.5, beat_interval * 2.5):
            self.reset()
            return {}
        if len(self._intervals) < self._MIN_INTERVALS:
            return {}

        return {
            "bpm": round(60 / beat_interval, 1),
            "beat_phase": ((now - self._last_beat) / beat_interval) % 1,
        }


def validate_audio_features(raw: Mapping[str, Any]) -> dict[str, float]:
    """Validate normalized audio feature values."""
    normalized: dict[str, float] = {}
    for key in ("bass", "mid", "treble", "rms"):
        value = raw.get(key)
        if (
            isinstance(value, bool)
            or not isinstance(value, (int, float))
            or not 0 <= value <= 1
        ):
            raise ValueError(f"Audio feature {key!r} must be a number from 0 to 1")
        normalized[key] = float(value)
    return normalized


class SequencePlayer:
    """Play validated sequence steps through an asynchronous frame writer."""

    def __init__(
        self,
        write_frame: Callable[[LightFrame | None], Awaitable[None]],
        on_error: Callable[[Exception], None] | None = None,
        min_step_interval: float = 0.0,
    ) -> None:
        if min_step_interval < 0:
            raise ValueError("Minimum step interval must not be negative")
        self._write_frame = write_frame
        self._on_error = on_error or self._log_error
        self._min_step_interval = min_step_interval
        self._task: asyncio.Task[None] | None = None
        self._tempo_tracker = MusicTempoTracker()
        self._audio_features = {"bass": 0.0, "mid": 0.0, "treble": 0.0, "rms": 0.0}

    @property
    def is_playing(self) -> bool:
        """Return whether a sequence task is currently active."""
        return self._task is not None and not self._task.done()

    async def play(
        self,
        raw_sequence: Mapping[str, Any],
        allowed_ledfx_effects: Collection[str] | None = None,
        allowed_entity_ids: Collection[str] | None = None,
        home_assistant_effects_by_entity: Mapping[
            str, Collection[str]
        ] | None = None,
    ) -> None:
        sequence = validate_sequence(
            raw_sequence,
            allowed_ledfx_effects=allowed_ledfx_effects,
            allowed_entity_ids=allowed_entity_ids,
            home_assistant_effects_by_entity=home_assistant_effects_by_entity,
        )
        await self.stop(turn_lights_off=False)
        self._task = asyncio.create_task(self._run(sequence))
        self._task.add_done_callback(self._handle_task_result)

    async def stop(self, turn_lights_off: bool = True) -> None:
        task, self._task = self._task, None
        if task is not None and not task.done():
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass
        self._audio_features = {
            "bass": 0.0,
            "mid": 0.0,
            "treble": 0.0,
            "rms": 0.0,
        }
        self._tempo_tracker.reset()
        if turn_lights_off:
            await self._write_frame(None)

    def set_audio_features(self, features: Mapping[str, float]) -> None:
        """Update the audio values used by music-synchronized sequence steps."""
        self._audio_features = validate_audio_features(features)
        self._audio_features.update(
            self._tempo_tracker.update(self._audio_features["bass"], monotonic())
        )

    @property
    def detected_bpm(self) -> float | None:
        """Return the current detected tempo while synchronized audio is active."""
        return self._audio_features.get("bpm") if self.is_playing else None

    async def _run(self, sequence: Mapping[str, Any]) -> None:
        if "tracks" in sequence:
            await self._run_timeline(sequence)
            return
        while True:
            for step in sequence["steps"]:
                if step.get("sync_to_music", False):
                    await self._run_synchronized_step(step)
                else:
                    await self._run_unsynchronized_step(step)
            if not sequence["repeat"]:
                return

    async def _run_timeline(self, sequence: Mapping[str, Any]) -> None:
        tracks = sequence["tracks"]
        timeline_length = max(
            clip["start"] + clip["duration"]
            for track in tracks
            for clip in track["clips"]
        )
        entity_ids = tuple(
            sorted(
                {
                    entity_id
                    for track in tracks
                    for entity_id in track["entity_ids"]
                }
            )
        )
        loop = asyncio.get_running_loop()
        interval = max(self._min_step_interval, 0.1)
        started = loop.time()
        previous_frames: dict[str, LightFrame] = {}
        active_clips: dict[str, int | None] = {}

        while True:
            elapsed = loop.time() - started
            if elapsed >= timeline_length:
                if not sequence["repeat"]:
                    for entity_id in entity_ids:
                        await self._write_frame(
                            LightFrame(
                                (0, 0, 0),
                                0,
                                entity_ids=(entity_id,),
                                is_on=False,
                            )
                        )
                    return
                started += timeline_length
                elapsed = loop.time() - started

            for entity_id in entity_ids:
                selected = _timeline_track_clip_for_entity(
                    tracks, entity_id, elapsed
                )
                track = selected[0] if selected is not None else None
                clip = selected[1] if selected is not None else None
                clip_kind = clip.get("kind", "color") if clip is not None else None
                if clip is None or clip_kind == "off":
                    frame = LightFrame(
                        (0, 0, 0),
                        0,
                        entity_ids=(entity_id,),
                        is_on=False,
                        transition=(
                            clip.get("transition")
                            if clip is not None
                            and active_clips.get(entity_id) != id(clip)
                            else None
                        ),
                    )
                    animated = False
                    active_clips[entity_id] = id(clip) if clip is not None else None
                else:
                    is_new_clip = active_clips.get(entity_id) != id(clip)
                    render_step = dict(clip)
                    if track is not None:
                        render_step["_target_entity_ids"] = tuple(
                            track["entity_ids"]
                        )
                        render_step["_target_index"] = track["entity_ids"].index(
                            entity_id
                        )
                    frame = replace(
                        self._frame_for_step(
                            render_step,
                            self._audio_features,
                            elapsed - clip["start"],
                            bool(clip.get("sync_to_music")),
                            apply_transition=is_new_clip,
                        ),
                        entity_ids=(entity_id,),
                    )
                    active_clips[entity_id] = id(clip)
                    animated = (
                        clip_kind in ("native", "plugin")
                        or bool(clip.get("sync_to_music"))
                        or bool(clip.get("brightness_curve"))
                    )
                if animated or previous_frames.get(entity_id) != frame:
                    await self._write_frame(frame)
                    previous_frames[entity_id] = replace(frame, transition=None)

            await asyncio.sleep(interval)

    async def _run_unsynchronized_step(self, step: Mapping[str, Any]) -> None:
        if step.get("kind", "color") in ("native", "plugin") or step.get(
            "brightness_curve"
        ):
            await self._run_animated_step(step)
            return
        await self._write_frame(self._frame_for_step(step, self._audio_features))
        await asyncio.sleep(max(step["duration"], self._min_step_interval))

    async def _run_animated_step(self, step: Mapping[str, Any]) -> None:
        interval = max(self._min_step_interval, 0.1)
        loop = asyncio.get_running_loop()
        started = loop.time()
        duration = step["duration"]
        first_frame = True
        while (elapsed := loop.time() - started) < duration:
            await self._write_frame(
                self._frame_for_step(
                    step,
                    self._audio_features,
                    elapsed,
                    bool(step.get("sync_to_music")),
                    apply_transition=first_frame,
                )
            )
            first_frame = False
            await asyncio.sleep(min(interval, duration - elapsed))

    async def _run_synchronized_step(self, step: Mapping[str, Any]) -> None:
        interval = max(self._min_step_interval, 0.1)
        loop = asyncio.get_running_loop()
        started = loop.time()
        duration = step["duration"]
        first_frame = True
        while (elapsed := loop.time() - started) < duration:
            await self._write_frame(
                self._frame_for_step(
                    step,
                    self._audio_features,
                    elapsed,
                    True,
                    apply_transition=first_frame,
                )
            )
            first_frame = False
            remaining = duration - (loop.time() - started)
            if remaining > 0:
                await asyncio.sleep(min(interval, remaining))

    def _frame_for_step(
        self,
        step: Mapping[str, Any],
        features: Mapping[str, float],
        elapsed: float = 0.0,
        sync_to_music: bool = False,
        apply_transition: bool = True,
    ) -> LightFrame:
        frame = self._base_frame_for_step(
            step, features, elapsed, sync_to_music, apply_transition
        )
        return _apply_brightness_curve(frame, step, elapsed)

    def _base_frame_for_step(
        self,
        step: Mapping[str, Any],
        features: Mapping[str, float],
        elapsed: float = 0.0,
        sync_to_music: bool = False,
        apply_transition: bool = True,
    ) -> LightFrame:
        kind = step.get("kind", "color")
        transition = step.get("transition") if apply_transition else None
        if kind == "off":
            return LightFrame((0, 0, 0), 0, is_on=False, transition=transition)
        if kind == "ledfx":
            return LightFrame(
                (255, 255, 255),
                step["brightness"],
                step["effect"],
                "ledfx",
                step.get("options"),
            )
        if kind in ("native", "plugin"):
            effect_id = step["effect"] if kind == "native" else step["plugin_id"]
            effect_plugin = SEQUENCE_EFFECTS.create(effect_id)
            frame = effect_plugin.render(
                step,
                elapsed,
                features
                if sync_to_music and effect_plugin.supports_music_sync
                else None,
            )
            if transition is not None:
                frame = replace(frame, transition=transition)
            if sync_to_music:
                return _scale_frame_with_audio(frame, features)
            return frame
        brightness = step["brightness"]
        if sync_to_music:
            brightness = round(brightness * (0.2 + 0.8 * features["rms"]))
        if kind == "home_assistant":
            effect = step["effect"]
            ha_effect = SEQUENCE_EFFECTS.create("home_assistant", effect=effect)
            frame = ha_effect.render(step, elapsed, features if sync_to_music else None)
            if transition is not None:
                frame = replace(frame, transition=transition)
            if sync_to_music:
                return _scale_frame_with_audio(frame, features)
            return frame
        return LightFrame(
            tuple(step.get("color", (255, 255, 255))),
            brightness,
            transition=transition,
        )

    def _handle_task_result(self, task: asyncio.Task[None]) -> None:
        if task.cancelled():
            return
        error = task.exception()
        if error is not None:
            self._on_error(error)

    @staticmethod
    def _log_error(error: Exception) -> None:
        _LOGGER.error("Sequence playback failed", exc_info=error)


def _scale_frame_with_audio(
    frame: LightFrame, features: Mapping[str, float]
) -> LightFrame:
    """Apply a bounded RMS brightness response to an effect frame."""
    return LightFrame(
        frame.color,
        round(frame.brightness * (0.2 + 0.8 * features["rms"])),
        frame.effect,
        frame.effect_source,
        frame.effect_config,
        frame.entity_ids,
        frame.is_on,
        frame.transition,
    )


def _timeline_clip_for_entity(
    tracks: list[Mapping[str, Any]], entity_id: str, elapsed: float
) -> Mapping[str, Any] | None:
    selected = _timeline_track_clip_for_entity(tracks, entity_id, elapsed)
    return selected[1] if selected is not None else None


def _timeline_track_clip_for_entity(
    tracks: list[Mapping[str, Any]], entity_id: str, elapsed: float
) -> tuple[Mapping[str, Any], Mapping[str, Any]] | None:
    candidates = []
    for track_index, track in enumerate(tracks):
        if entity_id not in track["entity_ids"]:
            continue
        for clip_index, clip in enumerate(track["clips"]):
            if clip["start"] <= elapsed < clip["start"] + clip["duration"]:
                priority = (
                    -len(track["entity_ids"]),
                    clip["start"],
                    track_index,
                    clip_index,
                )
                candidates.append((priority, track, clip))
    if not candidates:
        return None
    _, track, clip = max(candidates, key=lambda item: item[0])
    return track, clip
