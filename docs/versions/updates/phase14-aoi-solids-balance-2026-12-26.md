# Phase 14 AOI 2026-12-26: the bed solids balance (sweep S)

What the operator sees: more bottom ash reaches the bed (the CaSO4 the limestone makes now has weight), so the furnace DP climbs
to the ash cooler SPEED CONTROL band sooner, and the bed DP controller holds it as the DCS logic intends.

- `src/analog/engine/cfb.js` AN_BI / anBedStep: the SO3 the lime takes up (CaO + SO2 + 1/2 O2 -> CaSO4) joins the solids: coal burnt x
  1.49 % S x the capture (1 - soxF) x 80.06 / 32.06. The gas side (SO2 and O2 taken) and the heat (unit.js qLm) were already counted;
  only the mass was missing. Bottom share kB 0.20 -> 0.30: FHI bottom ash 4,950 kg/h (D2-0-010 p.3) / (4,950 + fly ash 11,500, D2-0-017
  p.3) = 0.30, and the FHI test procedure 70 / 30 (two FHI documents; the 20 % of ASH L5-1 is not shown for this coal and duty).
- Check of the form at the FHI design point (CALC, not a fit): coal 89 T/H, ash 6.82 %, limestone 12 T/H (Fig 13, CaCO3 93.66 %),
  capture 92.3 %: ash 6.07 + CaO and inerts 7.06 + SO3 3.06 = 16.18 T/H vs printed 16.45 (1.6 %); without the SO3, 13.1.
- AN_PSD (equilibrium bed size): the same bottom share (AN_BI.kB) and the design SO3 on the lime class. phi at 50 / 70 / 90 % gas
  velocity 0.0052 / 0.0417 / 0.3188 -> 0.0056 / 0.0450 / 0.3229.
- `src/data/st150.txt` re-settled on this code (`node tools/steady150/settle.cjs 90`).
- Paper and expected effects before the run: project files `phase14/aoi-diag-2026-12-25/J3/PAPER-solids-balance-2026-12-26.md`.
- Merge rule (coordinator): judged against sweep B (main + PR 974) from their own 150 MW starts; no row that passes on B may fail, and
  the lowest bed on 90 -> 45 MW is no lower than B's.
