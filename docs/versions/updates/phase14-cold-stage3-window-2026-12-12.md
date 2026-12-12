# Phase 14: Cold stage 3 coal hold ends when ACCELERATION starts (2026-12-12)

Cold stage 3 (from the Cold stage 2 save of main) rolled at minute 271 and tripped on DRUM LEVEL L.L. at minute 498 after the sync.
The same happens with the scripts from before PR 840 (drum H.H. at minute 162) and with the app built at d14d622, 78c1861, e9cd86f and
06c0a81 (the first 60 min of MS / RH temperature are the same to 0.1 C), so it is not a code regression.

- The late roll is the HP TURBINE WARMING step of the ATS (tcs.js step 0: metal to 150 C), as the logic has it.
- The trip came from the test operator: `3-roll-sync-load.cjs` held the coal at 5 ~ 8 T/H for the MS / RH mismatch windows until the
  ACCELERATION step was COMPLETE, i.e. through the 190 min heat soak at 3600 rpm. The windows (criteria 1.71 / 1.72) are step-in
  criteria of RUB CHECK and ACCELERATION only (TCS_A 2 / 3; TCS_B leaves them out), so the hold now ends once ACCELERATION is running.
  With the coal at 5 ~ 8 T/H the bed fell to 484 C, after the sync the RH pressure fell to 1.2 kg/cm2 (B5 hold) and the drum went L.L.
