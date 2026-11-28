# Phase 11 FEEDWATER: the HP heaters at their specified TD / DC at every load (NANA, 2026-11-29 PHT)

Item 17 of the design-rate sweep (final feedwater temperature 210 / 276, worst 214.7 vs 210.7 C at 51 % load).

## Root cause
The HP heaters were run alone at the exact heat balance inputs (HB PPE-14-0725 R1 cases 1, 4 ~ 7). The final feedwater was +2.0 ~ +2.6 C at 30 ~ 60 % load.
- The three-zone e-NTU heater (UA of the design point x (feedwater / design)^0.8) gave a terminal difference that grew with falling load: No.2 HPH -1.4 C at 60 % and -1.8 C at 30 %.
- The heater is specified at TD 0 (No.2) and -1.1 (No.1), with DC 5.6 C, at EVERY load: HB PPE-14-0725 R1 for every case, and the FHI purchase spec K1AU3-D2-0-036 R0 duty table at 100 / 85 / 50 / 40 % and VWO (YUA PC read, /mnt/project-files/yua-hph-partload-2026-11-29.md).
- On the falling ramp, the heater and deaerator storage lag adds +0.5 ~ +1.3 C on top. That is physics and is not changed.

## Changes (fw.js)
- anHpSolve: feedwater out = Tsat(shell) - TD, drain out = feedwater in + DC, and extraction from the heater energy balance. The shell pressure line law (m^2 v) and the MOV are unchanged.
- The three-zone e-NTU (anHpGeo, anHpEff, AN_HP.m0 / nRe, the zone temperatures in AN_HP.h) is deleted. There is one path.
- The metal / water lag (anHphStep) is unchanged.

## Tested (headless)
- The heaters alone at the HB inputs: final 245.39 / 218.58 / 210.24 / 200.71 / 189.34 C against HB 245.4 / 218.0 / 209.6 / 200.0 / 188.6 (cases 1, 4, 5, 6, 7).
  - The +0.6 ~ +0.7 C left is the extraction line drop. The HB uses a flat 3 %; the m^2 v gas-line law gives about 2 % at 60 % load.
- tests/lanes/fw (4 lanes): PASS.
- Guards: no-snapshot, no-fit, one-path, u-const: pass.
- 150 MW start held 30 plant min (E.step 150 x 0.5 s): MW 151.0, no trip, final feedwater 245.7 C (HB 245.4), No.1 out 196.1.

## Not tested
- The live app.
- The 45-150 MW sweep (the phase thread's save point round on main).

## Left
- The extraction line drop: flat 3 % (HB) against the m^2 v law. The physics is kept, as on the LP heaters.
