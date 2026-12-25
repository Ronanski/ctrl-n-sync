# TRIAL, NOT FOR MERGE (AOI 2026-12-25): as-built backpass + SH panel steam side from the tubes

Kept on a branch so a container reset cannot lose it. Judged only by a diagnostic at FHI furnace air against current main.
- As-built backpass banks (`hx.js` gR / gF / gE): drawn row counts (R-3 25.25, R-4 24.59, R-5 23.41, R-6 22.75; S-35 20.74, S-36 22.00,
  S-37 25.26; Eco 3 40.00, Eco 2-S 10.69, Eco 2-R 17, Eco 1 21), zoned pass walls, Eco 1 duct (PC read phase14/pc-reads-2026-12-25/).
- Deposit rInf by the MCR rule: 0.0083 m2K/W gives AH gas in 322 C at the FHI design point (addendum 11).
- SH panels P1 / P2 steam side from the tubes (140 tubes x 29.2 m per group, Gnielinski film ~ m^0.8, wall k) instead of the fixed form.
Not in it: furnace total heat change, flat solids profile, coal heat above the bed (all parked).
- 12-26: cyclone post-combustion AN_PC.f 0 (was 2.72 %, derived on the retired panel anchor; it put the backpass gas 43 C above the
  furnace exit), and rInf 0.0066 re-derived in the FULL model at near-FHI air (AH gas in 321.8; 0.0083 gave 331.9). Diagnostic runs:
  project files phase14/aoi-diag-2026-12-25/ (DPC, DPC66).

- 12-26 3:09 AM PHT: `src/data/st150.txt` re-settled for the trial model (`node tools/steady150/settle.cjs 90`, from the current st150 save point). Last 20 min steady: MW 151, MSP 126.58 kg/cm2, main steam 462.6 T/H, drum 143.09. This is the fix for the core steadiness check (band stays 6). Log: project files `phase14/aoi-diag-2026-12-25/st150-trial-settle.log`.
