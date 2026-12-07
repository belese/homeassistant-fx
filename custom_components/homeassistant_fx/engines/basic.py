"""Simple built-in band and VU-meter effects."""

from __future__ import annotations

from collections.abc import Mapping

from ..core import EFFECT_ENGINES, LightFrame, validate_audio_features


class BandsEngine:
    """Map low, mid, and high energy directly to red, green, and blue."""

    def render(self, features: Mapping[str, float]) -> LightFrame:
        normalized = validate_audio_features(features)
        bands = (normalized["bass"], normalized["mid"], normalized["treble"])
        peak = max(bands)
        if peak:
            color = (
                round(255 * bands[0] / peak),
                round(255 * bands[1] / peak),
                round(255 * bands[2] / peak),
            )
        else:
            color = (0, 0, 0)
        return LightFrame(
            color=color,
            brightness=round(12 + 243 * normalized["rms"]),
        )


class VUMeterEngine:
    """Render overall audio intensity as a neutral white level."""

    def render(self, features: Mapping[str, float]) -> LightFrame:
        normalized = validate_audio_features(features)
        level = round(12 + 243 * normalized["rms"])
        return LightFrame((255, 255, 255), level)


EFFECT_ENGINES.register("bands", BandsEngine)
EFFECT_ENGINES.register("vu_meter", VUMeterEngine)
