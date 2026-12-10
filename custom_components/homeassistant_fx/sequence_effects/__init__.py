"""Built-in sequence effect bridges."""

from ..core import (
    NATIVE_SEQUENCE_EFFECTS,
    SEQUENCE_EFFECTS,
    register_native_sequence_effect,
    register_sequence_effect,
)
from .home_assistant import HomeAssistantEffectBridge
from .multi_light import MultiLightEffect, load_multi_light_effects
from .native import BreatheEffect, RainbowEffect


def register_builtin_sequence_effects() -> None:
    """Register bundled effects and the Home Assistant effect bridge."""
    if "breathe" not in NATIVE_SEQUENCE_EFFECTS:
        register_native_sequence_effect("breathe", "Breathe", BreatheEffect)
    if "rainbow" not in NATIVE_SEQUENCE_EFFECTS:
        register_native_sequence_effect("rainbow", "Rainbow", RainbowEffect)
    if "home_assistant" not in SEQUENCE_EFFECTS.names:
        register_sequence_effect("home_assistant", HomeAssistantEffectBridge)
    for effect_id, definition in load_multi_light_effects().items():
        if effect_id not in SEQUENCE_EFFECTS.names:
            register_sequence_effect(
                effect_id,
                lambda definition=definition: MultiLightEffect(definition),
            )


__all__ = ["register_builtin_sequence_effects"]
