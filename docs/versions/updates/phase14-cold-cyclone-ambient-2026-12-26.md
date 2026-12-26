# Cold load: the cyclone lining starts at the room (YUI 2026-12-26)

Found in the Cold to sync run by mouse (piece 1): with no fire, fans, oil or coal the bed of a Cold plant rose from 30 C to 123 C in
20 plant minutes, and read 177 C when the fans were started.

Cause: `anUnitCold` (unit.js) set the bed, the water and the seal pot to the ambient but left the cyclone lining (hot face `Tcy` 844 C,
back `TcyB` 855 C), the gas leaving the cyclones (`tgB` 316 C) and the outlet thermocouples (`tcCy`, `gCy` 824 C) at the 150 MW
anchors. Since the doorway exchange of cfb.js (PR 970: the cyclone gives its heat back to the furnace when the draft stops) that
lining heat went into the bed.

Fix: the Cold load puts these five at the ambient, like the bed and the seal pot. Warm and Hot restarts load their own saves on top
(made from a real 150 MW trip), so they keep their hot lining.

Test: `tests/regress/cold_ambient.js` (regress lane). Before: 7 FAIL (the five at 316 ~ 855 C, bed 63.4 C after 300 s). After: ALL PASS
(bed 30.0 C after 300 s).
