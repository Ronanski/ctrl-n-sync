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

## Checked, not a bug
- IDF REMOTE / LOCAL (Furnace and flue gas): works (DITL-25A rows 9 / 20 follow, faceplate says "Selector at LOCAL").
