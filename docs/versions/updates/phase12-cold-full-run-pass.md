# Phase 12 Cold run: Cold → 150 → 90 → 45 MW passes from the saves (2026-12-04)

Test and operator guide only (tests/scenarios/phase12-cold/5-load-to-150mw.cjs, OPERATOR_GUIDE 5.6); no app logic or model change.
Follows phase12-cold-stage5-heater-coal.md.

## Result (stages 2 ~ 6 from today's saves, app 3.2.5-beta.10)

- Stage 2 ~ 4: Cold → 45 MW, start-up burners out under coal (oil 0).
- Stage 5: heaters in at 45 MW, then 45 → 150 MW in 156 min with no trip. 150 MW held 30 min, then 90 MW held 30 min. PASS: MSP − SV −2.1 .. +1.5, drum max 147 mm.
- Stage 6: 90 → 45 MW below 220 T/H (BU-CMD), held 30 min. PASS: MSP 121.5 ~ 128.6, drum max 35 mm.

## What changed

The coal answers in MSP only after ~10 ~ 15 min (bed and refractory heat). Two hand rules in stage 5 were too strong for that lag:

- **Coal trim while the heaters go in.** Was Kp 1.2 T/H per kg/cm2/min, clamped −4 / +2. It cut the coal 37 → 22 T/H in 10 min, and MSP swung 126 → 110 → 131 (drum L.L. at m65). Now 0.03 × (123 − P) − 0.5 × dP, clamped ±1 T/H a minute. The feedwater enthalpy step stays outside the clamp.
- **HIC-BM by hand (boiler follow, 5.6).** Was 0.25 × (123 − P) − 1.5 × dP, up to +1.5 %/min. At MSP 116 it lifted the coal 30 → 46 T/H in 10 min (drum L.L. at m69). Now it uses the stage 6 rule, 0.05 × (123 − P) − 1.0 × dP, clamped ±1 %/min.

## Not tested / left

- One low point remains after the hand-over: MSP 106 at m60, with no trip.
- Stage 5 is not in Checks: the run takes ~65 min, longer than one step's 30 min, and needs a 1.6 MB save.
- Saves: /mnt/project-files/phase12/cold-150mw-held-, cold-90mw-after-150-, cold-45mw-after-loaddown-2026-12-04.json.
