# Phase 14 · AOI screen-value audit, boiler side (2026-12-26 gabi PHT)

- Limestone dispensing vessel rest pressure: 0.1 mula sa screen -> 0.102 kg/cm2 = design back pressure sa boiler (1020 mmAq), DERIVED
  (bukas ang vessel sa conveying line kapag naka-rest). `tests/regress/limestone.js` ALL PASS. no-snapshot boiler.js -1.
- Limestone silo, sand silo, diesel tank: wala sa docs ang working fill level, kaya bukas pa. Hindi pinalitan ang label sa PR na ito:
  ang paglipat nila sa NO-SOURCE ay magpapataas ng no-source baseline (hindi pinapayagan); nananatili silang nakalista sa no-snapshot.
- Buong listahan (ID fan speed curve 46.1 % -> 872 rpm mula sa screen, HMI fan fallback, diesel strainer; at ang para kina KANA / YUI):
  project files `phase14/aoi-nosource-2026-12-26/SCREEN-AUDIT.md`.
