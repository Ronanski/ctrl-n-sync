# Cold load: field breaker 41 open (YUI, 2026-12-28)

Seen: Cold by mouse from the 3600 rpm save (p4/c-3600.json): after the 3600 rpm heat soak the turbine program stood at EXCITATION for
70 plant min and never went on (also headless from the same save: step 3 complete at m88, step 4 never taken by the sheet to m140).
Cause: the Cold load kept the generator field of the 150 MW start: field breaker 41 closed and the voltage up at standstill (every Cold
save of 12-26 / 12-27 has "f41": true). With 41 closed and the voltage OK, criteria D4 (the out condition of step 4) stood before step 4
was selected, and the sheet refuses the select while D4 stands (310SC90-795 sheet 8; TCA524 SEL / ORDER stayed 0).
Fix: unit.js Cold load ends with the turbine trip of the generator (tcsGenTrip: ST TRIP opens 41 and the AVR, G-4), as a plant after a
trip from load is. Test tests/regress/cold_field_breaker.js: old app 2 FAIL (41 closed, Close 41 "already closed"), new app ALL PASS;
tests/regress/cold_ambient.js still ALL PASS.
Test operator (stage 3): a Cold save made before this fix has 41 closed; before EXCITATION the operator presses Open 41 on the Generator
panel (live tool: two presses, the button arms first).
Plant state at load only: no logic, tag, alarm or link change (no MOC record).
