# Phase 12: trip scenarios from 150 MW (YUI, 2026-11-29)

Test: `tests/scenarios/phase12-trips.cjs` (headless, the one world of the app from the same `src/` files the Worker runs; `tools/trace/world.cjs`). Each trip is started as it starts in the plant or on the CRT; nothing is forced.

| Scenario | How it starts | Source of the start |
| --- | --- | --- |
| mft | CRT BOILER EMERGENCY TRIP P.B. | DITL-03F input row 20 M.0530 -> O.0601 (TR253) -> DITL-03A row 14; HMI "MFT-PB" (`hx-page-purge-trip.js` 03F out 18) |
| tt | turbine trip | `AN.turbine('trip')` (TCS trip of the trainer) |
| gen | generator breaker 52G trips, turbine not tripped | trainer fault `gen.52g` |
| bfp | BFWP A trips in the field | trainer fault `mt.bfwpa` (MIT-P1115A), BFWP B on standby AUTO |

## LOGIC (Checks, inside 30 s): 17 / 17 PASS

- mft: MFT = 1; first out = BOILER EMERGENCY TRIP P.B. ON (CRT) alone (DITL-06 row 17 O.0601); coal 0 within 5 s; turbine trip and 52G1 OPEN (DITL-03E row 3).
- tt: turbine off, MW 0; 52G1 opens (IBD TA-6); TURBINE TRIP -> MFT, first out TURBINE TRIP (DITL-06 row 27); HP bypass PCV-MS1020 opens (PICMS1006 MV 91 %).
- gen: 52G1 open; turbine holds its own speed (house load, ~3615 rpm); no MFT at 30 s; coal runs back 89 -> 24 T/H.
- bfp: BFWP B auto start within 5 s; no MFT; feedwater back to 458 of 460 T/H.

Not a bug (found while writing the test): pressing DITL-03A row 14 directly makes the MFT, but the first out then shows LOSS OF ALL FUEL / TURBINE TRIP. That row is the IRP side of the button. The operator button is DITL-03F row 20 (M.0530), which latches the right first out.

## PLANT (`--plant`, sim-tests, 30 .. 300 s): 7 / 12 PASS

Each failure below is in the plant model. The checks stay as they are.

1. **Furnace draft after a trip (AOI, fans / draft).** PICFG108 is in AUTO with SV -16 mmH2O, but the furnace pressure drifts negative and the controller does not bring it back:
   - after the MFT: -16 -> -78 mmH2O in 170 s, while the ID fan MV only goes 66 -> 60 %;
   - after the 52G trip, with coal at 24 T/H: -16 -> -131 mmH2O in 200 s, MV 66 -> 51 %.
   At 172.5 s the furnace pressure L.L. switches PSLL-FG1085 / 1086 / 1087 (DITL-03G rows 22 ~ 24) open. That gives IDF STOP COMMAND M.3432 (DITL-25A rows 11 / 20), and the ID, PA and SA fans all stop.
   The protection logic is right. The drift is not: the ID fan vane moves the furnace pressure too little. This is the same draft stiffness as the Cold finding (`phase11-cold-purge.md`).
   Result: the fans stop 170 s after an MFT or turbine trip, so there is no post purge.
2. **House load after a 52G trip ends in an MFT at 200 s (KANA drum, NANA feedwater, RIN bypass).** By the drawing, both valves open after the trip:
   - the start-up vent PICMS1002: ABC-013 SV CONST 115 kg/cm2 below 76 MW (LC < 76 MW);
   - the HP bypass PICMS1006: ABC-050 SV 109.
   Together they vent more steam than the feedwater brings in. FICFW1007 stays 35 ~ 40 T/H below its SV for minutes (SV 553, PV 513). The drum level falls 0 -> -190 mm in 180 s, the drum level L.L. switches (DITL-03E rows 14 / 15) trip the boiler, and the MFT trips the turbine.
   The same level fall happens after the MFT and after the turbine trip: the level reaches -420 mm while the vent and the bypass are open and no fuel is fired.
3. **Turbine coast-down (RIN, note only, no check).** After the trip the turbine slows down at about 6 rpm/s, from 3600 rpm to 1800 rpm in 5 min. No design coast-down time was found yet. There is no check on it.

BFWP A trip: all PLANT checks PASS (no MFT, level min -20 mm, MW 151).

## Load ramp (operator target MW and rate): ALL PASS

`tests/regress/load_ramp.js` (sim-tests, browser) was broken since GO NO SOP 2026-11-21: it called the removed guide `target`, so HIC-ULD never moved and the load stayed at 150 MW (FAIL "90 MW reached (151.0)"). Now the test sets the HIC-ULD value in MANUAL (its faceplate value; plant.js 3.2.5-beta.9: a hand station in MANUAL holds the operator's value), HIC-MWRL 1.2 MW/min.
- 150 -> 90 MW at exactly 1.2 MW/min (6 MW per 5 min), 90.1 MW at 55 min; 90 -> 150 MW the same way, 149.9 MW.
- MSP within -0.6 .. +0.6 kg/cm2 of its SV, drum level max 20 mm, MST 536 ~ 545 C, RHT 533 ~ 542 C, no trip.

Not tested: Cold to sync (it needs the bed heat-up, blocked by #11 blocker (a)).
