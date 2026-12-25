# Live runs on the new furnace: 45 -> 90 -> 150 MW and the Hot start (test operator fixes, 2026-12-25 evening)

Test operator only (tests/scenarios/phase12-cold). No app, logic, tag or value change.

- 5-load-to-150mw.cjs: a LOAD UP pressed again in NORMAL OPERATION keeps TCS cur 6, so the next target step is also taken at
  cur 6 with step >= 7 (the same rule as stage 6). Live 45 -> 90 MW had stalled at 45 MW for 20 min without it.
- 5-load-to-150mw.cjs: the 3-element feedwater hand-over (LICBR1001 MAN shut, FICFW1007 REMOTE, LICBR1001 AUTO) is skipped when
  FICFW1007 is already REMOTE (a mid-load save). It put the drum controller in MAN at 0 % for a moment at 90 MW.
- 5-load-to-150mw.cjs: the minute line logs the bed temperature.
- 2-coal-vacuum-bypass.cjs: the feed hand rule (base.cjs fwHand) runs once a plant minute inside every wait, not once per loop pass.
  Hot live: a loop pass took up to 17 plant minutes (turbine auxiliaries by mouse), and the HP bypass opening emptied the drum with no
  feed correction (drum L.L. MFT). A minute line logs bed, coal, drum pressure, steam, feed and level.
- w1-warm-hot-light-off.cjs: when the PA fan START has no effect, the run logs the PA fan permissives again and the DITL-26A
  outputs (a START that did nothing once on the Hot retry, with the same presses as the run that started it).

Results (clicks, 0 steps by JS): 45 -> 90 MW PASS (save of the 90 -> 45 run, 90 MW held 30 min, drum -19 .. +23 mm, bed min 777 C).
Files: /mnt/project-files/phase14/live-rehearsal-2026-12-23/newfurnace-45-to-90-x5/, newfurnace-hot-start-x5/.

## App fix: TURBINE RESET at fast forward (tcs-trip.js)

Hot start by mouse from KANA's Hot save (a 150 MW turbine trip, MANUAL TRIP latched): TURBINE RESET never cleared the trip, press
after press, while the same press in the test harness did. IBD TA-1: RESET = A(PB TURBINE RESET, NOT TURBINE TRIP COMMAND, ...); the
TRIP COMMAND of TA-9 falls only when the trip oil pressure is back (TA-9 row 7 TURBINE TRIP OIL PRESS. VERY LOW TRIP), on the third
scan of the held button. The button was held 1.5 s = three scans of 0.5 s, but only two of the 1 s steps the app takes at x5 and faster
(sched.js AN_STEP_MAX 1 s). The button is now held 1.5 s and at least three scans. The refused-reset line is still written once, when
the hold ends. Test tests/regress/tcs_reset_fast_steps.js (regress lane): from Start at 150 MW, Turbine trip, boiler MFT inputs of TA-9
held at 0, TURBINE RESET clears the trip with 0.5 s and with 1 s steps (1 s FAILED on the app before the fix).
