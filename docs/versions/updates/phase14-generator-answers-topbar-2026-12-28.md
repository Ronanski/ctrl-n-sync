# Generator panel answers on the worker app; top bar on tablet (YUI, 2026-12-28)

## Generator panel: the presses had no answer
Cold by mouse at 3600 rpm (save p4/c-3600.json, 52G open): Speed Raise / Lower did not move the speed, and Close 41 / Close 52G showed
no words. The app runs its engine in a worker; the page holds a mirror. gen-panel.js tcsGenCmd returned '' on the mirror before any
check (the page must not write generator state, tcs-trip.js tcsMirror), so every refusal was lost on the screen. Now the same command runs
on a copy of the generator state on the mirror and only its words come back; the engine still makes the change.
What the presses meant at 3600 rpm: the ATS stood at step 2 (speed hold), and the speed buttons work from step 3 with the TCS holding
rated speed ("SPEED RAISE / LOWER: the turbine is not held at rated speed by the TCS"); 41 was already closed. Logic unchanged.
Test: tests/regress/gen_panel_mirror.js (old app: 3 FAIL, empty answers; new app: ALL PASS).

## Top bar on tablet
At 1180 x 820 the Speed button was cut at the right of the top bar. Below 1400 px the bar now uses smaller gaps and drops the frame
counter; below 1000 px (tablet upright) only the load stays beside the page name; below 700 px the numbers go (the overview shows them).
UI only: no logic, tag, alarm or link change (no MOC record).
