# Air preheater LOW / NORMAL SPEED (YUI, 2026-12-26)

**Before:** the DCS LOW SPEED SELECT push button (DITL-43 row 14, M.1423) reached its output O.0208 CSC-FA1052M1-2 "LOW SPEED SELECT"
to the air preheater inverter panel, and nothing answered it: the rotor stayed at normal speed and the speed lamps did not change.

**Now (sources: Howden O&M manual Rev0, L20):**
- Sheet 43, 3.2.24 (ATV71 inverter): normal speed 1765 r.p.m. at 60 Hz, slow speed 827.4 r.p.m. at 28.13 Hz, the slow speed is for water
  washing; "Slow speed select: contact closed for slow". The inverter panel model (03b-sim.js invStep) follows O.0208.
- Technical Data 2.0: rotor 1.10 rpm at normal speed, so 1.10 x 827.4 / 1765 = 0.516 rpm at slow speed.
- Sheets 41-42 (speed monitors): at wash speed SPEED NOT LOW (row 11) opens and SPEED NOT L.L. (row 12) stays made.
- Heat carried by the matrix (boiler.js anAphStep): Cr = M cp N, M = 99.0 t of element steel from Technical Data 2.0 (23039 m2 single
  sided, HC11c 800 x 0.50 + 800 x 0.50 + 300 x 0.80 mm, 7850 kg/m3), cp 0.47 kJ/kg K -> 853 kW/K at 1.10 rpm. Kays & London rotation
  factor 1 - 1 / (9 Cr*^1.93), Cmin = the through-air. The model takes only the ratio to the normal-speed factor at the same air, so
  normal speed is exactly as before. With the effectiveness law of PR 980 the product kE x kM carries the cap 1 / eSA (AOI).

**Result at 150 MW (by mouse):** LOW SPEED: rotor 0.516 rpm, NOT LOW 0, PA out 279.1 -> 275.9 C, SA about -4 C, gas out about +3 C, no
trip in 2 min; NORMAL SPEED: all back. Normal speed against main over 300 s at 150 MW: PA 279.163 / 279.163, SA 294.536 / 294.536, gas out
124.495 / 124.495 C (differences 1e-4 C come from the 2 s sampling offset of the two runs).

**Test:** tests/regress/aph_speed.js (old app 4 FAIL, new ALL PASS), added to the regress lane.
