# Phase 14: I/O station unsure 8 -> 0 (2026-12-12)

- `tools/trace/trace.cjs`: the sootblower sheets DITL-80x are station 102 (all 230 sootblower points of the I/O list are STN102). Before, trace could not tell their station and matched 8 points by guess.
- `src/world/field/boiler.js`: the IDF VCB ON contact MIV-F1056-1 (IO list STN103 I.0044) gets its own field row, like the PAF / SAF / FA blower VCBs (VCB ON = DITL-25A running and no field trip). Before, it only looked linked through a wrong-station match on DITL-80Q.
- Trace baseline: io.linked 1881 -> 1887, io.value 2301 -> 2306, mem.onSheet 3073 -> 3227, io.onDrawing 129 -> 127, B2 6 -> 0.
- ACCEPTANCE row 84 note updated.
