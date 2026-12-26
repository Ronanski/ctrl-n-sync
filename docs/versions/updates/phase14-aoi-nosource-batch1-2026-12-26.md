# Phase 14 · AOI no-source batch 1 (furnace, fans, ash, flue gas), 2026-12-26 gabi PHT

- boiler.js FA blower damper: ang "linear, NO-SOURCE, 26.3 T/H at 42.8 %" ay lumang comment. Ang flow ay galing na sa anFav mula Phase 11
  (Continental 500.04 blower chart, FHI MB-054 nozzle law, TEXTBOOK DN500 butterfly Kv). Comment lang ang inayos; walang binago sa model.
- Bilang ng NO-SOURCE mark sa main: 80 -> 79 (`node tools/check/no-source.cjs`).
- Ang listahan ng natitirang AOI rows at kung ano ang magsasara sa bawat isa: project files `phase14/aoi-nosource-2026-12-26/BATCH1.md`.
- Walang test na binago. Walang run (comment lang).
