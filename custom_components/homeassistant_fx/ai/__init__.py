"""Ambience generation providers."""

from typing import Any

from ..core import AMBIENCE_GENERATORS, AmbienceGenerator
from .conversation import ConversationAmbienceGenerator


def create_ambience_generator(name: str, **kwargs: Any) -> AmbienceGenerator:
    """Create a registered ambience generator."""
    return AMBIENCE_GENERATORS.create(name, **kwargs)


__all__ = ["ConversationAmbienceGenerator", "create_ambience_generator"]
