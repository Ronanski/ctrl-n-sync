# Phase 11 rule 0 cleanup (SUZU), batch 2: unit.js history notes and two start-up values (2026-11-28)

Binago (`src/analog/engine/unit.js`):
- Ang mga history note ("Before: ... snapshot", screen number sa comment) ay binura o pinalitan ng design / logic source.
- `ao` (coal-equivalent ng 1 T/H diesel sa cold start): 2.55 (galing sa operating procedure) -> 42.7 MJ/kg / (3,662 kcal/kg x 4.1868) = 2.78, DERIVED sa dalawang LHV ng cfb.js AN_BB (diesel textbook, coal FHI Tab 3).
- `rateUp` 7.5 MW/min: ang source ay ang TCS limit na AO TCE970-2 MAX TURBINE LOAD UP RATE 0 ~ 5 %/MIN (TCE185), dati operating procedure.
- `MWinit` 4.5 MW: naayos na ni RIN (PR 751, TCE190 p.132).
- Coal silo level LT-CL1008-A ~ C: 4.56 / 3.65 / 3.89 m (screen) -> iisang boundary value 4.5 m = gitna ng alarm list LOW 2.0 / HIGH 7.0 m (alarm list 20160912 sheet LT, PD-061); nasa labas ng model ang coal yard (unlimited coal, user 2026-11-24). NOT IN DOCS ang normal level sa silo drawing.
- Condenser vacuum comment (patch ni MEI): wala nang PR-OPE na "aux steam > 10 / MS > 12"; ang vacuum ay mula sa aux steam mass balance (anAuxStep) at sa vacuum breaker MV-AV1391 (DITL-56). Comment lang, walang code na nagbago.
- Mga line-up comment (MU expansion tank, BFWP suction, dosing pump, IA, DO pump): P&ID / design na ang source.

Sinubok (headless, sa build na ito): warm / hot start ALL PASS, diesel oil ALL PASS. Guards: no-fit, one-path, u-const, no-snapshot PASS.

Dalawang test na inakalang pula sa main (659daed2):
- `tests/regress/ditl150.js`: PASS sa main kapag bagong build (9 min, ALL PASS; pasado rin sa Simulation tests run 745). Ang naunang FAIL ay galing sa lumang build sa aking kopya, hindi sa code.
- `tests/regress/training_start.js`: patay na test. Tinatawag nito ang `lsHome.show` at ang Training page na tinanggal ng commit 49c6b982 (GO NO SOP, 2026-11-21). Wala ito sa anumang workflow. Tinanggal na ang file sa batch na ito (retired; ang Training page ay tinanggal ng 49c6b982, GO NO SOP 2026-11-21).

Natitira (62, live na value na galing sa screen / SOP; may-ari ang ibang part):
- KANA: SH tap shares 6.4 / 9.3 sa 11.6 (03.png); PT-BR1130 / 1150.
- RIN: initial load MWinit, turbine roll comments (PR-OPE 4.4 ~ 4.6), PT-HR1003 mean (OPERATING_POINTS), RH blow-off.
- MEI / NANA: anFwTagStep (PT-TS1013 / 1017 = screen pressure x MSF / 472.7, PT-TS1026, TT-TS1014 ~ 1027 ratios, BFWP suction 0.4 / 0.29, PT-FW1160 3.5, spray points 6.4 / 9.3), TT-FW1106 / 1160, TT-MS1007 4 C, PT-HR1001 0.7, condenser vacuum gates (aux steam > 10, MS > 12 from PR-OPE).
- AOI: Tburn0 / Tburn1 (PR-OPE 400 ~ 600 C), cold furnace pressure law (PR-OPE IDF / PAF start-up 13 % / 16 %), SA pressure 600 split, bed DP anchors 1016 / 1014 / 70 / 41, coal feeder noise from the plant trend (clSd), cyclone / O2 notes, PT-FG1009 615 / 392.
- SUZU: G17 (SNAPSHOT-TO-REPLACE). Hindi ito makukuha sa conduction ng tubo (k A / L ng 8" S40 ay ~0.02 W/K bawat 10 m, malayo sa 43 W/K): ang kailangan ay ang lokasyon ng TT-AS1017 laban sa PV-GS1031 at sa header (gland isometric MHPS TDA-15-046 Att-2), binasa ni YUA sa PC: ang daan ng tubo ay nasa docs (PV-GSn031 -> GS-n-021 8" 1.2 m -> header GS-n-001 8" 10.1 m, isang drain, walang vent), pero NOT IN DOCS ang lokasyon ng TT-AS1017. Kaya NO-SOURCE ang tag, hindi itinugma sa anumang value.
