# Limestone test: the 2 old failures (2026-12-24, YUI)

Coordinator order 2026-12-24: find the cause of each of the 2 old failures of `tests/regress/limestone.js`; fix the app or the test,
do not loosen it.

## Cause: the test, both failures
- The test took the 150 MW start as "limestone at rest" (screen snapshot 19.PNG, feeding sequence STOP). The 150 MW start has the
  limestone IN SERVICE: the DITL150 line-up runs the Rotofeeder (`src/world/ditl150.js` "L-1311 ROTO FEEDER running"), 4.9 T/H, the
  isolating valve latch DITL-LS212 row 10 M.184C held. By the drawing that latch resets only on its OR of PLANT EMERGENCY STOP, MFT,
  52G1 / 52L1 OPEN and ALL COAL FEEDERS STOP (DITL-LS212 rows 17 ~ 20, each on its timer), so at load the valves stay open and the
  conveying line is pressed (1.05 kg/cm2). The app follows the drawing; not the feeder trip signal.
- Fix: the test checks the 150 MW start in service (ROTOFEEDER RUNNING, ISOLATING VALVES ALL OPENED, M.184C), then brings the system to
  rest by the drawing's path (FEEDER STOP DITL-LS110 row 9, PLANT EMERGENCY STOP held 70 s) before the at-rest checks. Every at-rest
  check is unchanged.
- The pressure check was "PT-LM1811 = 0.0, PT-LM1812 = 0.1 kg/cm2 (19.PNG)": numbers of a screen snapshot (user rule 2026-11-28, no
  snapshot value even as a check). Now: with every valve of the lock vessel closed PT-LM1811 holds its value (no flow in or out), and
  with the conveying air closed PT-LM1812 is under the conveying LOW limit 0.5 kg/cm2 of DITL-LS230.
- Result: limestone ALL PASS. no-snapshot 245 -> 243.

## Open item (not changed here)
- `src/analog/engine/boiler.js` AN_LM.pRest 0.1 kg/cm2 (the conveying line at rest) is the same 19.PNG number; the at-rest value of the
  line needs its own basis (vented to the boiler back pressure). Listed for the snapshot audit.
