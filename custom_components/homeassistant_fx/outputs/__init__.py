"""Light output adapters."""

from typing import Any

from ..backends.ledfx import create_ledfx_effect_output_bridge
from ..core import (
    EFFECT_OUTPUT_BRIDGES,
    LIGHT_OUTPUTS,
    LightOutput,
    register_effect_output_bridge,
)
from .home_assistant import HomeAssistantLightOutput
from .wled_udp import WledRealtimeOutput

LIGHT_OUTPUTS.register("home_assistant", HomeAssistantLightOutput)
LIGHT_OUTPUTS.register("wled_udp", WledRealtimeOutput)
if "ledfx" not in EFFECT_OUTPUT_BRIDGES.names:
    register_effect_output_bridge("ledfx", create_ledfx_effect_output_bridge)


def create_output(name: str, **kwargs: Any) -> LightOutput:
    """Create a registered light output."""
    return LIGHT_OUTPUTS.create(name, **kwargs)


__all__ = ["HomeAssistantLightOutput", "WledRealtimeOutput", "create_output"]
