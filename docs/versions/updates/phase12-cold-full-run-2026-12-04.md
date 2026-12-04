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

## Update 2026-12-04 evening: heater cut-in solved, the hand-over after it still swings

- **FICFW1007 SV.** The SV is SUM(SI0246, LICBR1001.MV). SI0246 is 0.9 × FIQMS1031.PV (main steam flow FT-MS1031, the SQRT out of ABC-001C) after a lag. The signal is correct: 153 T/H was the real steam out.
- **Drum L.L. at HPH No.1 cut-in.** The feedwater rose 81 → 189 °C in 7 min. That is about +30 % steam at the same coal, because (h_s − h_fw) falls from ~2470 to ~1890 kJ/kg. The hand coal had also risen while MSP fell, so MSP went 117 → 133 and the drum shrank to L.L.
- **Fix (stage 5).** While the heaters go in, coal follows the feedwater enthalpy: coal × (h_s − h_fw new) / (h_s − h_fw old), with h_fw ≈ 4.2 T and h_s ≈ 2690 kJ/kg, plus the pressure-rate trim. All heaters went in with no trip: MSP 115 ~ 127, drum +85 / −96 mm.
- **Still failing.** Handing the coal back to the masters at a fixed minute 40 swung MSP 84 → 135 (drum L.L. at m73). Waiting for MSP 123 ± 3 and steady for 5 min still swung it 126 → 110 → 131 (drum L.L. at m65). The hand coal trim (Kp 1.2 T/H per kg/cm2 per minute) is too strong for the 10 ~ 15 min coal-to-pressure lag. Next: a smaller trim during the hand-over.
