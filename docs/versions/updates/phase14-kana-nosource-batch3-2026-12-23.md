# Phase 14 KANA: no-source values, batches 3-4 (2026-12-23)

- MAKER CATALOGUE (another maker, not the plant strainer), label only, value kept: unit.js CEP suction strainer free area / pipe area 3
  (IFC Islip Flow Controls "Y-Strainers" catalogue p.25: 4" 2.72:1, 12" 3.33:1, "3:1 approx.").
- DERIVED from plant documents (second PC read, private project file phase14/kana-nosource-pc-reads-2-2026-12-23.md):
  - unit.js AN_LP: the LP heater outlet lag is per heater C / (m_tube cp), C = water side + tubes (LP1 / 2 / 3 water 1.88 / 2.75 /
    1.56 m3; 394 x 2 pass U tubes OD 16 x 0.889 SA688-304, 481 / 371 / 370 m2; O&M V15-5 ~ 7 p.13, D1-0-037 R0; cp AISI 304
    Incropera Table A.1): about 22 / 29 / 18 s at 362.6 t/h (was one 120 s for all three); no tube flow = the outlet holds. The
    gland steam / ejector condenser rise has no lag now (its holdup is not in the docs). The pipe heat loss to the deaerator stays open.
  - unit.js AN_MT: the BFWP lube oil (bearing RTD) time constant = the oil tank on the cooler, M cp / (eff x Cmin): tank 525 L (KSB
    LOS O&M p.12 ~ 14), s.g. 0.87, cp 2.035 (Incropera Table A.5 engine oil) -> 1,905 s at the design water (was 1800 s).
- Not found on the PC (second read): drum separator DP, TECO motor test reports (no-load current, heat run), fan shop test, boiler
  water PO4 / conductivity band, compressed air header DP, sand / limestone valve stroke times.
Tested (save point "Start at 150 MW", headless world, 30 min hold): steady at 151 MW, LP heater outlets 70.4 / 90.4 / 114.6 C
(design 70.8 / 90.7 / 114.9), BFWP bearings steady, no NaN.
