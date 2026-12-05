# Phase 12 Cold stage 3: roll, sync and 45 MW (YUI, 2026-12-06)

Test changes only (`tests/scenarios/phase12-cold`). No plant model, logic, constant or tolerance changed.

## Rules of the test operator

- `base.cjs` hwGuard runs in every stage, Cold included: LICCD1104 throttled while the hotwell is under -100 mm; condensate pump A
  restarted once the hotwell is above 0 mm (Cold stage 2 lost both CEPs at -281 mm, the deaerator emptied and the BFWP was lost).
- `base.cjs` airGuard: with an oil burner in, SA FICFA1081 and PA FICFA1071 kept above 230 T/H in MAN (burner ignition air M&S 1612
  13-4-73; PA LOW M.3130; MFT M.3131).
- Stage 2 and 3: bed coal rule, +1 T/H a minute under 720 C while the bed is not rising, -1 over 800 C.
- Stage 3:
  - OPERATOR_GUIDE 7.4: main valve LICBR1001A by hand under the start-up valve before the roll; AUTO at the roll (4.2).
  - The LP bypass desuperheater spray block valve XV-CD1114 is opened (DITL-66 OPEN PB, M.0520) with the LP bypass in service.
    Closed, no spray reaches TICHR1012 (unit.js `U.spr`), the LP bypass outlet stays at 300 C and PICHR1003 drops to MANUAL 0 %
    within 5 min, which holds the ATS at criteria 1.8. Opened: the outlet came 300 -> 208 C and the LP bypass stayed in AUTO.
  - The ATS steam windows (310SC90-775 Fig. 2 / 3): until the ACCELERATION step has started, coal -1 T/H a minute while MS > 420 C
    or RH > 425 C, +1 T/H per 3 min while RH < 395 C and MS < 420 C. The bed rule waits meanwhile.
    - RH held at 386 C with coal at 5 T/H (RUB CHECK A2 1.72 not met).
    - +1 T/H a minute swelled the drum to H.H MFT at minute 17.
    - With the window only before the roll, coal rose to 24 T/H for the bed after the roll. MS went to 441 C, the ATS waited at
      100 rpm (A3 1.71) for 100 min, and the turbine tripped on HP TURBINE EXHAUST STEAM TEMP. VERY HIGH.

## Found, not a bug

- HP turbine prewarming (ATS step 0) from 30 C takes about 3.4 h of plant time. This follows STIE-14811 Fig. 1.1 (tcs.js
  `tauWarm` 4400 s). The first run was stopped at 190 min, too early.

## Result (run 5)

- Run 5 started from the stage 3 save taken at minute 270, after the HP warming was done.
- Roll at minute 32, rub check, 1800 / 3600 rpm, SYNC at minute 290, 45 MW at minute 306, no trip.
- Output save: `/mnt/project-files/phase12/cold-stage3-45mw-2026-12-06.json`.

## Not tested / still open

- Stage 3 end to end from the stage 2 save with these final rules has not been run (that run is about 3.4 h of warming plus 5 h).
- After the sync, the LP bypass PICHR1003 sat at MV 0 in AUTO while PV > SV for about 40 min. The reheat pressure swung 5 ~ 13
  kg/cm2, and the ATS held at B5 (1.5 RH pressure not low, 1.8 bypass in AUTO).
- Warm / Hot drum dip 194 / 161 mm (limit 150).
