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
