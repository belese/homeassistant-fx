"""Declarative multi-light sequence effects."""

from __future__ import annotations

from collections.abc import Mapping
from colorsys import hsv_to_rgb
from math import pi, sin
from pathlib import Path
import re
from typing import Any

import yaml

from ..core import LightFrame


class MultiLightEffect:
    """Render a color pattern across the ordered lights of a timeline track."""

    source = "yaml"

    def __init__(self, definition: Mapping[str, Any]) -> None:
        self.label = definition["label"]
        self.label_fr = definition["label_fr"]
        self.algorithm = definition["algorithm"]
        self.supports_music_sync = definition["supports_music_sync"]
        self.option_schema = tuple(definition["options"])

    def render(
        self,
        step: Mapping[str, Any],
        elapsed: float,
        features: Mapping[str, float] | None = None,
    ) -> LightFrame:
        primary = tuple(step["color"])
        options = step.get("options", {})
        secondary = _parse_color(options["end_color"])
        target_count = max(1, len(step.get("_target_entity_ids", ())))
        target_index = min(
            max(0, int(step.get("_target_index", 0))), target_count - 1
        )
        position = target_index / max(1, target_count - 1)
        if options.get("reverse", False):
            position = 1 - position

        if self.algorithm == "gradient":
            blend = min(1.0, position / float(options.get("spread", 1)))
        else:
            speed = float(options["speed"])
            waves = float(options["waves"])
            tempo = float(options.get("tempo_bpm", 120))
            beat_phase = features.get("beat_phase") if features is not None else None
            cycles = (
                float(beat_phase)
                if beat_phase is not None
                else elapsed * tempo / 60
            )
            phase = 2 * pi * (position * waves - cycles * speed)
            blend = (sin(phase) + 1) / 2

        color = tuple(
            round(start + (end - start) * blend)
            for start, end in zip(primary, secondary)
        )
        return LightFrame(color, step["brightness"])


def load_multi_light_effects() -> dict[str, dict[str, Any]]:
    """Read and validate the bundled YAML effect catalog."""
    catalog_path = Path(__file__).with_name("effects.yaml")
    raw_catalog = yaml.safe_load(catalog_path.read_text(encoding="utf-8"))
    if not isinstance(raw_catalog, dict) or not isinstance(
        raw_catalog.get("effects"), dict
    ):
        raise ValueError(f"Invalid multi-light effect catalog: {catalog_path}")

    definitions = raw_catalog["effects"]
    for effect_id, definition in definitions.items():
        if (
            not isinstance(effect_id, str)
            or not effect_id
            or not isinstance(definition, dict)
            or definition.get("algorithm") not in {"gradient", "wave"}
            or not isinstance(definition.get("label"), str)
            or not isinstance(definition.get("label_fr"), str)
            or type(definition.get("supports_music_sync")) is not bool
            or not isinstance(definition.get("options"), list)
        ):
            raise ValueError(f"Invalid multi-light effect definition: {effect_id!r}")
        option_ids = set()
        for option in definition["options"]:
            if not isinstance(option, dict):
                raise ValueError(f"Invalid option in multi-light effect {effect_id!r}")
            option_id = option.get("id")
            if (
                not isinstance(option_id, str)
                or not option_id
                or option_id in option_ids
                or not isinstance(option.get("label"), str)
                or not isinstance(option.get("label_fr"), str)
            ):
                raise ValueError(f"Invalid option ID in multi-light effect {effect_id!r}")
            option_ids.add(option_id)
            if option.get("type") == "color":
                color = option.get("default")
                if (
                    not isinstance(color, str)
                    or re.fullmatch(r"#[0-9a-fA-F]{6}", color) is None
                ):
                    raise ValueError(f"Invalid color option in multi-light effect {effect_id!r}")
            elif option.get("type") == "boolean":
                if type(option.get("default")) is not bool:
                    raise ValueError(
                        f"Invalid boolean option in multi-light effect {effect_id!r}"
                    )
            elif option.get("type") == "number":
                if any(
                    isinstance(option.get(key), bool)
                    or not isinstance(option.get(key), (int, float))
                    for key in ("default", "min", "max", "step")
                ):
                    raise ValueError(f"Invalid numeric option in multi-light effect {effect_id!r}")
                if (
                    option["min"] >= option["max"]
                    or option["step"] <= 0
                    or not option["min"] <= option["default"] <= option["max"]
                ):
                    raise ValueError(f"Invalid numeric range in multi-light effect {effect_id!r}")
            else:
                raise ValueError(f"Unsupported option type in multi-light effect {effect_id!r}")
    return definitions


def _parse_color(value: str) -> tuple[int, int, int]:
    value = value.removeprefix("#")
    return tuple(int(value[index : index + 2], 16) for index in (0, 2, 4))


__all__ = ["MultiLightEffect", "load_multi_light_effects"]
