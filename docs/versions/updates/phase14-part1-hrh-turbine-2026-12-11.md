# Phase 14 prep: hot reheat temperature at the turbine read by the Part 1 tool (2026-12-11 PHT)

The Part 1 row "Hot reheat ... °C at the turbine" had no reading (`measured: false`). The IP turbine of the model takes the reheater
outlet steam as its inlet (turbine.js, U.hxO.rh). The hot reheat line heat loss is 87 kW at MCR = 0.35 C (RIN insulation read,
HRH BOM K1AU3-MM-102), under the 1 C of the reading, so `tools/accept/part1.cjs` now reads Thr = the reheater outlet.

From the Part 1 runs on main (60 / 180 min settle, `part1-2026-12-07-*`): 45 MW 490.8 / 492.3, 90 MW 536.2 / 533.5, 150 MW
538.4 / 538.4 against HB 505 / 538 / 538 +-5. 90 / 150 MW pass. 45 MW: the DCS set point of the RH outlet at 45 MW is 488 C
(ABC-020 S2-LN6) and the plant holds it (ACCEPTANCE rule 5: logic governs set points); the row stays open, no target changed.
