# Phase 11 Rule 0: generic loops to design data, batch 1 (2026-11-29)

**Binago**
- `src/analog/engine/plant.js` AN_VALVE_K: ang gain ng PICSB1052 (PCV-SB1053 sootblowing steam, K1AU3-E2-0-123 doc p43) ay galing na sa valve sheet: choked ang valve at ang lance nozzle, 0.254 kg/cm2 bawat % (DERIVED), Ka 0.508. Dati: range rule (NO-SOURCE).
- `src/analog/engine/unit.js`: ang LP bypass outlet TT-HR1012 (ABC-052 TICHR1012) ay energy balance na, gaya ng TT-MS1022: LP bypass steam (PCV-HR1010 Cv law) sa hot reheat enthalpy, hinaluan ng spray ng TCV-CD1115 (vendor Cv), sa valve body outlet pressure (IF97). Check laban sa PCV-HR1010 sheet COND 1: 187 C (naka-print 187.0). Walang daloy = lumalamig ang tubo sa room gaya ng HP bypass. Dati: generic line na may range-rule gain.

**Natuklasan:** sa 30 loop ng listahan, ang tunay na nasa generic na linya sa 150 MW ay FA1043A ~ D, PICSB1052 at TICHR1012 lang. Physics na ang PICFG108 (ID fan curve), TICMS1022 (energy balance), LICCD1104 / LICCD1110A / FICCD1120 (AN_CYC, valve sheets); ang iba ay hawak ng unit model.

**Sinubok**
- Headless 150 MW start, 5 plant min: walang talon (PICSB1052 0.05, TICMS1022 372.13 C, TICHR1012 136.0 C dahan-dahang lumalamig); Pd 142.89 ~ 142.90.
- Energy balance ng LP bypass laban sa vendor sheet COND 1: 186.9 C vs 187.0 C.
- no-fit, no-snapshot, one-path, u-const: PASS.

**Hindi sinubok dito:** ang pagbukas ng LP bypass sa Cold start (Checks lanes ang susubok).

**Natitira:** FA1043A ~ D burner air dampers: E2-0-142 ay butterfly valve lang, walang flow curve (NOT IN DOCS).
