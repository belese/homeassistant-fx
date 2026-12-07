"""Built-in live effect engines."""

from ..core import EFFECT_ENGINES, EffectEngine
from . import basic, spectrum


def create_engine(name: str) -> EffectEngine:
    """Create a registered effect engine."""
    return EFFECT_ENGINES.create(name)


def engine_names() -> tuple[str, ...]:
    """Return registered engine IDs."""
    return EFFECT_ENGINES.names


__all__ = ["basic", "spectrum", "create_engine", "engine_names"]
