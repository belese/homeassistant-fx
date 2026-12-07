"""Audio frames received through Home Assistant services."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Mapping
from typing import Any


class ServiceAudioInput:
    """Push audio frames into the engine through the integration service."""

    def __init__(self) -> None:
        self._on_frame: Callable[[Mapping[str, float]], Awaitable[None]] | None = None

    async def async_start(
        self, on_frame: Callable[[Mapping[str, float]], Awaitable[None]]
    ) -> None:
        if self._on_frame is not None:
            raise RuntimeError("Audio input is already started")
        self._on_frame = on_frame

    async def async_stop(self) -> None:
        self._on_frame = None

    async def async_push(self, features: Mapping[str, Any]) -> None:
        if self._on_frame is None:
            raise RuntimeError("Audio input is not started")
        await self._on_frame(features)
