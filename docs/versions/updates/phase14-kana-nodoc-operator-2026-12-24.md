# Operator values without a document: lube oil set point sourced (KANA, 2026-12-24)

- TICLO1002 lube oil cooler outlet SV 46 C now has its design source (value unchanged):
  - MHPS operation manual L2 TG 2-1-1, Turbine Cold Start (STIE-14747): lube oil temperature set point 46 C at rated speed;
  - lube oil cooler L2 TG 2-3 R2 p.21: oil outlet 46 C average; plate data QA444922 p.35: oil outlet 46.00 C.
- Operator values with NO-SOURCE: 6 -> 5. The guard tools/check/operator-numbers.cjs NO_SOURCE_MAX is lowered to 5.
- Still NO-SOURCE, with what was found written beside each value in tools/model/operator-values.cjs:
  - AUX_STEAM_SV 10: line list AS-1-005 header operating 11 kg/cm2g, MHPS minimum 7.0; the split between the main steam and the cold reheat supplies has no document. Raising it to 11 would put the main steam supply above the cold reheat one (PICAS1005) at load, so the value stays.
  - LOAD_RATE 3 MW/min: the TCS allows 0 ~ 5 %/min; FHI gives no load change rate.
  - LP_BYP_SV, RH_BLOWOFF_SV, MSP_HOLD: unchanged (MSP_HOLD is in AOI's main steam set point work).
- No behaviour change: no value moved.
