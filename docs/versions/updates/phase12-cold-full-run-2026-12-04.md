# Phase 12: full Cold run on today's main (YUI, 2026-12-04)

Scope: test only. No logic, tag, alarm or model change.

## Result

| Stage | Result |
|---|---|
| Stage 2, from cold-coal-permit-40ksc | PASS |
| Stage 3 | PASS: HP turbine warming 210 min (AMBIENT COLD), roll at minute 358, soak at 1800 rpm, 3600 rpm, sync, 45 MW |
| Stage 4 | PASS: three feeders, start-up burners out (oil 0), 45 MW and MSP held 30 min |
| Stage 5 | FAIL: drum L.L. MFT at minute 36 ~ 37, when HPH No.1 (DITL-94) comes in at 45 MW |

Saves (project files `phase12/`):

- `cold-45mw-1feeder-2026-12-04.json`
- `cold-45mw-burners-out-2026-12-04.json`
- `cold-45mw-heaters-m20-before-LL-2026-12-04.json`

## Test fixes

1. **Stage 3 is resume-safe.** A save already on the main level valve (LICBR1001A AUTO) keeps it. Forcing the start-up valve LICBR1001B AUTO as well made the two valves fight (level ±145 mm, L.L.); the 12-02 app gives the same result. The minute limit is now 900, because the cold roll needs more than 600 min.
2. **Last start-up burner needs PA first.** With all oil valves closed, PRIMARY AIR FLOW L.L. (ABC-007 n72 < 200 T/H, TON 5 s, M.3131 → DITL-03F row 17) is an MFT. `burnersOut` raises PA (FICFA1071) above 230 T/H before the last burner goes out. Before this fix: PA 187 T/H, MFT.
3. **Stage 5 hand coal while the heaters go in uses the pressure-rate rule** (as stage 6 at 45 MW).

## Not fixed: drum L.L. at heater cut-in (evidence for the feedwater owner)

From the minute 20 save (probe `phase12/probe-drum-ll-heaters-2026-12-04.cjs`, coal held at 42.3 T/H), after DITL-94 opens:

- HPH outlet: 81 → 189 °C.
- Steam flow Qs: 140 → 245 T/H at a constant 45 MW.
- MSP: 115 → 136.

FICFW1007 (REM, 3-element) did not follow the steam:

- Its SV fell 164 → 85 T/H while Qs rose to 223 T/H.
- The pump flow `fwQp` stayed at 151 T/H.
- The level went +90 → −98 → −214 → L.L.

Open question: which steam flow signal does the FICFW1007 3-element SV use, and why does it read ~85 T/H at Qs 223 T/H?

Stage 4 → 5 also ran on 12-03 from the old 45 MW save. The drum swung −143 / +118 mm there, with no L.L.
