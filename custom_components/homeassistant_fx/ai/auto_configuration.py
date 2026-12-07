"""Generate Home Assistant FX setup proposals using a configured agent."""

from __future__ import annotations

import json
import re
from typing import Any

from ..core import validate_sequence

_SYSTEM_PROMPT = """\
You configure a Home Assistant lighting sequence from the supplied inventory.
Use only the exact media-player and light entity IDs in that inventory.
Choose an available engine. Do not call tools or control devices.
The inventory includes native_effects and each light's supported effects.
Create a timeline with tracks; each track has a unique id, name, entity_ids
(one or more selected lights), and clips. Each clip has start and duration in
seconds. Use kind="on", "off", or "color" for simple lighting clips. Clips may
use kind="native" with a native effect ID, or "home_assistant" with an effect
supported by every light targeted by that track. Set sync_to_music=true only
for clips that should react to incoming audio frames. Use kind="ledfx" and a
catalogued effect ID only when LedFx effects are listed; LedFx clips control
the whole configured LedFx virtual, so put them on one track targeting all
selected lights and do not mix them with other tracks. They cannot sync to
music. Registered sequence_effect_plugins may be used with kind="plugin" and
their plugin_id. Use only plugin IDs from the inventory.
Return only JSON with this shape:
{"media_player":"media_player.example","lights":["light.example"],"engine":"spectrum",
 "sequence":{"name":"Warm evening","repeat":true,
 "tracks":[{"id":"living","name":"Living room","entity_ids":["light.example"],
 "clips":[{"id":"warm","start":0,"duration":4,"color":[255,120,40],
 "brightness":120,"kind":"native","effect":"breathe","sync_to_music":true}]}]}}
The sequence must have 1 to 16 tracks and 1 to 32 clips total. Clip durations
are from 0.2 to 60 seconds and start times from 0 to 60 seconds. RGB channels
and brightness are from 0 to 255. Clips may optionally set transition in
seconds from 0 to 3600; configure LedFx transitions in effect options instead.
No markdown or extra fields.
"""


async def async_generate_configuration(
    hass: Any,
    prompt: str,
    agent_id: str,
    context: Any,
    entity_inventory: list[dict[str, Any]],
    engine_ids: tuple[str, ...],
    existing_sequence_ids: set[str],
    native_effects: dict[str, str],
    sequence_effect_plugins: list[dict[str, Any]],
    ledfx_effects: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Generate and validate setup values against the Home Assistant inventory."""
    from homeassistant.components.conversation import async_converse

    inventory = json.dumps(
        {
            "entities": entity_inventory,
            "engines": engine_ids,
            "native_effects": native_effects,
            "sequence_effect_plugins": sequence_effect_plugins,
            "ledfx_effects": ledfx_effects or [],
        },
        ensure_ascii=False,
        separators=(",", ":"),
    )
    result = await async_converse(
        hass,
        text=f"User request: {prompt}\nAvailable Home Assistant inventory:\n{inventory}",
        conversation_id=None,
        context=context,
        agent_id=agent_id,
        extra_system_prompt=_SYSTEM_PROMPT,
    )
    response = result.response.as_dict()
    speech = response.get("speech", {}).get("plain", {}).get("speech")
    if not isinstance(speech, str) or not speech.strip():
        raise ValueError("The conversation agent returned no configuration")

    content = speech.strip()
    if content.startswith("```") and content.endswith("```"):
        content = content[3:-3].strip()
        if content.startswith("json"):
            content = content[4:].strip()
    try:
        proposal = json.loads(content)
    except json.JSONDecodeError as err:
        raise ValueError("The conversation agent did not return valid JSON") from err
    if not isinstance(proposal, dict):
        raise ValueError("The conversation agent must return a JSON object")

    available = {item["entity_id"]: item for item in entity_inventory}
    media_player = proposal.get("media_player")
    if (
        not isinstance(media_player, str)
        or media_player not in available
        or available[media_player]["domain"] != "media_player"
    ):
        raise ValueError("The proposed media player is not in the Home Assistant inventory")

    lights = proposal.get("lights")
    if (
        not isinstance(lights, list)
        or not lights
        or any(
            not isinstance(entity_id, str)
            or entity_id not in available
            or available[entity_id]["domain"] != "light"
            for entity_id in lights
        )
    ):
        raise ValueError("The proposed lights are not in the Home Assistant inventory")
    lights = list(dict.fromkeys(lights))
    effect_sets = [
        set(available[entity_id].get("effects", ())) for entity_id in lights
    ]
    home_assistant_effects = (
        sorted(set.intersection(*effect_sets)) if effect_sets else []
    )
    home_assistant_effects_by_entity = {
        entity_id: set(available[entity_id].get("effects", ()))
        for entity_id in lights
    }

    engine = proposal.get("engine")
    if not isinstance(engine, str) or engine not in engine_ids:
        raise ValueError("The proposed engine is not available")

    raw_sequence = proposal.get("sequence")
    if not isinstance(raw_sequence, dict):
        raise ValueError("The conversation agent did not return a sequence")
    name = raw_sequence.get("name")
    if not isinstance(name, str) or not name.strip():
        raise ValueError("The generated sequence name must not be empty")
    sequence_id = _unique_sequence_id(name, existing_sequence_ids)
    raw_timeline = {
        "id": sequence_id,
        "name": name,
        "repeat": raw_sequence.get("repeat"),
    }
    if "tracks" in raw_sequence:
        raw_timeline["tracks"] = raw_sequence["tracks"]
    else:
        raw_timeline["steps"] = raw_sequence.get("steps")
    sequence = validate_sequence(
        raw_timeline,
        allowed_home_assistant_effects=home_assistant_effects,
        allowed_ledfx_effects=(
            [effect["id"] for effect in ledfx_effects or []]
        ),
        allowed_entity_ids=lights,
        home_assistant_effects_by_entity=home_assistant_effects_by_entity,
    )
    if "tracks" in sequence:
        clips = [
            clip for track in sequence["tracks"] for clip in track["clips"]
        ]
        if (
            len(sequence["tracks"]) > 16
            or len(clips) > 32
            or any(
                not 0.2 <= clip["duration"] <= 60 or clip["start"] > 60
                for clip in clips
            )
        ):
            raise ValueError("Generated timeline must contain up to 16 tracks and 32 short clips")
    elif len(sequence["steps"]) > 32 or any(
        not 0.2 <= step["duration"] <= 60 for step in sequence["steps"]
    ):
        raise ValueError("Generated sequence steps must be between 0.2 and 60 seconds")

    return {
        "media_player": media_player,
        "lights": lights,
        "engine": engine,
        "sequence": sequence,
        "home_assistant_effects": home_assistant_effects,
        "ledfx_effects": ledfx_effects or [],
    }


def _unique_sequence_id(name: str, existing_ids: set[str]) -> str:
    """Create a stable, unused sequence ID from its display name."""
    base_id = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")[:48]
    base_id = base_id or "ai_sequence"
    sequence_id = base_id
    suffix = 2
    while sequence_id in existing_ids:
        sequence_id = f"{base_id[: 63 - len(str(suffix))]}_{suffix}"
        suffix += 1
    return sequence_id
