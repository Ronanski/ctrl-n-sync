# Phase 12: Warm drum dip at the 45 MW hold (RH blow-off closing rate)

- Problem: Warm stage 5 drum level reached -159 ~ -166 mm (limit +-150) at the 45 MW hold; Hot and Cold passed.
- Cause (per-minute log, Warm save): the test closed the RH blow-off PICHR1391 at -10 %/min from 100 %. The vented reheat steam then went
  through the IP / LP turbine; at a held 45 MW the governor closed the CV and MSP rose 122 -> 132 in 11 min, above the MS blow-off
  PICMS1002 SV 128 (HP bypass SV + 5, OPERATOR_GUIDE 3.3). PCV-MS1001 vents upstream of the steam flow element FIQMS1031, the
  three-element feedwater missed that steam and the drum fell (m13-16 -127, m29-32 -166, m46-47 -214 with a slower coal rule).
- Fix (test operator only, no app change): RH blow-off -5 %/min (OPERATOR_GUIDE 3.3), held while MSP > 125 or MSP rises faster than
  0.5 kg/cm2 a minute (FHI Fig 1 rate). The coal hand rule is unchanged (a lower integral 0.0125 was tried: Warm 214 mm, reverted).
- Result, stage 5 (45 -> 150 MW 30 min -> 90 MW 30 min), app on main 57ba1c2:

| Start | drum max before | drum max now | MSP - SV |
|---|---|---|---|
| Warm | 166 mm FAIL | 62 mm PASS | -2.4 .. 1.6 |
| Hot | 53 mm PASS | 93 mm PASS | -2.4 .. 1.6 |
| Cold | 111 mm PASS | 64 mm PASS | -2.4 .. 1.5 |

- Also: DBG_FROM / DBG_TO env for the per-minute debug lines of stage 5.
