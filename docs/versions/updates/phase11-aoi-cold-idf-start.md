# Phase 11 AOI: Cold ID fan start through the DITL (air preheater NOT TRIP contact)

Finding (the line-up from the Cold load, headless browser, as the operator does it):
1. ID fan inlet damper PICFG108A stays at 92.9 % in MANUAL: not a bug.
   - ABC-008 flip-flop M.0202 is HYDRAULIC CONTROL (memory list 101: M.0200 HYDRAULIC CONTROL SELECT, M.0201 DAMPER CONTROL SELECT).
   - In it the damper follows the coupling on LN13 (SW / AMT on M.0202), as drawn.
   - The operator presses DAMPER CONTROL (the button on the furnace gas page), then MAN 0 %. DITL-25A row 7 M.3117 INLET VANE CLOSED = 1.
2. I.0042 = 0: not a bug.
   - IO list STN103 I.0042 MIL-F1056 "#1 IDF remote" is the LOCAL / REMOTE selector at the HV panel. The field operator sets it to REMOTE (row 10 = 1).
3. **Bug, fixed:** the air preheater could not be started after a Cold load, so DITL-25B rows 27 ~ 29 (APH SPEED NOT LOW / NOT L.L. / RUNNING) blocked the ID fan start.
   - DITL-43 row 5 AIR PREHEATER NOT TRIP = IO list STN103 I.0651 XA-FA1052M1 "#1 Air preheater electric trouble" (made while the drive is healthy).
   - It had no source. The 150 MW save carried it as a set bit, and the Cold load cleared it, so the inverter panel model (03b-sim.js invStep) saw a trip and refused the START COMMAND.

What changed: src/world/field/boiler.js section 12.
- I.0651 is a field state at its documented normal service state (made), like the other APH panel contacts (sections 8 and 11).
- The trainer can trip it.

Proof (headless browser, Cold load, line-up as above + APH START + HICHR1002A / B 100 % + PAF / SAF vanes 100 % + coupling 13 %, then the ID fan START P.B.):
- Before: the APH interlock misses I.0651 NOT TRIP. The ID fan interlock misses DITL-25B row 27, and IDF RUNNING stays 0.
- After: APH rows 10 / 12 / 13 = 1. The ID fan interlock misses nothing. IDF RUNNING (DITL-25A row 18) = 1 in 10 s, and the furnace pressure is -0.9 mmH2O (PR 758 law, vane closed).

Test: tests/lanes/boiler/aph-cold-start.cjs (headless).
- After a Cold load, NOT TRIP = 1.
- The START P.B. runs the APH, and DITL-25B rows 27 ~ 29 = 1.
- It fails without the fix (NOT TRIP 0, APH not running).

Review and second fix (YUI, 2026-11-29):
- Tested on its own by YUI (headless and browser): the fix works, the new test fails without it.
- Found: with I.0651 now a field state, the faceplate FIELD RELAY TRIP / RESET of the air preheater (fp-pop.js, the NOT TRIP row) no longer worked. It wrote the row, and the field switch put it back to 1 at the next scan, so the APH could not be tripped from its panel.
- Fixed in src/ui/plant/fp-pop.js: a NOT TRIP row that a lane field state drives is held out of normal through that state (AN.fault fs.FA1052.notTrip, the same path as the Plant menu). TRIP stops the APH; RESET lets it start again.
- Test: tests/regress/idf_cold_start.js (browser, in Checks): Cold, APH START, faceplate TRIP / RESET, then the full ID fan line-up and START. IDF RUNNING in 10 s, furnace -0.8 mmH2O. The TRIP / RESET checks fail without the fp-pop.js fix.

SA and PA fans after the ID fan (YUI, same Cold load, browser, in the same test): no bug, every miss is a drawn line-up step.
- SAF (DITL-27A): field REMOTE (I.0522) and inlet vane closed (row 5 M.3112, FICFA1081 MAN 0 %), then START: running.
- PAF (DITL-26A):
  - field REMOTE (I.0362);
  - PAF lube oil pump running (DITL-24);
  - FA blower A running (DITL-28A). It needs FAB A FCD READY = DITL-28B row 27 M.3115 "INLET FCD DEMAND AT 25 %" (ABC-014 FICFA1055A MAN 25 %).
  - Drum level L.L. bypassed: the Cold drum is below L.L. (-300 mm), and DITL-03E row 26 M.0550 DRUM LEVEL L.L. INTERLOCK BYPASS P.B. is taken while row 27 M.3331 FURNACE TEMP. < 150 C.
  - Inlet vane closed (row 4, FICFA1071 MAN 0 %).
  - Then START: ID, SA and PA fans all running, furnace -0.7 mmH2O.
