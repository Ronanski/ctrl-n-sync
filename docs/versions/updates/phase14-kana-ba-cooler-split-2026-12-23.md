# Bottom ash cooler water circuits: one outlet temperature, from the design heat balance (KANA, 2026-12-23)

What changed (comment and source label only, no behaviour change):
- `src/analog/engine/model/cooling.js` (AN_BAC): the casing and shaft cooling water outlets share one temperature. Before, this
  was marked NO-SOURCE ("the shell / shaft split of the 3 kg/s is not in the spec"). Source now: Mass Balance K1AU3-MB-021 p.13
  gives each cooler casing 8 + shaft 12 T/H, both 34 -> 62 C (Raumaster P&I P1129465: 33 -> 60 C). Equal temperature rise means
  the heat splits as the water (40 / 60 %), so one outlet temperature for both circuits is the design.
- `src/world/world.js` sootblower lance speed 50.8 mm/s: cross-check added from the IK4M manual text (42.3 mm/s at 50 Hz, 4-pole;
  the plant is 60 Hz, 42.3 x 60 / 50 = 50.8). Same value, second source.
- No-source baseline 111 -> 110.

Also checked (no code change): aux steam TT-AS1001 falls below 350 C at 150 MW once PICAS1005 (cold reheat supply, SV 10.2) is
in AUTO: PCV-AS1010 (PICAS1004, SV 10.0) closes, the main steam pipe has no flow and cools at its heat loss (~0.4 C/min); the
header stays 348 ~ 351 C. TICAS1001 winds up, as drawn (ABC-033: the PID has no tracking input). Save point:
phase14/cold-150mw-lineup-held-2026-12-22, headless 8 min.

Tests: `node tools/check/no-source.cjs` PASS 110. No plant behaviour changed, so no scenario run.
