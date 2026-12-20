# Hotwell HIGH-HIGH after a Warm / Hot restart: test operator closes the make-up bypass (2026-12-20)

Live operator test from `phase14/hot-150mw-2026-12-20.json`: the hotwell stood at 351 mm (LT-CD1110 HIGH-HIGH 300 mm, alarm list PD-016)
with the make-up LCV (LICCD1110A) at 0 % and the spill (LICCD1110B) at 100 %. Cause: the make-up bypass MV-MU1001 (DITL-60), opened by
the test operator for the blow-off in stage 2 / W1, was never closed. Test operator only (`tests/scenarios/phase12-cold/base.cjs`
hwGuard): CLOSE P.B. (DITL-60 row 11, M.0381) above the HIGH alarm 150 mm, OPEN P.B. (row 2, M.0380) below LOW -150 mm.

Check from the same save, 60 min at 150 MW: hotwell 347 -> 46 mm (m30) -> -61 mm (m60, make-up LCV 29 %), deaerator 120 -> 19 (m30)
-> 97 (m60, SV 65), no trip. No logic, tag, alarm or plant-model change.

Also: `SHOT=<dir>` in `base.cjs` shows the operator overview and saves a picture at the start of a stage and at every stage save (the
live test from save points, Part 3).

Stages 4, 5 and 6 now call the same hotwell guard (before: only stages 2 and 3; the live load down from the Hot 150 MW save showed the
hotwell at 382 mm, HIGH-HIGH, in stage 6).
