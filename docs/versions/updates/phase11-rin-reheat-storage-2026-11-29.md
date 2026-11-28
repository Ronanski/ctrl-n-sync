# Phase 11 RIN: reheat steam storage from the design volumes (2026-11-29)

## What changed
- turbine.js: AN_VLV.Crh = 400 (T/H) x s per kg/cm2 is deleted. It was NO-SOURCE ("piping volume about 200 m3"). It is replaced by tbCrh(U, P), the steam stored per kg/cm2 of hot reheat pressure, computed from the design volumes AN_RHV at the IF97 density of each scan:
  - cold reheat piping 24.1 m3 (ISO, YUA read rin-turbine-volumes-2026-11-28);
  - reheater 60 m3 (FHI P2S8 T8 Tab 2, hydro test 60,068 kg);
  - hot reheat piping 36.4 m3 (ISO) plus the CRV to IP leads 1.1 m3 (DERIVED, OL E-E).
- At 150 MW this is 38.2 kg per kg/cm2 = 138 (T/H) s per kg/cm2 (CALC), 2.9 times smaller than before.
- unit.js: the reheater mass balance (U.rr) now reads tbCrh, and the note is updated.

## What the operator sees
- The steady state does not move: the 150 MW start holds the same values (20 min hold, below).
- The IP / LP part of the MW now follows a valve move in about 12 s instead of 36 s. Load steps and the load rejection are a little faster.

## Tested
- Build, no-fit, no-snapshot, one-path and u-const pass.
- 20 min hold at 150 MW from st150 (main vs this branch): MW 151.0 flat, MSP 126.58, MSF 459.6, rr 0.98463 against 0.98463. No trip on either.
- Leg A of the sweep (150 -> 120 MW, part1 STOP_AT 120, 64 plant minutes, sweep-judge), main bda3a25 against this branch:
  - Curves PASS 15 / FAIL 7 on both.
  - Cold reheat temperature: 50 -> 56 of 64 minutes inside.
  - Main steam temperature at the turbine: 56 -> 57.
  - Turbine heat rate: 60 -> 50 (FAIL on both). On the ramp the heat rate is +5 to +6 kcal/kWh (+0.3 %) at the same MW, with the main steam flow about +1 T/H.
  - Every other row is the same within 0.3 %.
- Why the heat rate moves: the old 400 stored about 3 times the steam the reheat volumes hold. On the 1.2 MW/min ramp down, the reheat pressure falls about 0.0046 kg/cm2/s, so the reheater gave out about 1.8 T/H of stored steam to the IP / LP turbine; now it gives 0.63 T/H. That extra 1.2 T/H of free steam made the old ramp heat rate look about 0.3 % better than the volumes allow. The heat rate judge corrects the feed heating storage on a ramp, but not the reheat steam storage (MEI informed).

## Not tested
- Cold / warm start-up roll with the new storage: the reheater fills faster from the HP bypass. The 4 % blowdown and the bypass logic are unchanged.

## Source
- /mnt/project-files/phase11/rin-turbine-tf-150-2026-11-29.md section 2 (volumes, IF97 densities, tau_rh 12.3 s).
