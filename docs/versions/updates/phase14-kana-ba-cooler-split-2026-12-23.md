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

## Standby pump trip check (same PR, KANA 2026-12-23 evening)

Save point: phase14/cold-150mw-lineup-held-2026-12-22, headless, one field trip of the running machine (ELECTRIC TROUBLE flag of its
sheet, as the Faults menu), 60 ~ 90 s each. With the on-load line-up of `tests/scenarios/phase12-cold/lineup150.cjs`:

| Running machine tripped | Standby start | Held |
| --- | --- | --- |
| BFWP A aux. lube oil pump A (DITL-22) | before: none, BFWP A tripped at 6 s on LUB. OIL PRESS. LOW, BFWP B started 7 s; after the fix: LOP B 1 s | yes, BFWP A stays |
| PAF lube oil pump A (DITL-24) | B 1 s | yes |
| Seawater booster pump A (DITL-30) | B 1 s | yes |
| Diesel oil pump A (DITL-31) | B 1 s | yes |
| Make-up water pump A (DITL-112) | B 1 s | yes |
| FA blower A (DITL-28A) | B 1 s | yes, 148.7 MW |
| Seawater pump A (DITL-29A) | before: B 1 s, but the booster pump A stopped (no SWP RUNNING in that scan, DITL-30 rows 17 ~ 19) and no booster took over; after the fix (two SWP running): C 1 s, booster stays | yes |
| CEP A, BFWP A, ACWP A, MOP-A (earlier today) | 1 / 2 / 1 / 2 s (EOP) | yes |

Fixed in the line-up (test operator):
- `stby`: the four BFWP auxiliary lube oil pumps to AUTO (M.1082 / 1092 / 1052 / 1062; all four AUTO in the 150 MW start).
- `two`: the seawater pumps run two at load (Sea Water Mass Balance K1AU3-MB-020: 2 x 18,900 m3/h = 37,800 m3/h normal; the 150 MW start
  runs two). The next stopped pump goes to MANUAL and START (the DCS START is taken only in MANUAL), the last one to AUTO. With two
  pumps the unit gives about 0.7 MW more (149.0 -> 149.7 MW, condenser).

Not a line-up gap:
- Control oil pump A: the TCS sheet TCE305 starts COP-B on COP-A discharge LOW while A runs, or on COP-A MOTOR ELECTRICAL TROUBLE. The
  model has no single-pump fault for the TCS pumps (only the black-out); a forced stop without that signal leaves B stopped and the
  turbine trips on control oil. Listed for the turbine owner, not changed here.
- No vacuum pumps (steam jet air ejectors) and no generator seal oil in this plant model; the gland steam exhauster is a single machine.

Warm and Hot saves (src/data/stwarm.txt, sthot.txt) and the 150 MW start: the same MOV sheets in MANUAL and the TCS standby pumps in
MANUAL; the BFWP lube oil pumps and the seawater pumps are already right there. The Warm / Hot chain runs the same on-load step of
base.cjs (above 40 MW with coal), so it gets the same line-up.
