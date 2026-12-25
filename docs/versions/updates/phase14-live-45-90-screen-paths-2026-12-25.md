# Live 45 -> 90 MW by clicks: screen paths that were missing (2026-12-25, YUI)

## What the live run met
Live 45 -> 90 MW by clicks from the save cold-45mw-lineup-after-loaddown-2026-12-22 (stage 5, UP_TO=90). The on-load line-up has
presses that a control room operator makes on the CRT; some of them had no item on any page, or the faceplate had the button but the
clicking operator could not take it.

## Changes (app)
- Field selector REMOTE / LOCAL row on two pushbutton faceplates (fp-pop pb shows FIELD SELECTOR when its def has `sel`):
  - MV-SB1001 (sootblower steam supply MOV): DITL-80S row 1 I.024D "S/B STEAM SUPPLY MOTOR VALVE REMOTE SELECTED".
  - Sootblower sequence: DITL-80A row 15 I.073F "N-1011~38 SOOTBLOWERS SYSTEM REMOTE SELECTED" (the same field input is DITL-80M
    row 1: one address, one signal).
  - hx-sys-pb.js `df.sel`, hx-registry.js, hmi-mock.js passes `sel` to the faceplate.
- Drain and warming valves with a CRT faceplate but no screen item (their CRT AUTO PB had no screen path):
  - XV-CR1012, DITL-74 "COLD REHEAT STEAM SYSTEM CRH DRN POT DP-CR02 DRN VLV XV-CR1012" (row 1 M.0572 AUTO PB): was a drawing only,
    now a valve with its faceplate on the reheat page.
  - XV-MS1023, DITL-89 "MAIN STEAM SYSTEM DRN POT DP-MS02 DRN VLV XV-MS1023" (row 1 M.0622): same.
  - XV-HR1010-1, DITL-83 "LP TURBINE BYPASS VALVE WARMING VLV XV-HR1010-1" (row 1 M.0632) and XV-CR1013, DITL-121 "CRH DRN POT
    DP-CR03 DRN VLV XV-CR1013" (row 1 M.0652): not drawn on the line of the page (place on the line: not drawn here), now named
    beside the drawing with their faceplate.
  - hx-registry.js sample valves bind each to its sheet.
- No logic, tag, alarm or link change (no MOC record).

## Changes (test driver)
- live.cjs: a page item that opens a machine faceplate (hook item with `mach`) counts; a field selector row prefers the faceplate whose
  `sel` is that row; a field input row with no item of its own is turned on the faceplate of another sheet that reads the same I.
  address; REINSTATE / ISOLATE are faceplate words (DITL-69 row 4 REINSTATE HTR #1 PB on MV-CD1001: the button was there, the driver
  did not take it and the heater line-up pressed it again every round, which held the load-up).
- Stage 5: UP_TO (e.g. 90) stops at that load after a 30 min hold and saves.
- Stage 3: WARM_TEST=1 stops when HP warming is done (for the live HP warming run).

## Tested
- Live 45 -> 90 MW by clicks on a station build of this branch: result in the PR.

## Stage 5 boiler master steps (live)
- The pressure rule asks HIC-BM +0.1 ~ +0.2 % a minute; the faceplate arrow is 1 % a press. Taken each minute from the shown value, the
  step never reached half a press: in the live run HIC-BM stood at 36.9 % while the rule asked 37.4 %, the coal stayed 44.4 T/H, MSP
  fell 121.9 -> 118.4 and the load stopped at 66.5 MW. The wanted value now adds up over the minutes (one press when it is half a press
  away), as an operator gives one press now and then.
- A save taken after the coal / air hand-over (FIC-CF and FIC-CM REMOTE): stage 5 took the hand-over steps as done. Before, its minute 2
  step put FIC-CF back to AUTO (the LOCAL SV) and held the coal while the pressure fell (live part 2 from the 66.5 MW save).
