# Phase 11 AOI: the bed heat capacity at the bed temperature (2026-11-29)

- What: `src/analog/engine/cfb.js` has a new `anBedCp(T)`, the cp of quartz at the bed temperature, and `anBedH(T)`, its integral. `unit.js` bed balance: Cb = bed inventory x `anBedCp(U.Tb)` (was x 0.84 kJ/kg K). `anStoredE` (the stored-heat read of the sweep judge) uses `anBedH(U.Tb)`, the same integral the scan uses. `AN_BB.cpS` 0.84 stays only as the base of the solids anchor cSol (a duty CALC, not changed).
- Why: 0.84 is the cp of quartz near 100 C. The bed runs at ~870 C, where quartz is ~1.17, so the bed heat capacity in the balance was 28 % low (MEI mei-storage-time-constants-2026-11-29.md, AOI aoi-heat-storage-vs-design-2026-11-29.md).
- Source (material property): NIST Chemistry WebBook SRD 69, silicon dioxide (quartz), Shomate equation (Chase 1998, NIST-JANAF 4th ed.). Alpha quartz 298 ~ 847 K, beta quartz 847 ~ 1996 K, M 60.0843 g/mol. CALC: 25 C 0.742, 500 C 1.203, 860 C 1.170 kJ/kg K. The bed is the FHI P2S7 Tab 3 sand plus ash. The ash has no design cp (NO-SOURCE), so quartz is used for the whole bed. No latent heat at the alpha / beta change, in the scan or in anStoredE.
- Effect: Cb appears only in dTb/dt, so steady states do not change (no re-settle of st150 needed). The bed answers ~35 % slower. The linear loop rates this term as weak: PM moves less than 1 deg (aoi-linear-loop-model-2026-11-29.md).
- Tested: sweep leg D (60 -> 45 MW from sp60 of main 57f6332), headless, this branch and main bda3a256 side by side:
  - Before (main): 13 PASS / 8 FAIL / 1 not judged.
  - After (this change): 12 PASS / 9 FAIL / 1 not judged.
  - The one row that changes is main steam flow: from 109 / 109 to 99 / 104 minutes, worst 154.7 against 150.0 +3 % at 45 MW. The cause is the 45 MW hold swing that main already has (coal 28.2 ~ 35.0 T/H; operator hand firing in part1, SUZU's item). With the slower bed it grows a little (coal 26.9 ~ 36.2, steam peak 154.66 against 154.29).
  - All other rows: within 0.8 C / 0.5 %. The behaviour gate of Checks covers the 150 MW hold for 20 min.
  - Team decision (phase thread, 2026-11-29): correct physics is kept; the 45 MW swing stays SUZU's item. Not tested: legs A ~ C.
