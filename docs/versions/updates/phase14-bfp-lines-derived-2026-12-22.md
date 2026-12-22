# BFP lines, switch differential and pipe cooling derived from the documents (2026-12-22, YUI)

- `plantsw.js` W.sucP: BFP suction line loss DERIVED from isometric K1AU3-P3-1-101 R13 p5-10 (12" S40; common 42.3 m, 5 x 90 LR, 1 x 45, tank outlet; branch A / B 9.3 / 17.1 m to the tap, 4 / 5 elbows, tee branch, gate) by Crane TP-410: K 3.431 + 2.220 / 2.733. 150 MW save: PT-FW1115 about 7.1 kg/cm2 (about 0.1 lower than before).
- `fw.js` anSuFw: start-up valve FCV-FW1130-2 gets the same pump-to-valve and valve-to-drum lines as FCV-FW1130-1 (same control station, P3-1-004 R9 p5), solved as anMainFw. Cold stage-2 save: start-up flow 120-130 T/H, steady, no trip.
- `plantsw.js` PSL-PA1043 / PSH-DO1043 dead band 0.25 bar (FEMA DWR625 sheet, burner instrument list 1612 13-4-03 p7).
- `unit.js` TT-AS1015 no-steam cooling 300 s -> 21,170 s DERIVED (AS-1-008 6" 10.6 m, R23 p21/22; loss basis TDA-15-046 R2 Att-2); Mc17 / UA17 mark was stale (already derived).
- `cooling.js` stale note: TT-CW1060 comes from the ash cooler energy balance AN_BAC (not "supply + 1 C").
- NO-SOURCE 143 -> 137. Saves used: phase14/cold-150mw-lineup-held, cold-stage2-end, cold-synced-initial-load.
