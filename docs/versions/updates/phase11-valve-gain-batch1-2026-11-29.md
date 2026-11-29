# Phase 11 Rule 0: loop gain from the control valve sheets, batch 1 (2026-11-29)

**Binago**
- `src/analog/engine/plant.js` AN_VALVE_K: ang gain ng tatlong generic loop ay galing na sa control valve sheets, hindi na sa range rule (NO-SOURCE). Lahat DERIVED mula sa sizing cases na naka-print sa vendor sheet:
  - PICSB1052 (PCV-SB1053 sootblowing steam, K1AU3-E2-0-123 doc p43): choked ang valve at ang lance nozzle, 0.254 kg/cm2 bawat %, Ka 0.508.
  - TICMS1022 (HP bypass spray TCV-FW1060 + PCV-MS1020, K1AU3-D1-0-043): 579.5 kg/h spray bawat %, heat balance IF97 = 2.77 C bawat %, Ka 0.462.
  - TICHR1012 (LP bypass spray TCV-CD1115 + PCV-HR1010, K1AU3-D1-0-043): 834.8 kg/h bawat %, 4.84 C bawat %, Ka 1.613.
- Ang anchor ay nananatili sa physics-settled start; ang linya ay iniikot sa anchor point (walang talon ng PV).

**Natuklasan:** sa 30 loop ng listahan, 8 lang ang tumatakbo sa generic na linya sa 150 MW (FA1043A ~ D, PICFG108, PICSB1052, TICMS1022, TICHR1012). Ang LICCD1104 / LICCD1110A / FICCD1120 ay nasa condensate cycle balance (AN_CYC, may sariling valve sheet); ang iba ay hawak ng unit model.

**Sinubok**
- Headless 150 MW start, 5 plant min: ang tatlong PV ay walang talon (PICSB1052 0.05, TICMS1022 372.13 ~ 372.14 C, TICHR1012 136 C); Pd 142.89 ~ 142.90.
- no-fit, no-snapshot, one-path, u-const: PASS. Sootblower lane: tingnan ang Checks.

**Natitira:** FA1043A ~ D burner air dampers (E2-0-142: butterfly, walang flow curve = NOT IN DOCS); PICFG108 (ID fan at draft: sariling hakbang).
