"""Config flow for Home Assistant FX."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.helpers import selector

from .const import (
    BACKEND_HOME_ASSISTANT,
    BACKEND_LEDFX,
    BACKEND_WLED_UDP,
    CONF_AUTO_PLAY,
    CONF_DEFAULT_SEQUENCE,
    CONF_ENGINE,
    CONF_LEDFX_EFFECT,
    CONF_LEDFX_URL,
    CONF_LEDFX_VIRTUAL,
    CONF_LIVE_BACKEND,
    CONF_LIGHTS,
    CONF_MEDIA_PLAYER,
    CONF_WLED_HOST,
    CONF_WLED_LED_COUNT,
    CONF_WLED_UDP_PORT,
    DOMAIN,
)
from .core import DEFAULT_SEQUENCES
from .backends.ledfx import LedFxClient
from .engines import engine_names

_ENGINE_LABELS = {
    "spectrum": "Spectrum",
    "bands": "Three-band",
    "vu_meter": "VU meter",
}


class HomeAssistantFXConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Configure the media player and target lights."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.FlowResult:
        """Create a config entry."""
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")

        if user_input is not None:
            if user_input.get(CONF_LIVE_BACKEND) == BACKEND_LEDFX:
                errors = self._validate_ledfx_input(user_input)
                if errors:
                    return self.async_show_form(
                        step_id="user",
                        data_schema=self._schema(),
                        errors=errors,
                    )
                user_input[CONF_LEDFX_URL] = user_input[CONF_LEDFX_URL].strip()
                user_input[CONF_LEDFX_VIRTUAL] = user_input[CONF_LEDFX_VIRTUAL].strip()
                user_input[CONF_LEDFX_EFFECT] = user_input[CONF_LEDFX_EFFECT].strip()
            elif user_input.get(CONF_LIVE_BACKEND) == BACKEND_WLED_UDP:
                errors = self._validate_wled_input(user_input)
                if errors:
                    return self.async_show_form(
                        step_id="user",
                        data_schema=self._schema(),
                        errors=errors,
                    )
                user_input[CONF_WLED_HOST] = user_input[CONF_WLED_HOST].strip()
            return self.async_create_entry(title="Home Assistant FX", data=user_input)

        return self.async_show_form(step_id="user", data_schema=self._schema())

    @staticmethod
    def _schema() -> vol.Schema:
        """Return the configuration form schema."""
        schema = vol.Schema(
            {
                vol.Required(CONF_MEDIA_PLAYER): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="media_player")
                ),
                vol.Required(CONF_LIGHTS): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="light", multiple=True)
                ),
                vol.Required(
                    CONF_DEFAULT_SEQUENCE, default="ambient"
                ): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[
                            {"value": sequence["id"], "label": sequence["name"]}
                            for sequence in DEFAULT_SEQUENCES
                        ]
                    )
                ),
                vol.Required(CONF_ENGINE, default="spectrum"): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[
                            {
                                "value": name,
                                "label": _ENGINE_LABELS.get(
                                    name, name.replace("_", " ").title()
                                ),
                            }
                            for name in engine_names()
                        ]
                    )
                ),
                vol.Required(
                    CONF_LIVE_BACKEND, default=BACKEND_HOME_ASSISTANT
                ): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[
                            {"value": BACKEND_HOME_ASSISTANT, "label": "Home Assistant"},
                            {"value": BACKEND_LEDFX, "label": "LedFx"},
                            {"value": BACKEND_WLED_UDP, "label": "WLED UDP (direct)"},
                        ]
                    )
                ),
                vol.Optional(CONF_LEDFX_URL, default=""): str,
                vol.Optional(CONF_LEDFX_VIRTUAL, default=""): str,
                vol.Optional(CONF_LEDFX_EFFECT, default="spectrum"): str,
                vol.Optional(CONF_WLED_HOST, default=""): str,
                vol.Optional(
                    CONF_WLED_LED_COUNT, default=60
                ): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
                vol.Optional(
                    CONF_WLED_UDP_PORT, default=21324
                ): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
                vol.Required(CONF_AUTO_PLAY, default=True): bool,
            }
        )
        return schema

    @staticmethod
    def _validate_ledfx_input(user_input: dict[str, Any]) -> dict[str, str]:
        """Validate the optional LedFx backend settings."""
        base_url = user_input.get(CONF_LEDFX_URL, "").strip()
        virtual_id = user_input.get(CONF_LEDFX_VIRTUAL, "").strip()
        effect_type = user_input.get(CONF_LEDFX_EFFECT, "").strip()
        if not base_url or not virtual_id or not effect_type:
            return {"base": "ledfx_fields_required"}
        try:
            LedFxClient.validate_base_url(base_url)
        except ValueError:
            return {"base": "invalid_ledfx_url"}
        return {}

    @staticmethod
    def _validate_wled_input(user_input: dict[str, Any]) -> dict[str, str]:
        """Validate direct WLED UDP settings."""
        host = user_input.get(CONF_WLED_HOST, "").strip()
        led_count = user_input.get(CONF_WLED_LED_COUNT)
        if not host or led_count is None:
            return {"base": "wled_fields_required"}
        return {}
