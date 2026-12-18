# Phase 14: NO-SOURCE batch 5, mga linya ng kasaysayan (YUI 2026-12-18)

222 -> 217. Hindi bagong value: ang 5 linyang ito ay may source na (DERIVED o design) sa parehong talata, at ang "NO-SOURCE" doon ay tungkol sa DATING value ("was ... NO-SOURCE"). Nahati lang ang "was" sa naunang linya, kaya binilang pa ng `tools/check/no-source.cjs` (ang tuntunin nito: "was" at "NO-SOURCE" sa iisang linya, hanggang 40 titik ang pagitan). Inayos ang pagkakahati ng linya, walang binagong value o code.

- boiler.js: dispensing vessel 30 s (O&M 2.3.4 / 2.8, xls sheet 60), dating 20 / 20.
- elec.js: EDG start sequence (ASCO / DSE7320), dating 10 s NFPA 110.
- fw.js: drain loss sa mixture density pagkatapos ng flash, dating isang density.
- unit.js: lube oil Petroff law, dating linear; TT-HR1010 energy balance, dating generic loop line.
