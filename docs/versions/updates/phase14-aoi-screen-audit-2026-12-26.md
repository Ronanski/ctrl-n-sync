# Phase 14 · AOI screen-value audit, boiler side (2026-12-26 gabi PHT)

- Limestone dispensing vessel rest pressure: 0.1 mula sa screen -> 0.102 kg/cm2 = design back pressure sa boiler (1020 mmAq), DERIVED
  (bukas ang vessel sa conveying line kapag naka-rest). `tests/regress/limestone.js` ALL PASS.
- Limestone silo, sand silo, diesel tank: wala sa docs ang working fill level. Inalis ang screen citation; ngayon ay NO-SOURCE start state
  na itinakda ng scope (unlimited supply). Bukas pa (+3 NO-SOURCE marks).
- no-snapshot baseline 245 -> 233.
- Buong listahan (kasama ang bukas: ID fan speed curve 46.1 % -> 872 rpm mula sa screen, HMI fan fallback, diesel strainer; at ang para
  kina KANA / YUI): project files `phase14/aoi-nosource-2026-12-26/SCREEN-AUDIT.md`.
