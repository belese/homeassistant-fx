"""Home Assistant frontend panel registration and sequence WebSocket API."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry,
    device_registry,
    entity_registry,
    label_registry,
)

from .const import DOMAIN
from .core import NATIVE_SEQUENCE_EFFECTS, sequence_effect_catalog

_PANEL_PATH = "homeassistant-fx"
_PANEL_NAME = "homeassistant-fx-sequencer"
_STATIC_PATH = f"/{DOMAIN}_static"


async def async_setup_frontend(hass: HomeAssistant) -> None:
    """Serve the local sequencer module and register its read command."""
    static_directory = Path(__file__).parent / "www"
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                _STATIC_PATH,
                str(static_directory),
                cache_headers=False,
            )
        ]
    )
    websocket_api.async_register_command(hass, websocket_list_sequences)
    websocket_api.async_register_command(hass, websocket_refresh_effect_catalogs)


def async_register_panel(hass: HomeAssistant) -> None:
    """Add the sequencer to the Home Assistant sidebar."""
    frontend.async_register_built_in_panel(
        hass,
        component_name="custom",
        sidebar_title="FX Sequencer",
        sidebar_icon="mdi:music-note-eighth",
        frontend_url_path=_PANEL_PATH,
        config={
            "_panel_custom": {
                "name": _PANEL_NAME,
                "module_url": f"{_STATIC_PATH}/sequencer-panel.js",
            }
        },
    )


def async_remove_panel(hass: HomeAssistant) -> None:
    """Remove the sequencer panel when the integration unloads."""
    frontend.async_remove_panel(hass, _PANEL_PATH, warn_if_unknown=False)


@callback
@websocket_api.websocket_command({"type": f"{DOMAIN}/list_sequences"})
def websocket_list_sequences(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return saved sequences and the current playback mode."""
    controllers = hass.data.get(DOMAIN)
    if not controllers:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, "Home Assistant FX is not set up"
        )
        return

    controller = next(iter(controllers.values()))
    controller.refresh_light_entities()
    areas = area_registry.async_get(hass).areas
    devices = device_registry.async_get(hass).devices
    entities = entity_registry.async_get(hass).entities
    labels = label_registry.async_get(hass).labels
    lights = []
    for entity_id in controller.light_entities:
        state = hass.states.get(entity_id)
        registry_entry = entities.get(entity_id)
        device = (
            devices.get(registry_entry.device_id)
            if registry_entry is not None and registry_entry.device_id
            else None
        )
        area_id = (
            registry_entry.area_id
            if registry_entry is not None and registry_entry.area_id
            else getattr(device, "area_id", None)
        )
        label_ids = set(registry_entry.labels) if registry_entry is not None else set()
        label_ids.update(getattr(device, "labels", ()))
        label_ids = sorted(label_id for label_id in label_ids if label_id in labels)
        attributes = state.attributes if state is not None else {}
        rgb_color = attributes.get("rgb_color")
        lights.append(
            {
                "entity_id": entity_id,
                "name": state.name if state is not None else entity_id,
                "state": state.state if state is not None else "unavailable",
                "brightness": attributes.get("brightness", 0),
                "rgb_color": list(rgb_color)
                if isinstance(rgb_color, (list, tuple))
                and len(rgb_color) == 3
                else None,
                "area_id": area_id,
                "area": areas[area_id].name if area_id in areas else None,
                "label_ids": label_ids,
                "labels": [labels[label_id].name for label_id in label_ids],
                "effects": list(
                    controller.available_home_assistant_effects_by_entity.get(
                        entity_id, ()
                    )
                ),
            }
        )
    connection.send_result(
        msg["id"],
        {
            "sequences": list(controller.sequences.values()),
            "native_effects": [
                {"id": effect_id, "name": name}
                for effect_id, name in NATIVE_SEQUENCE_EFFECTS.items()
            ],
            "sequence_effects": sequence_effect_catalog(),
            "home_assistant_effects": list(
                controller.available_home_assistant_effects
            ),
            "lights": lights,
            "mode": controller.mode,
            "playing_sequence_id": controller.playing_sequence_id,
            "audio_live_active": controller._audio_live_active,
            "detected_bpm": controller.player.detected_bpm,
            "prefetch_enabled": controller.prefetch_agent_id is not None,
            "prefetch_configured": controller.prefetch_configured,
            "prefetch_agent_id": controller.prefetch_agent_id,
        },
    )


@websocket_api.websocket_command({"type": f"{DOMAIN}/refresh_effect_catalogs"})
@websocket_api.async_response
async def websocket_refresh_effect_catalogs(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Refresh optional remote catalogs without blocking sequence listing."""
    controllers = hass.data.get(DOMAIN)
    if not controllers:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, "Home Assistant FX is not set up"
        )
        return

    controller = next(iter(controllers.values()))
    await controller.async_refresh_ledfx_effects()
    connection.send_result(
        msg["id"],
        {
            "ledfx_effects": list(controller.ledfx_effects),
            "catalog_error": controller.ledfx_catalog_error,
        },
    )
