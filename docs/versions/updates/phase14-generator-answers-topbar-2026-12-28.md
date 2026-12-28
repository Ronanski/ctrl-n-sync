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

## Second batch: what the UI check found (1180 x 820 and 820 x 1180 touch, 1366 x 768 and 1600 x 900 mouse; every page, four faceplates, Speed menu, Alarm list)
- Top bar: with the page list open the Speed button was still cut at 1180 px: below 1400 px drum level and furnace pressure leave the
  bar (they are on the overview); below 1000 px (tablet upright) the numbers leave it. Checked: every button of the bar inside the screen at
  1180, 1366 and 820, list open and shut.
- Alarm list: it grew above the top of the screen (title at -10 px). A popup is now never taller than the room between the top bar and
  the alarm line; the list scrolls inside (title at 54 px at all three sizes).
- Touch: the compact faceplate buttons (A, M, Trend, close mark) were 20 ~ 22 px high: 32 px on a touch screen. The press tags of a page
  fitted whole (Sootblowers N-1011 ~ N-1038: 15 px high on a 1180 px tablet) get a finger area 8 drawing units above and below, never
  sideways (left / right wall tags stand side by side); checked: a touch 4 px above or below each of N-1011, N-1027, N-1031 opens that tag,
  with a mouse it does not.
- Tablet upright: the page cannot be fitted whole (820 px), so it keeps its readable size and is meant to scroll under the finger, but the
  drawing (touch-action none on every svg) stopped the finger: the right half of every page could not be reached. Now a swipe scrolls it
  (checked: Feedwater, 569 px). A fitted page (landscape tablet, PC) stays fixed as before.
- Words over words on a tablet: on a page fitted under 0.85 every word grows to 11 px (hx-core.js minText), so labels planned at 1920
  touch their neighbours. A check of every page at 1180 x 820 (text boxes crossing by more than half their height) found ~25 pages with
  small touches (4 ~ 15 px) and these large ones, fixed: Coal "Limestone and sand trains ›" over the silo's Dispensing vessel row (link
  50 units lower), Reheat "Auxiliary steam ›" under the valve's Closed 0 % (40 units lower), Control system group headings into each
  other and into the controller names (on a small drawing the headings are in plain letters without the wide spacing; 14 units higher).
  At 1600 x 900 the same check finds none. Still open (listed in the known gaps): Combustion air "To the coal pipes ›" under blower A
  readings, Make-up pump strainer rows under V-MU0009 / V-MU0011, Turbine states column headings, Feedwater drum level box titles.
