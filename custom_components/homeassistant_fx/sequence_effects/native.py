"""Built-in sequence effects registered through the plugin bridge contract."""

from __future__ import annotations

from collections.abc import Mapping
from colorsys import hsv_to_rgb
from math import cos, pi
from typing import Any

from ..core import LightFrame


class BreatheEffect:
    """Smoothly breathe the selected color without strobing."""

    label = "Breathe"
    source = "native"
    supports_music_sync = True

    def render(
        self,
        step: Mapping[str, Any],
        elapsed: float,
        features: Mapping[str, float] | None = None,
    ) -> LightFrame:
        bass = features["bass"] if features is not None else 0
        period = max(2, 4 - bass * 2)
        phase = (1 - cos(2 * pi * elapsed / period)) / 2
        brightness = round(step["brightness"] * (0.2 + 0.8 * phase))
        return LightFrame(tuple(step["color"]), brightness)


class RainbowEffect:
    """Rotate through RGB hues with a gentle audio bass hue offset."""

    label = "Rainbow"
    source = "native"
    supports_music_sync = True

    def render(
        self,
        step: Mapping[str, Any],
        elapsed: float,
        features: Mapping[str, float] | None = None,
    ) -> LightFrame:
        bass = features["bass"] if features is not None else 0
        treble = features["treble"] if features is not None else 0
        saturation = 0.65 + 0.25 * treble
        color = tuple(
            round(channel * 255)
            for channel in hsv_to_rgb((elapsed / 6 + bass * 0.25) % 1, saturation, 1)
        )
        return LightFrame(color, step["brightness"])
