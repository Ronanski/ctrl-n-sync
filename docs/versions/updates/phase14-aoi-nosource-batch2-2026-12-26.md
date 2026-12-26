# Phase 14 · AOI no-source batch 2, 2026-12-26 gabi PHT

Sarado (1):
- boiler.js limestone dispensing vessel, start content: dati 0.6 x vessel mula sa plant screen (Rule 0). Ngayon = ang tuktok ng feed cycle
  (estado matapos mag-refill): LSL x dispensing + LSH x lock = 0.3 x 1792 + 0.9 x 896 = 1344 kg (75 %). DERIVED mula sa vessel volumes
  (O&M L5-3 section 1), bulk density at ang dalawang probe height (na may sariling NO-SOURCE mark pa rin).
  Sinubok: `tests/regress/limestone.js` ALL PASS (150 MW start, rest, seals, isolating valves, feeder start, emergency stop).

Hindi naisara (walang matibay na derivation, bukas pa):
- FA blower silencer share kapag parehong bukas ang outlet at silencer SOV: ang "vent takes all" ay hindi tugma sa physics. Ang DN150 vent
  ay choked sa ~18.7 T/H (Cd 1) / ~13 T/H (Cd 0.7) sa header na ~3300 mmH2O (0.0404 A p0 / sqrt(T0), A 0.0177 m2, T0 ~353 K), kaya
  bahagi ng ~22 ~ 24 T/H ng blower ay papasok sa header. Ang hati ay nakadepende sa silencer DP at Cd (NOT IN DOCS), kaya walang
  binago. Start-up stroke lang ito (ilang segundo).
- Ash cp (cfb.js): walang coal ash oxide analysis sa docs (FHI Tab 2: ash 6.82 % lang); quartz pa rin para sa buong bed. Transient lang.

Nakita pa (hindi binago sa PR na ito): ang silo levels ay galing pa sa screen (limestone 69.4 %, sand 50.1 %). Silo = unlimited supply
(scope 2026-11-07), display lang, walang physics na nagtatakda ng numero.

Bilang ng NO-SOURCE marks: kasama ang PR 999, 80 -> 78.
