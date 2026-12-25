# Hot / Warm save maker: condensate pump kept in service (KANA, 2026-12-25)

## What was wrong
Warm piece 4 (from piece 3, 494.8 C) lost BFWP-A at minute 45; the drum level fell to -422 mm.

- The trip is right by the drawing: DEAERATOR STORAGE TANK LEVEL LOW LOW (LSLL-CD1104-4, -2147 mm, DITL-23B rows 4 / 26) gives BFWP A TRIP COMMAND.
- The deaerator ran empty because no condensate pump ran from minute 6 of the Hot run. After the turbine trip the drum shrink takes the deaerator water, its level valve opens fully and the condensate pump empties the hotwell. CONDENSER WATER LEVEL L.L. (LSLL-CD1110, DITL-61A row 12) trips pump A, and pump B in AUTO is held by the same interlock.

## Change (tools/startsaves/trip-hold.cjs, test operator only)
- When no condensate pump runs and the hotwell is back at its normal level (0 mm) after make-up, the operator presses DITL-61A row 2 M.1180 START P.B. (at most every 2 min).
- A BFWP stop during the hand-held drum level hold now ends the run with an error and no save.
- The log line shows the condensate pump state, the hotwell level and the deaerator level.

No logic, limit or model value changed.

## Result
Hot remade from the 150 MW save of main: the pump tripped twice on hotwell L.L. while the deaerator refilled, then stayed running from minute 52.
At minute 60 the save reads HOT: HP metal 533.5 C, RH metal 530.9 C, drum level 0.1 mm, hotwell 97 mm, deaerator +123 mm.
The Warm pieces run on from piece 3 with the same rule.
