# Phase 11 RIN: sweep round 27 -> 17 min (legs of equal wall time), heat rate judged once (2026-11-29)

Ask (coordinator, user 2026-11-29 7:47 AM PHT "Ang bagal ata"): the sweep round to 20 min or less, with the app's fast forward and
physics-settled save points, legs in parallel, the same result as one full run. No model physics file is changed.

## Why it took 27 min
The legs were cut at fixed loads (120 / 90 / 60 MW): 64 / 64 / 48 / 112 plant minutes, wall 16 / 16 / 11 / 27 min. The round is the
longest leg, so the 60 -> 45 MW leg (ramp + slide + 60 min settle + 30 min window) was the whole round.

## What changed
- `tools/accept/part1.cjs`:
  - `make` (SAVE_DIR) writes a save point every SAVE_EVERY plant minutes (6) and `index.json` (plant minute gm and wall time of each).
    A save is taken on the minute hook only, so never inside a 30 min window.
  - The leg state carries the plant minute gm. FROM=<mNNN.json> starts there; STOP_GM=<minute> ends the leg at the next leg's save point
    (no gap, no overlap). The fixed MW cuts and sp120 / sp90 / sp60 / sp45 are gone; old save files are refused (no gm): remake once.
  - ramp45 / slide45 count on from the saved minute, so a resumed leg is the full run minute for minute.
  - BUG FIX: `judge()` corrects s.HR in place (storage, pegging, reheat). part1 wrote those judged samples, and sweep-legs.cjs judged
    them again, so the heat-rate correction was applied TWICE in every legs and make report. part1 now judges a copy and writes the raw
    samples.
- `tools/accept/sweep-legs.cjs`: the cuts come from `index.json`: the save point nearest each 1/LEGS of the make run's WALL time
  (LEGS = 4, the runner's CPUs). Prints the cuts and the round time.
- `tools/model/sweep-judge.cjs`: starts from s.HRraw when a samples file was judged before, so the old files re-judge right.

## Tested (headless, built page, main 7e05e3c + this change)
- make: 53 min solo, 290.8 plant minutes, 35 save points. Cuts at plant minute 72 (settle90), 145 (ramp45), 216 (settle45).
- Four legs in parallel: 16.8 / 16.8 / 16.6 / 17.2 min. ROUND 17.2 min (was 27).
- Same result as one run: joined raw samples vs the make run, 289 = 289 samples, 14161 values, 0 different. Judge reports
  byte-identical (9 / 22 on 7e05e3c).
- Heat rate judged once:
  - main 7e05e3c full run: 252 / 280 minutes in band (the double pass gave 171), worst 2372.1 vs 2331.0 at 30 %.
  - PR 780 samples (/mnt/project-files/phase11/sweep-main-d41ff35-samples-2026-11-29.json): 248 / 285 (the double pass gave 168),
    worst 2372.4 vs 2331.0 at 29.95 %. Curves PASS 10 / 22 on both passes (the row fails either way).

## Not tested
- The rebased tool on top of PR 780 (its O2 trim REMOTE press runs only when the trim is in AUTO, so a resumed leg from a save does not
  press again; no scan is added). The phase thread remakes the save points with this tool (one make).
