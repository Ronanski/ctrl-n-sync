# Sweep 2026-12-06: Phase 12 close, the 150 MW start re-settled 30 min (bypass spray block AUTO)

Full make sweep (`node tools/accept/sweep-legs.cjs <app> <saves> <out> make`) on the app of 7b717a6 (st150 re-settled with the
`bypass-spray-auto` init). 22/22 PASS (3 on the DCS air), FAIL 0, not judged 0; trip false / false / false; ports not written 0;
balance residual -0.106 over 60 s. MW 45 / 90 / 150 held at 44.99-45.01 / 89.48-89.54 / 151.0. `sweep-latest.json` is this run.
