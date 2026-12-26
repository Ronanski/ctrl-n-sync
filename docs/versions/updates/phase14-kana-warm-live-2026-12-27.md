# Warm start by mouse: test operator fixes (KANA, 2026-12-27)

Live run of the new Warm save (src/data/stwarm.txt, PR 1012) with the live run tool, in pieces with a save after each.
Files: project folder phase14/live-rehearsal-2026-12-23/warm-to-sync-2026-12-27/.

What the operator does differently in stage W1 (`tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs`):

- Debris filters S-1502 / S-1504 (DITL-39): the new Warm save keeps both panels IN OPERATION (output rows 4 / 15). The faceplate
  greys AUTO START then, the press was refused and the live run stopped (piece 1 try 1). The operator now looks at the IN OPERATION
  lamp and presses START only for a panel that is not in operation.
- Drum pressure in the heat-up (Warm / Hot): the save's MS blow-off PICMS1002 SV is 115 (ABC-013 b, the trip preset), and the HP
  bypass PICMS1006 is on its AUTO leg with the logic SV 80.3 (ABC-050 M.0704 <- M.0124; MANUAL is refused). The light-off raised the
  drum 59 -> 87 kg/cm2, the bypass opened to 56 % at once (~100 T/H), the drum fell below -100 mm in 2 min and DRUM LEVEL L.L.
  stopped the PA fan (piece 2 try 1). The operator now sets PICMS1002 AUTO at the drum pressure he finds (OPERATOR_GUIDE 9: the
  blow-off holds the pressure found). Cold (LIGHTOFF_TO / HOLD_PD) is unchanged.
- OPERATOR_GUIDE 9.7 says the same.

Tested (live, mouse only, 0 JS, machine guard on): piece 1 line-up to four burners PASS (start: Warm save warm-p11, HP metal
420.0 C); piece 2 oil heat-up to coal permit PASS in 10 oil-minutes, drum held 62 ~ 64 kg/cm2 (start: piece 1 end save
w1-burners.json). Headless check of piece 2 from the same save: coal permit m25, drum -78 ~ +101 mm, no machine stop.
Not tested: Hot and Cold with these lines (the Cold path does not take them; Hot takes the blow-off hold).
Watch: at coal permit the deaerator level is -297 mm (the blow-off vents the steam); stage 2 sends it to the condenser.
