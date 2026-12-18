# Phase 14: NO-SOURCE batch 8, LP heater water level (YUI 2026-12-19)

- fw.js: ang water surface ng LP heaters (H1 No.6, H2 No.5, H3 No.4) ay chord ng shell sa level, gaya ng HP heaters. W.L. sa ilalim ng shell CL mula sa K1AU3-D1-037 R0 (YUA PC read, project file mei-lph-flash-reads-2026-11-28.md): 435 / 415 mm nakalimbag, No.4 mga 400 mm DERIVED (sukat sa drawing, nasa revision cloud). Dati: 0.7 x diameter (NO-SOURCE). Ang anHpShellW (water balance) ay HP heaters lang pa rin.
- unit.js: tala ng seal pot: may elevation na sa C-0-002 T-301 (FL +15820 ~ +20450, return leg FL +14797), pero wala ang taas ng PT-FG1009 taps at distributor, kaya NO-SOURCE pa rin ang head.
- Bilang: 169 -> 166.
- Hinanap sa project files ang natitira: tcs-backup-tables, tcs-design-values, at lahat ng reads ng KANA / AOI / SUZU / RIN / NANA / MEI / YUI / YUA (tube wall, seal pot, diesel, castable, bulk density, valve Cv / stroke, soft starter, airlock, gland, loop volume, hood, expansion, bearing loss). Nakasulat doon na NOT IN DOCS ang mga ito.
- Sinubok: 150 MW save point (st150) 10 min: heater levels -13 ~ -3 mm, steady, 151 MW. tests/lanes/fw/hp-drains PASS. no-source PASS 166.
