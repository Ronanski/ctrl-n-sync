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

## Tested
Not yet. The PR stays draft until the live runs pass from the 90 MW save and the cold-two-burners save.
