"""Bridge Home Assistant light effects into the shared sequence frame API."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from ..core import LightFrame


class HomeAssistantEffectBridge:
    """Render a Home Assistant light effect as a standard output frame."""

    label = "Home Assistant"
    source = "home_assistant"
    supports_music_sync = True

    def __init__(self, effect: str = "") -> None:
        self._effect = effect

    def render(
        self,
        step: Mapping[str, Any],
        _elapsed: float,
        _features: Mapping[str, float] | None = None,
    ) -> LightFrame:
        return LightFrame(
            (255, 255, 255),
            step["brightness"],
            self._effect,
            self.source,
        )
