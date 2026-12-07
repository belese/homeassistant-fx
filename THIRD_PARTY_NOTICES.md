# Third-party notices

## LedFx

The spectrum engine adapts the RGB channel mapping and transient calculation
from `LedFx/ledfx/effects/spectrum.py` by the LedFx contributors. The adapted
implementation is in `custom_components/homeassistant_fx/engines/spectrum.py`; it has
been rewritten to consume normalized scalar audio features and emit a single
Home Assistant RGB frame.

LedFx is licensed under GNU GPL version 3. The upstream project and license are
available at:

- https://github.com/LedFx/LedFx
- https://github.com/LedFx/LedFx/blob/main/LICENSE.txt

This project is distributed under GPL-3.0-only. No LedFx runtime dependency is
included.
