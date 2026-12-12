# Phase 14: Cold stage 3 on main, findings (2026-12-12, no code change)

Cold stage 3 (from the Cold stage 2 save of main, 2026-12-11) does not reach 45 MW. Findings:

- Not a code regression: the app built at d14d622, 78c1861, e9cd86f and 06c0a81 gives the same MS / RH temperatures (to 0.1 C) for the
  first 60 min, and the stage 2 + 3 scripts from before PR 840 fail too (DRUM LEVEL H.H. at minute 162).
- The roll at minute 271 is the ATS HP TURBINE WARMING step (tcs.js step 0, metal to 150 C), as the logic has it.
- With the coal held at 5 ~ 8 T/H for the MS / RH mismatch windows (until ACCELERATION is complete) the bed falls to 484 C; after the
  sync (minute ~480) the RH pressure falls to 1.2 kg/cm2, the ATS holds at B5 (1.5 REHEAT STEAM PRESS. NOT LOW >= 7.14) at 4.5 MW, and
  the drum goes L.L. at minute 498.
- Tried: end the window hold when ACCELERATION starts. The bed recovers (727 C) but HP TURBINE EXHAUST STEAM TEMP. VERY HIGH trips the
  turbine at minute 465 in the heat soak at 3600 rpm (the reason the hold was made, 2026-12-06). Not kept.

Open: the RH pressure after the sync (LP bypass REMOTE) and the bed during the heat soak.
