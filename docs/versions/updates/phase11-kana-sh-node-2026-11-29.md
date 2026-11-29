# Phase 11 KANA: the SH and main steam line steam is a pressure node (2026-11-29)

Item from the phase thread, after NANA (phase11/nana-loop-storage-lags-2026-11-29.md) and RIN (phase11/rin-turbine-tf-150-2026-11-29.md).
The SH outlet pressure was algebraic: Pms = Pd - kdp (m + mo)^2. The SH and line steam mass was counted as part of the drum storage
(AN_STORE.cs 237), so the drum and the SH outlet moved together with no lag between them.

- `src/analog/engine/unit.js`:
  - `AN_STORE.cs` 237 -> 98 T/H s per kg/cm2. It now holds the drum steam space 13 kg plus the riser steam 14.1 kg per kg/cm2.
  - New `AN_STORE.csh` = 161 T/H s per kg/cm2 (CALC, steam.js IF97):
    - SH 75.8 m3 (FHI P2S8 Tab 2) x 0.521 kg/m3 per kg/cm2. That is the isothermal d rho/dP averaged along the SH, from saturation at
      142.9 kg/cm2 g to 541 C at 126.6 (200 steps).
    - Main steam line 16.7 m3 (L1-0-011 / P3-1-001) x 0.312 (125 kg/cm2 g, 538 C).
    - Before: 32 kg (0.42, one point at about 450 C) and 6.7 kg (0.40), inside cs.
  - New `anShNode(U, mOut, dt)`, the SH outlet node U.Psn, solved implicitly each scan:
    - csh (P - P0) / dt = mSh(P) - mOut, with mSh = sqrt((Pd - P) / kdp), the flow of the SH drop law (anShKdp, outlet basis).
    - mOut = turbine + HP bypass + blow-off + SH safety valves. It is solved by bisection, so it is stable at low flow.
    - The drum gives mSh less the sprays.
  - U.Pms and the other-outlet pressure P1 = U.Psn. Before the first node scan, the old algebraic value is used (no jump on a load).
- `src/analog/engine/turbine.js` tbMsFlow: the CVs see U.Psn less the main steam line drop. The SH drop is no longer inside the turbine flow solve; it is in the node.
- `src/analog/engine/cfb.js` anStoredE: + csh x kWe x Psn (the energy check holds the node too).
- Time constant at 150 MW (CALC): csh / (dmSh/dP 14.4 + dms/dP 3.6 T/H per kg/cm2) = about 9 s. RIN's pi model gives 5.3 s.

## Tested (headless, built page)
- 150 MW 20-min hold: Pd 142.89 ~ 142.90, Psn = Pms 126.58 (same as the old algebraic value), MW 151, MSF 459.5 ~ 459.6, MST 541.0, spray 18.4. No drift.
- Leg D (sp60 of main 57f6332 -> 45 MW), main d41ff35 vs this change: curves PASS 14 / FAIL 7 both.
  - Main steam pressure at the turbine is still FAIL with the same worst point (119.8 vs 119.9 / 98.9, SUZU). Passed minutes 32/107 -> 27/108.
  - The HB points: 30 % 100.1 -> 99.3 vs 98.9 ata; 60 % and 100 % the same.
- Guards pass: no-snapshot, no-fit, one-path, u-const. tests/lanes/model/ports.cjs pass.

## Not tested
- A step test of the Pd -> Pms lag itself (the time constant above is CALC).
- Legs A ~ C. The pressure loop margin (AOI / NANA said this storage makes it a little worse, about -3 deg on J&L).
- This is a model change, so remake the save points.
