# Controls audit of the approved pages (YUI, 2026-12-26)

Coordinator order 2026-12-26: list every operable item on the approved pages from the running app, test each command by the real
click path (faceplate, EXECUTE, sheet input, lamp), report works / command missing / does nothing / wrong lamp, fix with a test.

## Method
- Inventory from the running app at 150 MW (Start at 150 MW): 33 HX pages, 142 machines, 72 valves, 108 loops, ~700 page hooks,
  each opened by a mouse click. Out of scope: Instrument and plant air (compressors, dryers), WTP, coal handling.
- Each machine / valve faceplate button compared with the CRT push button and mode rows of its DITL sheet (input rows with an
  M. address and "P.B." or "AUTO MODE SELECTED").
- Each enabled button pressed by the mouse (and EXECUTE), from one restored 150 MW state before every press.

## Findings fixed
- Sootblower sequence faceplate (page Sootblowers): the drawing's PROGRAM RESET P.B. had no button. Source: DITL-80A input row 3
  (0-based) M.4000 "SOOTBLOWER PROGRAM RESET P.B.". Added beside SEQUENCE START / STOP / EMERGENCY RETRACT (hx-sys-pb.js).

- Manual station faceplate (hmi.js): ▲ ▼ that could not act stayed open and did nothing with no reason (coal feeder speeds
  FICCL1061A ~ C, HIC-BM, EIC-TM in AUTO; ash cooler speed SICL1060A tracking its interlock leg). They are now shut while the station
  follows its AUTO-MV leg (unless that leg is the operator's own set, HIC-ULD) or tracks (ST trk), with the reason on the faceplate.
- Test tests/regress/ctl_audit.js (regress lane): old app 3 FAIL (no PROGRAM RESET, arrows open in AUTO), new app ALL PASS.

## Open
- Air preheater LOW / NORMAL SPEED (DITL-43 rows 14 / 15) reach the sheet; the plant model has no low-speed drive (model change, hold rule).
- Drum level low-low bypass (DITL-03E row 25) is refused at 150 MW with no reason on the faceplate (needs MFT, furnace < 150 °C).

## Checked, not a bug
- Interlock-cut outputs PICFG108A (M.0202) and FICCD1121 (M.0220): the faceplate says OUTPUT CUT BY INTERLOCK.
- IDF REMOTE / LOCAL (Furnace and flue gas): works (DITL-25A rows 9 / 20 follow, faceplate says "Selector at LOCAL").
