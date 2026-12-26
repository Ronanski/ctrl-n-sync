# Live runs: machine guard, and the auxiliary cooling water in the Cold line-up (YUI 2026-12-27)

No app change.

## BFWP A tripped in Cold piece 2 (test operator)
About 64 plant min into the oil heat-up BFWP A tripped: DITL-23B rows 10 ~ 13 (all four bearing temperatures > 100 C) gave the TRIP
COMMAND O.013C, then DITL-23A row 9 (outlet pressure LL) followed. Its lube oil is cooled by the auxiliary cooling water
(`src/analog/engine/unit.js` anLosRet, KSB LOS) and the Cold line-up of the test operator started no ACW pump (U.acQ 0). The app was
right. `w1-warm-hot-light-off.cjs` now starts ACWP A (DITL-76: REMOTE, then START) before the BFWP, and also on `FROM=heatup`.
Live check: ACWP A started by mouse, ACW flow 1517.

## Machine guard (`tests/scenarios/phase12-cold/base.cjs`)
A running machine (a DITL drawing with a RUNNING output) that stops without an operator STOP press fails the run at that minute,
with the TRIP / interlock rows of its drawing and the trip rows of its sibling sheet (DITL-23A -> 23B). On in live runs; headless only
with `MGUARD=1` (headless scenario tests stop machines by logic on purpose).
Proof: headless from the piece 1 four-burner save (no ACW), `MGUARD=1`: "MACHINE TRIP: DITL-23A stopped without an operator STOP at
plant 169.2 min".
