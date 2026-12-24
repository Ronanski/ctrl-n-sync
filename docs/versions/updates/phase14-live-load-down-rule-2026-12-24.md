# Live operator: load-down rule and light-off by clicks (2026-12-24)

## What the operator saw
The live (mouse-click) load-down 90 -> 45 MW took about 0.27 MW/min. The headless acceptance operator does 0.6 MW/min.

## Cause
Not the clicks. Stage 6 (`6-heaters-and-load-down.cjs`, d45) lowered the turbine target only while main steam pressure sat inside 123 ± 3 kg/cm2 and was steady. Below 90 MW the pressure sat near 127, so the target moved only 10 times in 80 minutes.

## Change (test operator only, plant model untouched)
- Target goes down 0.6 MW each minute (PR-OPE-5003 0.4 %/min, same rule as `tools/accept/part1.cjs`).
- HIC-BM steers to the shared sliding pressure goal `tools/model/msp-sv.cjs` (HB sliding line + line drop) instead of a fixed 123.
- Resume save every 20 plant minutes.
- `w1-warm-hot-light-off.cjs`: in LIVE mode the cold standby line-up (REMOTE, field presses, bottom drains, damper control) goes through faceplate clicks; `STOP_AT=burners` saves after four burners.

## Found by the 90 -> 45 MW live run (r7) and fixed
- One pass of the stage 6 loop takes about 2.5 plant minutes in a live run, because the clicks run at x1 while the plant runs. A step per pass gave 0.47 MW/min. The step now follows the plant clock (AN.unit.t): 0.6 MW per plant minute.
- The page list on the left scrolls by itself. Pages below the fold (Condensate, Heater drains, Circulating sea water) were scrolled with the wheel over the plant page, so the click landed off the screen and the page never changed. Faceplates on those pages were not found 123 times, including the make-up bypass MV-MU1001 at hotwell 464 mm. The wheel now goes over the list. A target that is still off the screen counts as not found and is no longer clicked blind.
- Root of the not-found items: base.cjs shrank the page to 1600 x 900 when screenshots were on, while live.cjs clicks by 1920 x 1080. The bottom of the page list and the Plant menu were off the screen. LIVE now keeps 1920 x 1080; the rerun from the 90 MW save finds the heater drain loops at once.
- openLoop closes an open faceplate and opens the page again before it gives up.
- App: the TCS load-up rate box refused rates below 0.5 %/min, with no source. The TCS takes 0 ~ 5 %/min (AO TCE970-2 MAX TURBINE LOAD UP RATE 0 ~ 5 %/MIN, turbine.js rateUp). The box now takes more than 0, up to 5. The FHI Cold start-up rate 0.38 %/min (P2S7 Fig 2) can be typed, and live.cjs types two decimals.

## Tested
- r7 (old rule, before the plant-clock step), from phase14/hot-down-90mw-2026-12-21: 90 -> 45 MW by clicks, no trip, drum -10 ~ +5 mm. 45 MW reached at plant +110 min. The 7000 s cap ended the hold.
- Probe (same save, new station build): after the Reheat page, Condensate (MV-MU1001), Circulating sea water (S-1502) and the LICHD11051 faceplate all open by clicks.
- r8 (all fixes, station build on this branch), from the same 90 MW save: 90 -> 45 MW by clicks in about 54 plant minutes (about 0.8 MW/min), no trip, drum -9 ~ +17 mm, 1 screen miss: TICHR1002A REMOTE at minute 2 (reheat temperature stayed on the operator set value), then 45 MW held 30 min (main steam pressure 99.4 ~ 125.7). Hotwell level alarm minutes 1 ~ 4 only, from the save.
- Reheat temperature TICHR1002A has an SV switch but no REMOTE in the drawing, so its faceplate has no R; its logic set value is the "SV: LOGIC" button in the Engineering fold of the same faceplate. The live driver now presses that when there is no R. Probe from the 90 MW save: SV source went from "operator (COS)" to "from the logic path", SV 527.3 C.
- Light-off rehearsal (cold-two-burners-22ksc save, 40 min cap) found the faceplate of the loop before lying over the next loop's symbol: the arrows for oil valves B and C went to the open faceplate. openLoop now checks that the open faceplate is the loop's own, else closes it and clicks again. Probe: oil valve B then D, each moved to 20 % on its own faceplate.
- Live line-up from cold standby stopped at minute 10: two test operator guards (stations back to REMOTE, the main steam pressure SV slide) called the headless-only TOP inside the page. Both now go through the same operator call T, which clicks in a live run and is unchanged headless.
- A live 'cold' run started at 150 MW: the driver always picked the 150 MW row of the start chooser. It now takes a start row (150 MW / Cold / Warm / Hot); base.cjs gives Cold for 'cold'. Checked: the run log shows "start row: Cold", plant time 0.
- A loop already on its logic SV (SV: LOGIC) is not pressed again on every guard round.
- The 0.38 entry is not tested live yet: at this save the TCS follows the DCS, so no question box shows.
Not yet. The PR stays draft until the live runs pass from the 90 MW save and the cold-two-burners save.
