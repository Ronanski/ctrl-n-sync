# ATS EXCITATION step no longer sticks at speed x1; live run driver uses the Start-up criteria panel (2026-12-24, YUI)

- APP BUG (turbine automatic start-up, step 4 EXCITATION): from save point phase14/hot-presync-2026-12-19.json the ATS passed
  EXCITATION and synchronized at speed x5, but at speed x1 it waited at EXCITATION for good, also with NO operator click (bare run).
  Cause: the model sent the excitation auto start (field breaker 41 close request) as soon as it stepped in, before the TCS sheet
  TCA524 (STEP CONTROL MD) took the step 4 select. The generator voltage came up first, the end criteria D4 stood, and the sheet refuses a
  select while Dn already stands (ATS program 310SC90-795 Rev 2 sheet 8: SELECTED is set by the PB "not criteria Dn"). At x5 the sheet
  took the select before the voltage rose, so it passed by timing only.
  Fix `src/analog/engine/tcs.js` step 4: the excitation auto start goes out only while the sheet runs step 4 (TCA524 md.EXEC), as G-4
  says (EXCITATION AUTO START = pulse of ATS step 4, TCS 310SD03-743). Without the TCS sheets loaded it goes out as before.
  New test `tests/regress/tcs_excite_waits_sheet.js` (node, no browser, step sizes 0.1 s and 0.5 s): FAILS on the old code (41 closes
  with the sheet not running step 4), PASSES with the fix. Added to `tests/lanes/regress.txt`.
  Checked on a station build with the fix, same save point, speed x1, no clicks: step 4 runs and finishes, 52G closes at plant 730.2 min,
  step 5 done at 736.3 min, 10.5 MW initial load (before: stuck at step 4 for 20+ min).
- Live run driver `tests/scenarios/phase12-cold/live.cjs`:
  - Turbine automatic start-up by the station page "Start-up criteria" (its Automatic start-up on / off with the lit state read first,
    Hold, Hold off, the nine step buttons with "Press again", the Bypass beside criterion 1.2). The HX page "Turbine operation" (CRT
    cards TCA501 / TCE050) is not in the station page list: its other CRT ports (ANN RESET TCE050) are logged NO HMI PATH.
  - The page list finds a page in the Turbine tab too; speed x1 is left as the app starts.
  - Open file: waits for the menu, catches the file dialog or gives the file to the file input, waits up to 60 s for the "imported"
    row and opens the file again (3 tries) when it does not show (seen on a busy machine).
- Test operator `tests/scenarios/phase12-cold/3-roll-sync-load.cjs` (shared by the headless tests and the live run): after the 52G close
  the drum level stays on the level controller LICBR1001A in AUTO SV 0 on the main valve (single element; start-up valve LICBR1001B
  MANUAL 0). ABC-010 allows it there (M.0227 = NOT LICBR1001B.MAN, OPERATOR_GUIDE 4.2); FICFW1007 stays force MANUAL under 100 T/H
  (M.0228) and follows LICBR1001A. Before, the operator moved the main valve by hand from the 52G close; at speed x1 a clicking operator
  is away on other faceplates for 1 ~ 2 min and the drum went +95 -> -220 mm in 3 min (L.L. MFT twice in rehearsal 2): the valve had
  been cut to 4.6 % (about 46 T/H) at the +115 mm swell with about 115 T/H of steam going out, and it was not opened again in time.
  Checked (no browser, fast): hot-presync-2026-12-19 sync -> 42 MW drum -85 ~ +38 mm (by hand -101 ~ +40), cold-synced-initial-load-2026-12-22
  sync -> 39 MW drum -96 ~ +64 mm, no trip. Live run (speed x1, mouse only) from hot-presync-2026-12-19: sync at minute 3, 45 MW at minute
  22, no trip.
- Live LOAD UP: with no rate given the operator keeps the rate the question box shows (the TCS setting), as the headless test does; the
  rehearsal typed 2 %/min (3 MW/min).
