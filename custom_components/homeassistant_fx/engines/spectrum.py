"""Spectrum effect adapted from LedFx's audio-reactive approach."""

from __future__ import annotations

from collections.abc import Mapping

from ..core import EFFECT_ENGINES, LightFrame, validate_audio_features


class SpectrumEngine:
    """Map filtered bass and treble plus mid-band transients to RGB."""

    _ALPHA_RISE = 0.5
    _ALPHA_DECAY = 0.1

    def __init__(self) -> None:
        self._previous_mid = 0.0
        self._filtered = {"bass": 0.0, "treble": 0.0}

    def render(self, features: Mapping[str, float]) -> LightFrame:
        normalized = validate_audio_features(features)
        channels = []
        for band in ("bass", "treble"):
            value = normalized[band]
            previous = self._filtered[band]
            alpha = self._ALPHA_RISE if value > previous else self._ALPHA_DECAY
            filtered = alpha * value + (1 - alpha) * previous
            self._filtered[band] = filtered
            channels.append(filtered)

        transient = abs(normalized["mid"] - self._previous_mid)
        self._previous_mid = normalized["mid"]
        color = tuple(
            round(255 * value) for value in (channels[0], transient, channels[1])
        )
        return LightFrame(
            color=color,
            brightness=round(12 + 243 * normalized["rms"]),
        )


EFFECT_ENGINES.register("spectrum", SpectrumEngine)
