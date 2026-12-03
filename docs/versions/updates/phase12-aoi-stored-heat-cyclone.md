# Phase 12 AOI: cyclone and duct lining in the stored heat of the coal row (2026-12-03)

## What changed
- `src/analog/engine/cfb.js` anStoredE: adds the cyclone and duct lining, AN_FG.mF x U.Tcy (hot face, 138 MJ/K) + AN_FG.mB x U.TcyB
  (back, 642 MJ/K), the two lumps unit.js anHxRun already integrates. It was the largest lining of the boiler and was missing from the
  stored heat the sweep judge takes out of the coal row on a ramp. Read only: no plant state changes (the sweep legs ran from the save
  points of PR 807, bit-exact plant).

## Why
On the 90 -> 45 MW ramp the furnace exit gas cools ~5 C/min; the lining gives that heat to the backpass (~10 MW). Without it the
ramp coal looked 2-4 % low (minutes 134-142, ~71-80 MW).

## Test
Sweep legs from the PR 807 save points: 17 PASS / 5 FAIL, no trip (same as main). Coal row: 177 of 180 minutes within 3 % (main 176).
The coal residual on the ramp moved from -4 ~ -1 % to +2 ~ +4 %: the judge takes all stored heat at the coal's own heat per T/H,
while the lining heat enters after the furnace (open: a per-store share is a judge form question, not tested).
