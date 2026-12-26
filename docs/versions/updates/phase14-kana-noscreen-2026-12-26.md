# KANA 2026-12-26: plant-screen values on the drum / water side (AOI screen audit)

Source of the list: AOI screen audit (no-snapshot list read line by line).

- Drum blowdown note (hmi-op.js anBlowdown): said "25 T/H from 03.png". It was only a note; the value in use is the CBD
  design 15 T/H (MB-019 item 22, plant.js AN_CBD_DESIGN, since 3.2.3-beta.66). Note corrected; no value changed.
- Drum level transmitter LT-BR1001-2 (unit.js): it read the mean of LT-BR1001-1 / -3 plus an offset taken from the start state,
  which came from a plant screen (2 mm against 0 / 8 mm). DERIVED: one drum, and the three transmitters have the same range
  -422 ~ 820 mm (IO list STN101 AI0130 / AI0258 / AI0386), so the offset is 0. At the 150 MW start it was -6.2 mm (raw).
- Demi water tanks T-0708A/B (cooling.js): 13.8 / 13.7 m from a plant screen -> AN_MU_LV 14.0 m, DERIVED from the tank drawing
  K1AU3-S0-1330 R1: 1,500 m3 effective over ID 11,400 mm = 14.70 m above the bottom plate, less the LT zero at tap N9
  (0.70 m above the bottom). The model keeps the tanks full (the water treatment is not modelled); the drawing prints no NWL.
  Kept outside AN_MU, because a save carries AN_MU. PT-MU0709 at 150 MW: 7.85 -> 7.87 kg/cm2.
- Make-up pump suction strainer DP 0.03 kg/cm2: no strainer data in the docs (pump package D1-0-032, FHI strainer list D2-0-052).
  It stays marked SNAPSHOT-TO-REPLACE: main closed another cooling.js NO-SOURCE line meanwhile (file baseline 8), so a
  NO-SOURCE mark here is over the ratchet. DITL-112 gives only its DP alarm 0.8 kg/cm2.
- Aux cooling water pump strainer DP 0.27 kg/cm2: also no data in the docs. It stays marked SNAPSHOT-TO-REPLACE, for the same ratchet reason.

Checks (after merging main 12-27): no-source PASS 78 (baseline 78); no-snapshot PASS 226 (baseline 228). Tests mu_ccw_model, fw_page_values, field_valves:
ALL PASS (start: the 150 MW start state st150).
Not tested: the Hot / Warm saves on this change (they are made on main without it; the drum level reading moves by a few mm).

ACCEPTANCE (coordinator 2026-12-26 9:21 PM): the backpass gas film uses AIR properties; real flue gas gives 1-4 % less film (NIST gases), so it is recorded as a known form error with its size, NOT the economizer cause. No trial; the economizer row stays open, not explained.
