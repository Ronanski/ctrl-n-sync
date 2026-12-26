# Controls audit from the Cold line-up (YUI, 2026-12-26)

**Method:** every enabled button of every machine and valve faceplate of the approved pages pressed by the mouse (with EXECUTE), from the
save point phase14/live-rehearsal-2026-12-23/cold-lineup-no-js/w1-burners.json: 313 presses, no page error. Then full motor valve
travel (waits up to 150 s plant time) on MV-CD1001, MV-MS1392, MV-AS1394, MV-FW1002 and the control oil pump COP-A.

**Fixed (two app bugs):**
1. Motor valve full travel. The eight valves of the shared drawing DITL-38 (MV-BD1001 / 1002, MV-FW1001 / 1002 / 1391 / 1392, MV-MS1391 /
   1392) and MV-SB1001 (DITL-80S) have no tag beside their MOV block, so each took the 10 s default instead of its Limitorque closing
   time (K1AU3-E2-0-122 RA, the table MV_CLOSE_S of 03b-sim.js): MV-FW1002 ran 0 -> 95 % in 5 s (actuator 48 s), MV-MS1391 60 s.
   The tag is now the copy's name (DITL-38 #MV-FW1002), else the one MV tag of the drawing that no copy takes.
2. TCS pump START refused with no reason. In Cold with no main oil pump running, COP-A MAN then START was dropped by its own sheet in the
   same scan (TCE305 MOTOR STANDARD: STOP ABSOLUTE = BEARING OIL PRESS. VERY LOW TRIP of TCE111) and the faceplate said EXECUTED. It
   now says "COP-A START not taken: STOP ABSOLUTE BEARING OIL PRESS. VERY LOW TRIP (TCE111) is on (TCE305)".

**Checked, right by the drawing:**
- MV-CD1001 REINSTATE (DITL-69): the first press resets the ISOLATE memory; the OFF DELAY 90 s (TR52) holds the open command reset, so the
  valve opens on a second REINSTATE after 90 s (tested: opens 0 -> 100 % in about 50 s). The faceplate says so.
- MV-AS1394 OPEN in Cold: refused, the faceplate says "The logic asks for: CONDENSER VACUUM AVAILABLE" (DITL-75).
- MV-CD1001 ISOLATE closes in about 51 s (Limitorque 51 s).
- Sample coolers Z-1107A / Z-1108A START: local panel.

**Note:** the DCS overtime alarm timers of DITL-38 (TON_ON 46 s for MV-FW1001 / 1002, 58 s for MV-MS1391) are 2 s under the Limitorque
"approx." times (48 / 60 s), the same pattern as MV-CD1001 (49 / 51 s): a short overtime alarm can show near the end of those strokes.

**Test:** tests/regress/ctl_audit.js cases 4 and 5 (old app 10 FAIL, new ALL PASS). tests/regress/plant_utilities.js corrected to the drawing: its operator pressed COP-A START in the same moment as MOP-A (no bearing oil yet, TCE305 STOP ABSOLUTE drops it); COP-A START now follows the bearing oil, with the turning gear (the result and its limits unchanged).
