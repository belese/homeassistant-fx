"""Client for the LedFx REST API."""

from __future__ import annotations

import asyncio
from collections.abc import Mapping
from urllib.parse import quote, urlsplit
from typing import Any

from ..const import DOMAIN
from ..core import LightFrame


class LedFxAPIError(RuntimeError):
    """A LedFx API call failed or returned an unexpected response."""


class LedFxClient:
    """Control an existing LedFx server without importing its runtime."""

    def __init__(self, session: Any, base_url: str, virtual_id: str) -> None:
        self.validate_base_url(base_url)
        if not virtual_id.strip():
            raise ValueError("LedFx virtual ID must not be empty")

        self._session = session
        self._base_url = base_url.rstrip("/")
        self._virtual_id = quote(virtual_id.strip(), safe="")

    @staticmethod
    def validate_base_url(base_url: str) -> None:
        """Validate an HTTP(S) base URL without embedding credentials."""
        parsed_url = urlsplit(base_url)
        if (
            parsed_url.scheme not in ("http", "https")
            or not parsed_url.netloc
            or parsed_url.username is not None
            or parsed_url.password is not None
            or parsed_url.query
            or parsed_url.fragment
        ):
            raise ValueError("LedFx URL must be an HTTP(S) base URL without credentials")

    async def async_set_effect(
        self, effect_type: str, config: Mapping[str, Any] | None = None
    ) -> None:
        """Set a live effect on the configured LedFx virtual."""
        if not effect_type.strip():
            raise ValueError("LedFx effect type must not be empty")
        url = f"{self._base_url}/api/virtuals/{self._virtual_id}/effects"
        async with self._session.post(
            url,
            json={"type": effect_type.strip(), "config": dict(config or {})},
        ) as response:
            await self._validate_response(response)

    async def async_clear_effect(self) -> None:
        """Clear the active effect on the configured LedFx virtual."""
        url = f"{self._base_url}/api/virtuals/{self._virtual_id}/effects"
        async with self._session.delete(url) as response:
            await self._validate_response(response)

    async def async_get_effect_catalog(self) -> tuple[dict[str, str], ...]:
        """Return the effect IDs and display metadata from the LedFx server."""
        try:
            async with self._session.get(
                f"{self._base_url}/api/schemas/effects"
            ) as response:
                if response.status == 404:
                    payload = None
                else:
                    payload = await self._read_json(response)

            if payload is None:
                async with self._session.get(
                    f"{self._base_url}/api/schema", json=["effects"]
                ) as response:
                    payload = await self._read_json(response)
        except OSError as err:
            raise LedFxAPIError(f"Could not reach the LedFx API: {err}") from err
        except asyncio.TimeoutError as err:
            raise LedFxAPIError("The LedFx API request timed out") from err

        effects = payload.get("effects")
        if not isinstance(effects, Mapping):
            raise LedFxAPIError("LedFx returned an invalid effect catalog")

        catalog = []
        for effect_id, metadata in effects.items():
            if not isinstance(effect_id, str) or not effect_id or not isinstance(
                metadata, Mapping
            ):
                continue
            name = metadata.get("name", effect_id)
            category = metadata.get("category", "")
            if not isinstance(name, str) or not isinstance(category, str):
                continue
            catalog.append({"id": effect_id, "name": name, "category": category})
        if not catalog:
            raise LedFxAPIError("LedFx returned an empty or invalid effect catalog")
        return tuple(sorted(catalog, key=lambda effect: effect["id"]))

    @staticmethod
    async def _read_json(response: Any) -> Mapping[str, Any]:
        if response.status < 200 or response.status >= 300:
            detail = await response.text()
            raise LedFxAPIError(
                f"LedFx returned HTTP {response.status}: {detail[:500]}"
            )
        try:
            payload = await response.json()
        except (TypeError, ValueError) as err:
            raise LedFxAPIError("LedFx returned an invalid JSON response") from err
        if not isinstance(payload, Mapping):
            raise LedFxAPIError("LedFx returned an invalid JSON response")
        return payload

    @staticmethod
    async def _validate_response(response: Any) -> None:
        if response.status < 200 or response.status >= 300:
            detail = await response.text()
            raise LedFxAPIError(
                f"LedFx returned HTTP {response.status}: {detail[:500]}"
            )
        try:
            payload = await response.json()
        except (ValueError, TypeError) as err:
            raise LedFxAPIError("LedFx returned an invalid JSON response") from err
        if not isinstance(payload, dict) or payload.get("status") != "success":
            raise LedFxAPIError(f"LedFx returned an unsuccessful response: {payload!r}")


class LedFxEffectOutputBridge:
    """Apply catalogued LedFx effects to the configured LedFx virtual."""

    def __init__(self, client: LedFxClient) -> None:
        self._client = client

    async def async_write_effect(self, frame: LightFrame) -> None:
        if frame.effect is None:
            raise ValueError("A LedFx effect command must name an effect")
        await self._client.async_set_effect(frame.effect, frame.effect_config)

    async def async_clear_effect(self) -> None:
        await self._client.async_clear_effect()


def create_ledfx_effect_output_bridge(
    hass: Any, _entity_ids: list[str]
) -> LedFxEffectOutputBridge:
    """Resolve the configured LedFx client when the sequencer first uses it."""
    controllers = hass.data.get(DOMAIN, {})
    client = next(
        (
            controller.ledfx_client
            for controller in controllers.values()
            if controller.ledfx_client is not None
        ),
        None,
    )
    if client is None:
        raise RuntimeError("The LedFx sequence bridge is not configured")
    return LedFxEffectOutputBridge(client)
