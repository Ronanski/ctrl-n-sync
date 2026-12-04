# Phase 12 Cold run: stage 5 heater cut-in coal and master hand-over (2026-12-04)

Test only (tests/scenarios/phase12-cold/5-load-to-150mw.cjs); no app logic or model change. Follows phase12-cold-full-run-2026-12-04.md.

## heater cut-in solved, the hand-over after it still swings

- **FICFW1007 SV.** The SV is SUM(SI0246, LICBR1001.MV). SI0246 is 0.9 × FIQMS1031.PV (main steam flow FT-MS1031, the SQRT out of ABC-001C) after a lag. The signal is correct: 153 T/H was the real steam out.
- **Drum L.L. at HPH No.1 cut-in.** The feedwater rose 81 → 189 °C in 7 min. That is about +30 % steam at the same coal, because (h_s − h_fw) falls from ~2470 to ~1890 kJ/kg. The hand coal had also risen while MSP fell, so MSP went 117 → 133 and the drum shrank to L.L.
- **Fix (stage 5).** While the heaters go in, coal follows the feedwater enthalpy: coal × (h_s − h_fw new) / (h_s − h_fw old), with h_fw ≈ 4.2 T and h_s ≈ 2690 kJ/kg, plus the pressure-rate trim. All heaters went in with no trip: MSP 115 ~ 127, drum +85 / −96 mm.
- **Still failing.** Handing the coal back to the masters at a fixed minute 40 swung MSP 84 → 135 (drum L.L. at m73). Waiting for MSP 123 ± 3 and steady for 5 min still swung it 126 → 110 → 131 (drum L.L. at m65). The hand coal trim (Kp 1.2 T/H per kg/cm2 per minute) is too strong for the 10 ~ 15 min coal-to-pressure lag. Next: a smaller trim during the hand-over.
