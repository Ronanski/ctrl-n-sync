# Phase 11 Rule 0: loop anchors and gains from plant HMI screens removed (2026-11-29)

## Binago
- `src/analog/engine/plant.js`: the table `AN_HMI_OP` (14 loops: PV / MV read from the plant HMI screens 03.png, 11.png, 39.PNG, 9.png)
  is deleted, with the spray authority taken from it (`AN_KUP`, TICBR1150 from TICBR1140) and the "other actuator at its screen
  command" anchor (xhop). The dead `hopReq` path (nothing set it since hmi-op.js lost it) is deleted too.
- The 32 generic loops whose start state still carried an anchor of the first 150 MW load (src "150 MW load" = PV / MV of the plant
  HMI transmitters of that day) are anchored again at the physics-settled start (src "settled start", bumpless: the offset is fixed at
  the PV the model has at that scan). Their gain is the generic range rule (NO-SOURCE: no valve Cv / damper curve in docs).
- PA / SA air flow (ABC-007 FICFA1071 / FICFA1081): gain from the fan spec sheets (K1AU3-D1-0-003 R0, Cheng Chen, p147 PA 6907 ACMM,
  p141 SA 4222 ACMM per fan, 2 sets, 40 C). DERIVED: air 1.128 kg/m3 at 40 C 1 atm; PA 2 x 467.4 = 934.8 T/H, SA 2 x 285.7 = 571.4 T/H
  at 100 % command, linear through 0 % = no air (damper / inlet vane characteristic NOT IN DOCS). Before (line through the screen
  point): PA 9.94, SA 5.74 T/H per %; now PA 9.35, SA 5.71 T/H per %. The fan line has no plant anchor (the controller finds its own
  opening: PA about 41 % at 150 MW).
- The settled-start anchor leaves out the terms the generic line adds on top (dist, op, unit load disturbance ld), so the PV at that
  scan is the model's own (it was counted twice: the ID fan furnace pressure line moved and the Cold start-up PA fan start went to
  +50 mmH2O and stopped the SA / PA fans). A gain equal to the loop's generic K (not cut by the range rule at the screen point) stays.
- A save that points at the removed table is read as an old 150 MW anchor and taken again at that save's state (the FA blower flow
  FICFA1055A keeps its line through the settled start).
- `src/analog/engine/state.js`: a save that points at the removed table reads "no anchor".
- `src/data/st150.txt`: re-settled 30 + 60 min on this code (no "150 MW load" anchor and no AN_HMI_OP reference left).
- `tools/check/no-snapshot.cjs`: HARD rule (no baseline, 0 allowed): a `src: '<screen>.png'` object literal in the scope, or st150 with
  a "150 MW load" anchor or an AN_HMI_OP reference, fails the job.

## Sinubok
- 10 min hold at 150 MW with the table empty vs main: every net of every sheet bit-identical (those PVs are made by the unit model).
- With the whole change: 10 min hold, 797 nets differ, the largest the out-of-service start-up burner air flow (ABC-003, about 2 %).
- Behaviour gate 20 min and the 45-150 MW sweep: see the PR.

- Cold ID fan start and purge (tests/regress/idf_cold_start.js): ALL PASS on this code and start (failed on the first push: the PA fan
  line through the settled point gave 21 T/H with its vane shut).
- 45-150 MW sweep on the first push: 9 / 22 (same count as main 9130eb5).

## Hindi sinubok
- The sweep again on the final push (the fan line through 0 moved the PA / SA openings).

## Natitira
- Each of the 30 generic loops still needs its own design gain (valve Cv / pump curve / line geometry); listed in
  `/mnt/project-files/phase11/rule0-screen-anchors-2026-11-29.md`.

## Bed-to-wall form test (batched, scratch only, not in this PR)
- Dutta & Basu (2002) h = 5 rho^0.391 T^0.408 for the suspension to the walls and panels, in place of Basu & Nag h ~ rho^0.5, on the
  Johnsson & Leckner bed law (blended in over 30 min): the 150 MW hold swings and trips at about 55 min (about 20 min after the law is
  full), the same as with rho^0.5. Rejected; kKL 9.2 stays (blocker (a)).
