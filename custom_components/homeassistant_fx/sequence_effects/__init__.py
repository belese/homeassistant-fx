"""Built-in sequence effect bridges."""

from ..core import (
    NATIVE_SEQUENCE_EFFECTS,
    SEQUENCE_EFFECTS,
    register_native_sequence_effect,
    register_sequence_effect,
)
from .home_assistant import HomeAssistantEffectBridge
from .native import BreatheEffect, RainbowEffect


def register_builtin_sequence_effects() -> None:
    """Register bundled effects and the Home Assistant effect bridge."""
    if "breathe" not in NATIVE_SEQUENCE_EFFECTS:
        register_native_sequence_effect("breathe", "Breathe", BreatheEffect)
    if "rainbow" not in NATIVE_SEQUENCE_EFFECTS:
        register_native_sequence_effect("rainbow", "Rainbow", RainbowEffect)
    if "home_assistant" not in SEQUENCE_EFFECTS.names:
        register_sequence_effect("home_assistant", HomeAssistantEffectBridge)


__all__ = ["register_builtin_sequence_effects"]
