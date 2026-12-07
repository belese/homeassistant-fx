"""Direct WLED real-time UDP output."""

from __future__ import annotations

import asyncio

from ..core import LightFrame

_WLED_DRGB = 2
_WLED_DNRGB = 4
_REALTIME_TIMEOUT_SECONDS = 1
_DRGB_MAX_LEDS = 490
_DNRGB_MAX_LEDS_PER_PACKET = 489
_MAX_LED_COUNT = 65535
_MIN_FRAME_INTERVAL = 0.02


class WledRealtimeOutput(asyncio.DatagramProtocol):
    """Stream uniform RGB frames using WLED's documented UDP protocols."""

    def __init__(self, host: str, port: int, led_count: int) -> None:
        if not host.strip():
            raise ValueError("WLED host must not be empty")
        if not 1 <= port <= 65535:
            raise ValueError("WLED UDP port must be between 1 and 65535")
        if not 1 <= led_count <= _MAX_LED_COUNT:
            raise ValueError(f"WLED LED count must be between 1 and {_MAX_LED_COUNT}")

        self._host = host.strip()
        self._port = port
        self._led_count = led_count
        self._transport: asyncio.DatagramTransport | None = None
        self._connection_error: Exception | None = None

    @property
    def min_frame_interval(self) -> float:
        """Return the 20 ms WLED realtime cadence (up to 50 frames/s)."""
        return _MIN_FRAME_INTERVAL

    @property
    def available_effects(self) -> tuple[str, ...]:
        """Direct realtime UDP accepts RGB frames, not named device effects."""
        return ()

    @staticmethod
    def build_packets(frame: LightFrame | None, led_count: int) -> tuple[bytes, ...]:
        """Create DRGB/DNRGB packets, splitting large strips as required."""
        if not 1 <= led_count <= _MAX_LED_COUNT:
            raise ValueError(f"WLED LED count must be between 1 and {_MAX_LED_COUNT}")

        if frame is None:
            rgb = (0, 0, 0)
        else:
            scale = frame.brightness / 255
            rgb = tuple(round(channel * scale) for channel in frame.color)

        if led_count <= _DRGB_MAX_LEDS:
            return (
                bytes((_WLED_DRGB, _REALTIME_TIMEOUT_SECONDS))
                + bytes(rgb) * led_count,
            )

        packets = []
        for start in range(0, led_count, _DNRGB_MAX_LEDS_PER_PACKET):
            count = min(_DNRGB_MAX_LEDS_PER_PACKET, led_count - start)
            packets.append(
                bytes(
                    (
                        _WLED_DNRGB,
                        _REALTIME_TIMEOUT_SECONDS,
                        (start >> 8) & 0xFF,
                        start & 0xFF,
                    )
                )
                + bytes(rgb) * count
            )
        return tuple(packets)

    async def async_write(self, frame: LightFrame | None) -> None:
        """Send a frame to the configured WLED device."""
        if self._connection_error is not None:
            error, self._connection_error = self._connection_error, None
            raise OSError(
                f"Could not send real-time frames to WLED {self._host}"
            ) from error
        if frame is None and self._transport is None:
            return
        if self._transport is None:
            loop = asyncio.get_running_loop()
            transport, _ = await loop.create_datagram_endpoint(
                lambda: self,
                remote_addr=(self._host, self._port),
            )
            self._transport = transport

        for packet in self.build_packets(frame, self._led_count):
            self._transport.sendto(packet)

    def error_received(self, exc: Exception) -> None:
        """Retain asynchronous UDP errors for the next frame write."""
        self._connection_error = exc

    def connection_lost(self, exc: Exception | None) -> None:
        """Allow the transport to be recreated after a socket failure."""
        self._transport = None
        if exc is not None:
            self._connection_error = exc

    async def async_close(self) -> None:
        """Close the UDP socket if one was opened."""
        if self._transport is not None:
            self._transport.close()
            self._transport = None
