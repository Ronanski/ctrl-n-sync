# Fresh Cold chain on the sheet ATS: rub check reset fix and test operator (2026-12-22)

First full Cold start-up since the ATS step program moved to the TCS sheets, from
`phase12/cold-coal-permit-40ksc-2026-12-02.json` (stage 1 end) through stages 2 ~ 6 (user: "Edi go cold").

App fix (`src/analog/engine/tcs.js`): when the sheet finishes TURBINE PREPARATION (TCA521 FINISH) the plant side of the turbine
reset is done (c.rst, tb.st 'roll'). Before, the sheet could end step 1 while the model still waited in its own CV chest warming
phase ('chest'); tb.st stayed 'off', the rub check target 200 rpm of TCE164 had no rotor to move and the ATS sat at step 2 for hours.
Hot / Warm were not hit (chest already over 150 C, so the model reset at the step in).

Test operator (`tests/scenarios/phase12-cold/3-roll-sync-load.cjs`):
- before the roll the main valve by hand sets the feed to the steam made (U.Qs - 0.5 x level - 1.5 x rise, +-2 %/min, +-5 beyond
  100 mm, from 20 T/H of steam, starting at the FICFW1007 output). The old +-5 % level rule started from a stale LICBR1001A 15 %
  (~17 T/H per % at 123 kg/cm2): drum -233 -> +311 mm, H.H. MFT.
- TCA551 m1 keeps CRI 1.5 REHEAT STEAM PRESS. NOT LOW (7.0 barg) in the execution criteria of steps 1 ~ 5: at the Cold initial load
  (6.8 MW, reheat 1.7 kg/cm2 with both bypasses REMOTE) step 5 never finished. The operator keeps PICMS1006 AUTO 123 and PICHR1003
  AUTO 7.6 while step 5 runs, REMOTE after.
- VB=1 prints the level each 30 s and the rub check windows each 5 min; an MFT prints the DITL-03A inputs at 1.

Result (no trip in any stage): roll m209, sync, 45 MW; stage 4 45 MW held 30 min; stage 5 150 MW at m255 held 30 min, 90 MW held
30 min, drum max 54 mm; stage 6 90 / 45 MW held 30 min, drum max 28 mm. Warm stage 3 re-run with the new feed rule: 45 MW at m205,
no trip. Saves: `/mnt/project-files/phase14/cold-*-fresh-2026-12-22.json`, `cold-synced-initial-load-2026-12-22.json`.
