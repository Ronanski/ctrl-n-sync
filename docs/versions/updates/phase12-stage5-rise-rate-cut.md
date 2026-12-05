# Phase 12 stage 5: the hand coal cuts a pressure rise faster than the Fig 1 rate (2026-12-05)

Test only (tests/scenarios/phase12-cold/5-load-to-150mw.cjs). No app logic or model change. Follows phase12-warm-hot-restart.md.

## Why

At 45 → 60 MW the hand coal held its value while MSP rose 105 → 133 at 2 ~ 3 kg/cm2 a minute. Two rules allowed this:

- the FIC-CF / FIC-CM trim cut only above 126 kg/cm2;
- HIC-BM was lowered only above 126 kg/cm2.

Above 128 the MS blow-off PCV-MS1001 opened. Its steam leaves upstream of FIQMS1031, so the feedwater SV (0.9 × FIQMS1031) missed it and the drum fell to −226 mm (Warm).

## What changed

- A rise faster than 1 kg/cm2 a minute (FHI Fig 1) is cut at once, at any pressure: −0.5 T/H on the hand coal, and HIC-BM by its rate rule.
- An MFT in stage 5 now prints the standing trip causes (H.why) and the level.

## Result (stage 5 judge, drum limit ±150 mm)

- Cold (from the 45 MW save of the passing run): PASS. Drum max 111 mm, MSP − SV −2.4 .. +1.5. 150 MW at minute 211 (before: 156).
- Warm: drum 227 → 194 mm. Hot: 171 → 161 mm. Both hold 150 MW and 90 MW for 30 min with no trip, but still FAIL the drum limit.

## Not done / left

- The rest of the Warm / Hot dip comes in stage 5's first 10 min: the RH blow-off closes and MSP rises 122 → 131. A stage 4 change (close it during the 45 MW hold) is being tested.
- MS blow-off SV 130 (the at-load preset of ABC-013 SI0361): Hot passed with it at 145 mm, but Warm still rose to 133 and had an MFT. Not used.
- Cold stage 3 from the stage 2 save trips at minute 7 (bed 648 °C, under the coal permit). It trips the same way on the app from before PR 815, so it is not the burner air change.
