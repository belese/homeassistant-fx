"""Audio input adapters."""

from ..core import AUDIO_INPUTS, AudioInput
from .service import ServiceAudioInput

if "service" not in AUDIO_INPUTS.names:
    AUDIO_INPUTS.register("service", ServiceAudioInput)


def create_audio_input(name: str) -> AudioInput:
    """Create a registered audio input."""
    return AUDIO_INPUTS.create(name)


__all__ = ["ServiceAudioInput"]
