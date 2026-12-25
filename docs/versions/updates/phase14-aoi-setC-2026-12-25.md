# Set C: as-built furnace surface, no fitted panel anchor (AOI + KANA, 2026-12-25)

What the operator sees: at 90 MW the main steam, the SH outlet, the bed and the furnace exit now reach design (540.4 / 872.6 / 742.7).
At 150 MW the SH spray is 14.1 T/H (design 12.4) and the furnace exit 845.8 (840). At 45 MW the main steam is still short (495.9 vs 505).

Changed:
- boiler.js / unit.js: air nozzle DP 550 mmH2O at MCR PA, square law (FHI K1AU3-D2-0-003 R0 p.2). The furnace DP taps (windbox,
  E2-0-102 p.42) read bed + nozzles.
- cfb.js:
  - bed reference 131.9 t (D2-0-003);
  - as-built SH panels (K1AU3-B-0-003 p.7): 973.9 m2, lane 577.9 mm, view factor 0.374;
  - the 6 in-furnace evaporator panels as their own surface (K1AU3E-201, B-0-005 p.11): 423 m2, sink = drum water;
  - the fitted 62.5 MW panel anchor is OUT. One solids level hS 0.0998 kW/m2K at phi 1, the same per m2 on walls, evaporator panels
    and SH panels, from the design furnace heat balance (221.9 MW). The rows this level pins (MCR furnace exit, total furnace duty)
    rest on that design balance; they are not independent proof. SH panel share at MCR 68.96 vs 72.8 MW = a 5 % MISS.
- hx.js (KANA): finishing SH F3..F1 and reheater R4..R1 as counterflow sections. The CFV keyframe state moves to U.hxM.

Tested (no refit):
- Settled judge on the sourced set points, beside main (phase14/aoi-sourced-sv-judge-2026-12-25.md):
  - no trip;
  - rows passing per load 45 / 90 / 150: main 21 / 20 / 26, Set C 20 / 23 / 26;
  - rows passing at all three loads: 17 each.
- Load-down 90 -> 45 MW with the stage 6 operator (PR 939), from the Set C 90 MW save:
  - PASS, no trip;
  - lowest bed 732.3 C, 32 K above the 700 C coal-firing trip (main 748.3);
  - 60 -> 45 MW in about 38 min.
- 150 MW pressure step (PIC-COBM SV +2):
  - peak-to-peak per 15 min: 3.02 / 0.08 / 0.03 / 0.02 / 0.01 (main 2.95 / 0.16 / 0.03 / 0.02 / 0.01);
  - decays, no worse than main.
- no-fit, no-snapshot, one-path, u-const, port-readers, operator-numbers, no-source: PASS. keyframe: PASS (CI=true, earlier run).

Not tested: a full Cold run. The start saves (150 MW, Hot, Warm) are remade next, on this furnace with the sourced set points.
Open: 45 MW main steam, bed and exit (phase14/aoi-45mw-paper-2026-12-25.md). No published solids profile reaches the 150 MW
panel-zone density.

## 150 MW start save remade on Set C (2026-12-25)
- src/data/st150.txt settled 91 plant min headless on Set C from main's start (bed 220.9 t), first 1 min with new INIT `bed-t0`
  (tools/steady150/init/bed-t0.js: the bed reference moved from 194.2 t, nozzles counted as bed, to AN_BI.t0 131.9 t over the grate,
  D2-0-003; the same furnace DP now means a bed lighter by 131.9 / 194.2, so the saved bed is carried by that ratio. It must be the first
  minute: once the furnace DP passes the SPEED CONTROL limit 1900 the DCS holds all four ash coolers at speed until the DP is under 1600,
  DITL-21C / 21D; a later carry left that latch set and the ash cooler inlet test found no idle cooler). End bed 151.9 t, bed 870.3 C.
  Then 10 min with INIT `station-sv` (tools/steady150/settle.cjs: every station SV of
  tools/model/station-sv.cjs put on its sourced value before the first scan; was the control-room screen values, e.g. TICBR1140 462 -> 489),
  then 80 min plain, then 1 min with INIT `lpb-tamb` (KANA 2026-12-25: the LP bypass pipe at the ambient when no LP bypass flow and no hot-well spray, DERIVED from
  the unit.js energy balance). End: 151.0 MW, drum 143.09, main steam 126.58 kg/cm2, flat over the last 30 min.
- Checked: every sourced SV in the save equals its list value (TICHR1002 / TICLO1002 have no SV on a faceplate sheet: REM / LOGIC).
- Local: tests/lanes/qa/pid-sv PASS, tests/lanes/model/turbine-scenarios PASS (MW held 151.6 in the MSV test), balance-steady RH spray PASS;
  balance-steady pegging case: minute 1 res 1.256 T/H (limit 1), signed mean 0.241 (limit 0.5). With the sourced aux SVs (PICAS1004 10,
  PICAS1005 11) the main steam to aux valve now opens in this case (4.1 T/H, then 0): the open drum / SH store item on a main steam draw
  (KANA). No test changed.
- On the remade start: tests/lanes/boiler/ash-cooler-inlet PASS (an idle cooler found), ash-cooler-select PASS.
- Then 4 min plain (settle 1 x 4; written as 2 here before: the stop of the settle loop missed, so 4 ran; the save was checked again, still in the filling phase, LS80 [] / LS100 [5,4]): the save of minute 101 was taken in the middle of the limestone conveying cycle (vessel PT-LM1811
  0.97 kg/cm2, DITL-LS80 sequence rows 2 ~ 5 on). The app's own Start (AN.loadStart) carries the logic with it and the rotofeeder ran on
  (10 min checked), but the tests' start (AN.plantLoad150 + DITL150.apply: plant state + the static line-up) reset the sequence against a
  pressurised vessel and the rotofeeder stopped (tests/regress/limestone.js, CI lanes 3). Two minutes later the cycle is in its filling
  phase (LS80 rows off, LS100 rows 4 / 5 on, as in main's start); nothing else changed. tests/regress/limestone.js ALL PASS,
  ash-cooler-inlet PASS.
- tests/regress/fw_page_values.js (core): its spray check was written on the old start with the screen SV TICBR1140 462 (No.1 spray MV
  above 22 %, valve (2) full, > 5 T/H). On the sourced SV 489 the start holds MV 8 %: valve (2) 36.2 %, valve (1) 0, 2.4 T/H, exactly the
  split range. The check now tests the split range (LN46 / LN47, fx-info.js) at the MV the start holds, +-1 %, and a flow whenever a valve
  is open; the BFWP-suction-closed part is unchanged. Local: ALL PASS.
- tests/lanes/boiler/ash-cooler-select.cjs (lane 4): it leaned on the old start having all four ash coolers MANUAL (a screen state).
  From that same old start on this code, the ash cooler logic puts A ~ D in AUTO within 2 min by itself (headless, minute 1: A, B;
  minute 2: all four), so the new start has them AUTO. The case now sets each cooler's mode both ways (AUTO / MANUAL forced), so it
  tests the first-AUTO switch (ABC-009A B32) from any start. Local PASS.
