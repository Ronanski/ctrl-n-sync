# Hotwell inflow from the condenser ports (KANA, 2026-12-25)

Found on AOI's Set C 150 MW save (PR 946): the balance-steady pegging case had a whole-plant water / steam residual of 1.256 T/H in its
first minute (limit 1), the only check that blocked the save.

## Cause (per part, minute 1 of the case)
- Whole residual 1.256 T/H = MEI +1.219, KANA + RIN -0.026 (the reheat steam is counted in store.RIN while its in / out ports sit
  with KANA: they cancel), NANA +0.006, SUZU +0.056.
- MEI: the hotwell level integrated `hwIn = turbine inlet steam - deaerator take-in - aux take-off ...` (plant.js anCycFlows), which
  assumes the reheat volumes and the HP heater shells hold no steam. The ports that enter the condenser added up to 366.19 T/H, the
  hotwell took 365.17 T/H.
- Why it showed here: the case opens the deaerator pegging; the cold reheat take-off to the aux header rises 4.8 -> 8.5 T/H, the reheat
  pressure falls and the reheat steam store (AN_RHV volumes, IF97) gives up about 1 T/H: the IP turbine passes 398.87 T/H (hrh) with
  397.91 T/H in (crh.rh_in). That steam reaches the condenser (lp.exh); the old form never put it in the hotwell.

## Fix (physics, no number)
- `src/analog/engine/plant.js` anCycFlows: the hotwell takes what the ports say ENTERS the condenser (lp.exh, lp.bypass, gs.spill,
  gs.leak, gs.lps, ej.steam, ext.w_lp, hph.emerg): the MEI inlet list of ports.js anHeatParts, one path. Before the turbine model has
  written its ports, the old form. In a steady state both agree (0.014 T/H at minute 3).
- No limit, set point or test changed.

## Tested
- Set C save (86f0cb24 + this fix): `tests/lanes/model/balance-steady.cjs` PASS: pegging res 0.25 / 0.111 / 0.113 / 0.096 / 0.117 /
  0.108 T/H, signed mean 0.132; RH spray 0.301 / 0.072 / 0.049 / 0.028.
- Not run locally on this branch: the other balance lanes (Checks runs them).
- `tests/regress/water_return.js`: the HP bypass case now adds its 60 T/H on the port the hotwell reads (lp.bypass, the LP bypass to the
  condenser, MB-012 items 6, 10) instead of U.mhp; same law, same expected +60 T/H; vent case unchanged. ALL PASS.
- `tools/check/port-readers-baseline.json`: gs.leak taken off (read now).
- Set C save + this fix: `tests/lanes/model/balance.cjs` PASS (150 MW hold 0.045 / 0.043 / 0.043; sootblower 0.002 ~ 0.078); the open
  "pegging right after the sootblower" reading is now 0.262 T/H at its first minute (was 1.43).
