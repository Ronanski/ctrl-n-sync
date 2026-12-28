# Known gaps of the app (YUI, 2026-12-28, at the end of the subscription)

Short list for whoever picks the app up next. Detail of each item: docs/versions/updates/ (file named in brackets).

## Works (checked on the real app)
- Start states 150 MW and Cold on the start screen; every plant page, faceplates (control and Y/N), alarm list, annunciator, trends.
- PC (1366 x 768 and up) and tablet landscape 1180 x 820: every button on screen, faceplate buttons 32 px on touch (phase14-tablet-ui).
- Generator panel: every press answers in the worker app (phase14-generator-answers-topbar).
- Hot start by mouse: roll, sync, 45 MW (phase14 hot start, 12-26).
- Cold start by mouse, in pieces from saves: line-up, light-off, heat-up, coal permit, roll to 3600 rpm, heat soak, excitation, 52G
  closed at initial load 5.6 MW, 0 steps by JS (phase14-cold-field-breaker).
- Warm start by mouse: to 52G closed (KANA, 12-27).

## Not yet checked
- Cold: initial load to 45 MW by mouse. Resume save: /mnt/project-files/phase14/live-rehearsal-2026-12-23/cold-to-sync-2026-12-26/p6/
  after-sync-initial-load.json (52G closed, step 5 initial load hold), with tests/scenarios/phase12-cold/3-roll-sync-load.cjs.
  Note: the saves of 12-26 / 12-27 have field breaker 41 closed from before the Cold fix; the stage 3 operator opens it.
- Warm: load-up after sync. The coal rule after the 52G close is now in stage 3 (KANA's fix, tests only): headless from
  warm-to-sync-2026-12-27/p3/c-D.json reached 27 MW with no trip, the run to 45 MW was not finished. Resume live from p3/c-D.json.
- Cold piece 3 again by mouse (HP bypass SV stepped down 5 kg/cm2 every 30 s): headless replay only (drum -14 ~ +117 mm).
- Tablet upright (820 x 1180): the page keeps its readable size and scrolls sideways; not fitted whole.

## Open on the screen (small)
- Words that touch on a tablet (11 px minimum on a fitted page): Combustion air "To the coal pipes" under blower A readings, Make-up pump
  strainer rows under V-MU0009 / V-MU0011, Turbine states column headings, Feedwater drum level box titles, and ~20 touches of 4 ~ 15 px.
  None at 1600 x 900.

## Values with no document
- Register: node tools/audit/assumed_register.js (every NO-SOURCE / ASSUMPTION line with file and line). Ranked open list:
  /mnt/project-files/phase14/nosource-batch2-2026-12-26/closed-open-ranked.md. The search for values that leave a blank on the
  screen was NOT done in this round (usage limit); none were added as TEMPORARY ASSUMPTION.

## Known behaviour that is not a bug
- Speed Raise / Lower on the Generator panel do nothing until the turbine control holds rated speed (ATS step 3 or later).
- Cold heat soak at 3600 rpm: ~96 plant min (TCA586 TIME3) before excitation.
- PR-OPE-5002 step 7150 "SV = PV before AUTO" against the user rule "SV only in AUTO": the operator steps the SV down after AUTO.
