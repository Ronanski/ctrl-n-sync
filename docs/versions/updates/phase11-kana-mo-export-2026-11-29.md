# Phase 11 KANA: the sweep can read the water outside the drum (2026-11-29)

- Bug in PR 761: the sweep snap (`tools/accept/part1.cjs` drum.mo) read `AN_THERM` and `anWaterRho`, but in the page they are not
  global (`typeof` = undefined), so `mo` was null in every sample and the storage of the 147 m3 outside the drum was never counted.
  Seen on sweep-after760-allfields: final feedwater row 186 / 276.
- Fix: `src/analog/engine/plant.js` puts `AN_THERM` and `anWaterRho` on `window`, the same way as `AN_CYC`. Numbers only, no change
  to the model.
- Tested in the built page: typeof object / function, mo 91,034 kg at the 150 MW start (Tw 337.3 C). Guards pass (no-snapshot,
  no-fit, one-path, u-const).
- Expected on the next sweep: on the after-760 samples, with the drum water estimated from the SH pressure + 4, the row goes
  from 185 to 261 / 275. What is left: 13 samples at the 45 MW hold, FW 5.5 T/H over the target. Main steam there is 154 T/H
  against HB 150.3 (+2.5 %, steam side), and feedwater follows main steam within ~2 T/H.
- Not tested: a full sweep with the fix (next leg round).
