# Live HP warming by clicks (2026-12-25, YUI)

## Result
Live HP warming by clicks, x5, from the save at the roll pressure (first-coal-to-roll-pressure/save-at-roll-pressure-60ksc, Cold,
main steam 60 kg/cm2): the ATS step HP TURBINE WARMING ran to its end (Start-up criteria page: "✓ HP turbine warming",
"TURBINE PREPARATION (in progress)") in about 207 plant minutes, then the ATS went on to the preparation and the roll. Clicks only,
0 steps by JS. Main steam held 59.8 ~ 60.2 kg/cm2 on the HP bypass, drum level -5 ~ +10 mm, no trip.

## Change (test only)
- Stage 3 WARM_TEST: stops when the warming step is done (ATS step >= 0). It waited for "no step running" as well, which the ATS in
  AUTO never shows (it goes on to the next step at once), so the run did not stop at the end of the warming.
