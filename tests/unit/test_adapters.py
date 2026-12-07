"""Tests for optional AI and LedFx adapters."""

import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock

from custom_components.homeassistant_fx.ai.conversation import parse_generated_sequence
from custom_components.homeassistant_fx.backends.ledfx import (
    LedFxAPIError,
    LedFxClient,
    LedFxEffectOutputBridge,
)
from custom_components.homeassistant_fx.core import (
    AMBIENCE_GENERATORS,
    LightFrame,
    register_effect_output_bridge,
)
from custom_components.homeassistant_fx.outputs.home_assistant import (
    HomeAssistantLightOutput,
)
from custom_components.homeassistant_fx.outputs import WledRealtimeOutput


class FakeResponse:
    def __init__(self, status=200, payload=None):
        self.status = status
        self.payload = payload if payload is not None else {"status": "success"}

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        return None

    async def json(self):
        return self.payload

    async def text(self):
        return "request failed"


class FakeSession:
    def __init__(self, response=None, get_responses=None):
        self.response = response or FakeResponse()
        self.get_responses = list(get_responses or [])
        self.requests = []

    def get(self, url, **kwargs):
        self.requests.append(("GET", url, kwargs.get("json")))
        if self.get_responses:
            return self.get_responses.pop(0)
        return self.response

    def post(self, url, json):
        self.requests.append(("POST", url, json))
        return self.response

    def delete(self, url):
        self.requests.append(("DELETE", url, None))
        return self.response


class LedFxClientTests(unittest.IsolatedAsyncioTestCase):
    async def test_sets_and_clears_effect_on_configured_virtual(self):
        session = FakeSession()
        client = LedFxClient(session, "http://ledfx.local:8888/", "living room")

        await client.async_set_effect("spectrum")
        await client.async_clear_effect()

        self.assertEqual(
            session.requests,
            [
                (
                    "POST",
                    "http://ledfx.local:8888/api/virtuals/living%20room/effects",
                    {"type": "spectrum", "config": {}},
                ),
                (
                    "DELETE",
                    "http://ledfx.local:8888/api/virtuals/living%20room/effects",
                    None,
                ),
            ],
        )

    async def test_surfaces_http_failures(self):
        session = FakeSession(FakeResponse(status=503))
        client = LedFxClient(session, "http://ledfx.local:8888", "living")

        with self.assertRaisesRegex(LedFxAPIError, "HTTP 503"):
            await client.async_set_effect("spectrum")

    async def test_reads_effect_catalog_from_current_schema_endpoint(self):
        session = FakeSession(
            get_responses=[
                FakeResponse(
                    payload={
                        "effects": {
                            "spectrum": {
                                "id": "spectrum",
                                "name": "Spectrum",
                                "category": "Audio",
                            }
                        }
                    }
                )
            ]
        )
        client = LedFxClient(session, "http://ledfx.local:8888", "living")

        catalog = await client.async_get_effect_catalog()

        self.assertEqual(
            catalog,
            ({"id": "spectrum", "name": "Spectrum", "category": "Audio"},),
        )
        self.assertEqual(
            session.requests,
            [("GET", "http://ledfx.local:8888/api/schemas/effects", None)],
        )

    async def test_falls_back_to_legacy_schema_endpoint(self):
        session = FakeSession(
            get_responses=[
                FakeResponse(status=404),
                FakeResponse(
                    payload={
                        "effects": {
                            "rainbow": {"id": "rainbow", "name": "Rainbow"}
                        }
                    }
                ),
            ]
        )
        client = LedFxClient(session, "http://ledfx.local:8888", "living")

        catalog = await client.async_get_effect_catalog()

        self.assertEqual(catalog[0]["id"], "rainbow")
        self.assertEqual(
            session.requests,
            [
                ("GET", "http://ledfx.local:8888/api/schemas/effects", None),
                ("GET", "http://ledfx.local:8888/api/schema", ["effects"]),
            ],
        )

    async def test_rejects_malformed_effect_catalog(self):
        client = LedFxClient(
            FakeSession(get_responses=[FakeResponse(payload={"effects": []})]),
            "http://ledfx.local:8888",
            "living",
        )

        with self.assertRaisesRegex(LedFxAPIError, "invalid effect catalog"):
            await client.async_get_effect_catalog()

    async def test_effect_output_bridge_applies_and_clears_catalog_effect(self):
        session = FakeSession()
        bridge = LedFxEffectOutputBridge(
            LedFxClient(session, "http://ledfx.local:8888", "living")
        )

        await bridge.async_write_effect(
            LightFrame(
                (255, 255, 255),
                255,
                effect="spectrum",
                effect_source="ledfx",
                effect_config={"blur": 2},
            )
        )
        await bridge.async_clear_effect()

        self.assertEqual(
            session.requests,
            [
                (
                    "POST",
                    "http://ledfx.local:8888/api/virtuals/living/effects",
                    {"type": "spectrum", "config": {"blur": 2}},
                ),
                (
                    "DELETE",
                    "http://ledfx.local:8888/api/virtuals/living/effects",
                    None,
                ),
            ],
        )

    def test_rejects_urls_with_credentials(self):
        with self.assertRaisesRegex(ValueError, "without credentials"):
            LedFxClient(FakeSession(), "http://user:pass@ledfx.local", "living")


