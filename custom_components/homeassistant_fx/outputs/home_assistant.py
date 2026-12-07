"""Home Assistant light entity output."""

from __future__ import annotations

from typing import Any

from ..core import EFFECT_OUTPUT_BRIDGES, LightFrame

_MIN_FRAME_INTERVAL = 0.1


class HomeAssistantLightOutput:
    """Write frames to Home Assistant light entities."""

    def __init__(self, hass: Any, entity_ids: list[str]) -> None:
        self._hass = hass
        self._entity_ids = entity_ids
        self._effect_output_bridges: dict[str, Any] = {}
        self._active_effect_output: str | None = None

    @property
    def min_frame_interval(self) -> float:
        """Return the conservative Home Assistant light update interval."""
        return _MIN_FRAME_INTERVAL

    @property
    def available_effects(self) -> tuple[str, ...]:
        """Return effects supported by every configured light."""
        effect_sets: list[set[str]] = []
        for entity_id in self._entity_ids:
            state = self._hass.states.get(entity_id)
            effects = state.attributes.get("effect_list") if state is not None else None
            if not isinstance(effects, (list, tuple)):
                return ()
            effect_sets.append(
                {effect for effect in effects if isinstance(effect, str) and effect}
            )
        if not effect_sets:
            return ()
        return tuple(sorted(set.intersection(*effect_sets)))

    @property
    def effect_catalog_by_entity(self) -> dict[str, tuple[str, ...]]:
        """Return each configured light's own effect catalog."""
        catalog = {}
        for entity_id in self._entity_ids:
            state = self._hass.states.get(entity_id)
            effects = state.attributes.get("effect_list") if state is not None else None
            catalog[entity_id] = tuple(
                sorted(
                    {
                        effect
                        for effect in effects
                        if isinstance(effect, str) and effect
                    }
                )
            ) if isinstance(effects, (list, tuple)) else ()
        return catalog

    async def async_write(self, frame: LightFrame | None) -> None:
        effect_source = (
            frame.effect_source
            if frame is not None
            and frame.effect is not None
            and frame.effect_source != "home_assistant"
            else None
        )
        if (
            self._active_effect_output is not None
            and self._active_effect_output != effect_source
        ):
            bridge = self._effect_output_bridges[self._active_effect_output]
            await bridge.async_clear_effect()
            self._active_effect_output = None

        entity_ids = (
            frame.entity_ids
            if frame is not None and frame.entity_ids
            else self._entity_ids
        )
        service = (
            "turn_off"
            if frame is None or not frame.is_on
            else "turn_on"
        )
        data: dict[str, Any] = {"entity_id": entity_ids}
        if frame is not None and frame.transition is not None:
            data["transition"] = frame.transition
        if frame is not None and frame.is_on:
            if frame.effect is not None:
                if frame.effect_source != "home_assistant":
                    source = frame.effect_source
                    if not source:
                        raise ValueError("Effect commands must specify their bridge source")
                    bridge = self._effect_output_bridge(source)
                    await bridge.async_write_effect(frame)
                    self._active_effect_output = source
                    return
                data.update(effect=frame.effect, brightness=frame.brightness)
            else:
                data.update(rgb_color=list(frame.color), brightness=frame.brightness)
        await self._hass.services.async_call(
            "light", service, data, blocking=False
        )

    def _effect_output_bridge(self, source: str) -> Any:
        bridge = self._effect_output_bridges.get(source)
        if bridge is None:
            bridge = EFFECT_OUTPUT_BRIDGES.create(
                source, hass=self._hass, entity_ids=self._entity_ids
            )
            self._effect_output_bridges[source] = bridge
        return bridge
