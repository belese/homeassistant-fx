"""Tests for Home Assistant FX AI configuration validation."""

from __future__ import annotations

import json
import sys
import types
import unittest
from unittest.mock import patch

from custom_components.homeassistant_fx.ai.auto_configuration import (
    async_generate_configuration,
)


class AutoConfigurationTests(unittest.IsolatedAsyncioTestCase):
    """Verify AI proposals are restricted to the supplied inventory."""

    def setUp(self) -> None:
        self.entities = [
            {"entity_id": "media_player.spotify", "domain": "media_player"},
            {"entity_id": "light.living_room", "domain": "light"},
        ]
        self.proposal = {
            "media_player": "media_player.spotify",
            "lights": ["light.living_room"],
            "engine": "spectrum",
            "sequence": {
                "name": "Evening",
                "repeat": True,
                "steps": [
                    {"duration": 2, "color": [255, 100, 40], "brightness": 120}
                ],
            },
        }

    async def _generate(
        self,
        proposal: dict[str, object],
        ledfx_effects: list[dict[str, str]] | None = None,
    ) -> dict[str, object]:
        homeassistant = types.ModuleType("homeassistant")
        homeassistant.__path__ = []
        components = types.ModuleType("homeassistant.components")
        components.__path__ = []
        conversation = types.ModuleType("homeassistant.components.conversation")

        async def async_converse(*_args: object, **_kwargs: object) -> object:
            speech = json.dumps(proposal)
            return types.SimpleNamespace(
                response=types.SimpleNamespace(
                    as_dict=lambda: {
                        "speech": {"plain": {"speech": speech}}
                    }
                )
            )

        conversation.async_converse = async_converse
        modules = {
            "homeassistant": homeassistant,
            "homeassistant.components": components,
            "homeassistant.components.conversation": conversation,
        }
        with patch.dict(sys.modules, modules):
            return await async_generate_configuration(
                hass=object(),
                prompt="Warm lighting",
                agent_id="conversation.test",
                context=None,
                entity_inventory=self.entities,
                engine_ids=("spectrum", "bands"),
                existing_sequence_ids={"evening"},
                native_effects={"breathe": "Breathe", "rainbow": "Rainbow"},
                sequence_effect_plugins=[
                    {
                        "id": "breathe",
                        "label": "Breathe",
                        "source": "native",
                        "supports_music_sync": True,
                    },
                    {
                        "id": "rainbow",
                        "label": "Rainbow",
                        "source": "native",
                        "supports_music_sync": True,
                    },
                ],
                ledfx_effects=ledfx_effects,
            )

    async def test_validates_and_uniquifies_generated_sequence(self) -> None:
        result = await self._generate(self.proposal)

        self.assertEqual(result["media_player"], "media_player.spotify")
        self.assertEqual(result["lights"], ["light.living_room"])
        self.assertEqual(result["sequence"]["id"], "evening_2")

    async def test_rejects_entities_outside_home_assistant_inventory(self) -> None:
        proposal = {**self.proposal, "lights": ["light.not_configured"]}

        with self.assertRaisesRegex(ValueError, "not in the Home Assistant inventory"):
            await self._generate(proposal)

    async def test_accepts_only_effects_supported_by_all_selected_lights(self) -> None:
        self.entities[1]["effects"] = ["Colorloop"]
        effect_step = {
            "duration": 2,
            "kind": "home_assistant",
            "effect": "Colorloop",
            "brightness": 120,
        }
        proposal = {
            **self.proposal,
            "sequence": {
                **self.proposal["sequence"],
                "steps": [effect_step],
            },
        }

        result = await self._generate(proposal)
        self.assertEqual(result["sequence"]["steps"][0]["effect"], "Colorloop")

        proposal["sequence"]["steps"] = [{**effect_step, "effect": "Not supported"}]
        with self.assertRaisesRegex(ValueError, "not available"):
            await self._generate(proposal)

    async def test_ai_can_select_a_registered_sequence_effect_plugin(self) -> None:
        proposal = {
            **self.proposal,
            "sequence": {
                **self.proposal["sequence"],
                "steps": [
                    {
                        "duration": 3,
                        "kind": "native",
                        "effect": "rainbow",
                        "color": [255, 255, 255],
                        "brightness": 160,
                        "sync_to_music": True,
                    }
                ],
            },
        }

        result = await self._generate(proposal)

        self.assertEqual(result["sequence"]["steps"][0]["effect"], "rainbow")
        self.assertTrue(result["sequence"]["steps"][0]["sync_to_music"])

    async def test_ai_can_select_only_catalogued_ledfx_effects(self) -> None:
        effect_step = {
            "duration": 3,
            "kind": "ledfx",
            "effect": "spectrum",
            "options": {"blur": 2},
        }
        proposal = {
            **self.proposal,
            "sequence": {
                **self.proposal["sequence"],
                "steps": [effect_step],
            },
        }

        result = await self._generate(
            proposal,
            [{"id": "spectrum", "name": "Spectrum", "category": "Audio"}],
        )

        self.assertEqual(result["sequence"]["steps"][0]["effect"], "spectrum")

        proposal["sequence"]["steps"] = [{**effect_step, "effect": "not_available"}]
        with self.assertRaisesRegex(ValueError, "not available"):
            await self._generate(
                proposal,
                [{"id": "spectrum", "name": "Spectrum", "category": "Audio"}],
            )

    async def test_ai_can_generate_per_light_timeline_tracks(self) -> None:
        self.entities.append(
            {"entity_id": "light.office", "domain": "light", "effects": ["Rainbow"]}
        )
        self.entities[1]["effects"] = ["Colorloop"]
        proposal = {
            **self.proposal,
            "lights": ["light.living_room", "light.office"],
            "sequence": {
                "name": "Room timeline",
                "repeat": False,
                "tracks": [
                    {
                        "id": "living",
                        "name": "Living room",
                        "entity_ids": ["light.living_room"],
                        "clips": [
                            {
                                "id": "loop",
                                "start": 0,
                                "duration": 3,
                                "kind": "home_assistant",
                                "effect": "Colorloop",
                            }
                        ],
                    },
                    {
                        "id": "office",
                        "name": "Office",
                        "entity_ids": ["light.office"],
                        "clips": [
                            {
                                "id": "rainbow",
                                "start": 1,
                                "duration": 2,
                                "kind": "home_assistant",
                                "effect": "Rainbow",
                            }
                        ],
                    },
                ],
            },
        }

        result = await self._generate(proposal)

        self.assertEqual(len(result["sequence"]["tracks"]), 2)
        self.assertEqual(
            result["sequence"]["tracks"][1]["clips"][0]["start"], 1.0
        )


if __name__ == "__main__":
    unittest.main()
