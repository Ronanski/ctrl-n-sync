# Phase 14: live runs on the new furnace, test operator fixes (2026-12-25, YUI)

Live runs by mouse clicks (x5) on a station build of main with the new furnace (PR 946) and the screen paths of PR 954.

## Results so far

- 150 -> 90 MW from the app's own "Start at 150 MW": PASS, no trip, 0 steps by JS. MSP 124.9 ~ 126.6, MST 541 ~ 544, RHT 532 ~ 539 C, drum -18 ~ +28 mm, bed 872 C at the end of the 90 MW hold.
- 90 -> 45 MW (from the 90 MW save, then from its 70 MW mid save): PASS, no trip, 0 JS. Bed min 746 C, MSP 98 ~ 129, MST 503 ~ 539, RHT 494 ~ 530 C, drum -5 ~ +9 mm, 45 MW held 30 min.
- Hot start from KANA's Hot save (phase14/startsaves-2026-12-25/final/hot.json): fans, purge, light-off and coal permit PASS, 0 JS. Bypass to roll pressure in progress.

## Test operator fixes (no app change)

- live.cjs: the imported save row is found by the save's own name (app.js `o.name || 'imported'`); a faceplate whose own command is greyed ("AUTO START (off)") is taken as already in that state.
- base.cjs: `sp = '150'` starts a live run from the start chooser's 150 MW row; the make-up valve MV-MU1001 OPEN row is matched by its service name `OPEN PB$` (the old `M.0380` never matched, so the hotwell guard did nothing in live); the furnace bottom drains take the step at or below the wanted opening (the nearest step opened 10 % at 112 kg/cm2 and the drum went +146 -> -422 mm, L.L. MFT); the main feed valve hand rule of stage 3 is now `H.fwHand`, shared with stage 2.
- Stage 6: the target load is lowered while a LOAD UP pressed in NORMAL OPERATION keeps the TCS step 6 open (it stalled 40 min at 70 MW); the boiler master steps add up as in stage 5 (H.bmW), since a faceplate arrow moves 1 %; the minute line shows the bed.

## Not tested

The stage changes run only in the live runs above; no headless stage re-run.