class GeneratedSequenceTests(unittest.TestCase):
    def test_parses_valid_json_sequence(self):
        sequence = parse_generated_sequence(
            '{"name":"Sunset","repeat":true,"steps":'
            '[{"duration":4,"color":[255,80,20],"brightness":110,'
            '"transition":0.75}]}',
            "sunset",
        )
        self.assertEqual(sequence["id"], "sunset")
        self.assertEqual(sequence["steps"][0]["color"], [255, 80, 20])
        self.assertEqual(sequence["steps"][0]["transition"], 0.75)
        self.assertIn("conversation", AMBIENCE_GENERATORS.names)

    def test_rejects_invalid_generated_step(self):
        with self.assertRaisesRegex(ValueError, "durations"):
            parse_generated_sequence(
                '{"name":"Invalid","repeat":false,"steps":'
                '[{"duration":1000,"color":[0,0,0],"brightness":20}]}',
                "invalid",
            )

    def test_rejects_malformed_json(self):
        with self.assertRaisesRegex(ValueError, "valid JSON"):
            parse_generated_sequence("not JSON", "bad")


class HomeAssistantLightOutputTests(unittest.IsolatedAsyncioTestCase):
    async def test_bridges_effects_shared_by_target_lights(self):
        lights = {
            "light.one": SimpleNamespace(
                attributes={"effect_list": ["Colorloop", "Random"]}
            ),
            "light.two": SimpleNamespace(
                attributes={"effect_list": ["Colorloop", "Rainbow"]}
            ),
        }
        services = SimpleNamespace(async_call=AsyncMock())
        hass = SimpleNamespace(
            states=SimpleNamespace(get=lights.get),
            services=services,
        )
        output = HomeAssistantLightOutput(hass, list(lights))

        self.assertEqual(output.available_effects, ("Colorloop",))
        await output.async_write(
            LightFrame(
                (255, 255, 255),
                160,
                effect="Colorloop",
                effect_source="home_assistant",
                transition=0.75,
            )
        )

        services.async_call.assert_awaited_once_with(
            "light",
            "turn_on",
            {
                "entity_id": list(lights),
                "effect": "Colorloop",
                "brightness": 160,
                "transition": 0.75,
            },
            blocking=False,
        )

    async def test_routes_provider_effects_through_registered_output_bridge(self):
        bridge_instances = []

        class TestEffectBridge:
            def __init__(self, hass, entity_ids):
                self.hass = hass
                self.entity_ids = entity_ids
                self.write = AsyncMock()
                self.clear = AsyncMock()
                bridge_instances.append(self)

            async def async_write_effect(self, frame):
                await self.write(frame)

            async def async_clear_effect(self):
                await self.clear()

        register_effect_output_bridge("test_output_bridge", TestEffectBridge)
        output = HomeAssistantLightOutput(
            SimpleNamespace(
                states=SimpleNamespace(get=lambda _entity_id: None),
                services=SimpleNamespace(async_call=AsyncMock()),
            ),
            ["light.test"],
        )
        frame = LightFrame(
            (0, 0, 0),
            180,
            effect="provider_effect",
            effect_source="test_output_bridge",
        )

        await output.async_write(frame)
        await output.async_write(frame)
        await output.async_write(LightFrame((20, 30, 40), 200))

        self.assertEqual(len(bridge_instances), 1)
        bridge_instances[0].write.assert_awaited_with(frame)
        bridge_instances[0].clear.assert_awaited_once()


class WledRealtimeOutputTests(unittest.TestCase):
    def test_builds_drgb_packet_with_brightness_scaled_color(self):
        packets = WledRealtimeOutput.build_packets(LightFrame((255, 100, 0), 128), 2)

        self.assertEqual(packets, (bytes([2, 1, 128, 50, 0, 128, 50, 0]),))

    def test_splits_long_strips_into_dnrgb_packets(self):
        packets = WledRealtimeOutput.build_packets(LightFrame((1, 2, 3), 255), 500)

        self.assertEqual(len(packets), 2)
        self.assertEqual(packets[0][:4], bytes([4, 1, 0, 0]))
        self.assertEqual(len(packets[0]), 4 + 489 * 3)
        self.assertEqual(packets[1][:4], bytes([4, 1, 1, 233]))
        self.assertEqual(packets[1][4:], bytes([1, 2, 3]) * 11)

    def test_rejects_invalid_led_count(self):
        with self.assertRaisesRegex(ValueError, "LED count"):
            WledRealtimeOutput("wled.local", 21324, 0)


if __name__ == "__main__":
    unittest.main()
