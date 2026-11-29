# Phase 11 Rule 0: LP bypass outlet TT-HR1012 as an energy balance (2026-11-29)

**Binago**
- `src/analog/engine/unit.js`: ang LP bypass outlet TT-HR1012 (ABC-052 TICHR1012) ay energy balance na, gaya ng TT-MS1022: LP bypass steam (PCV-HR1010 Cv law) sa hot reheat enthalpy, hinaluan ng spray ng TCV-CD1115 (vendor Cv), sa valve body outlet pressure (IF97). Check laban sa PCV-HR1010 sheet COND 1: 187 C (naka-print 187.0). Walang daloy = lumalamig ang tubo sa room gaya ng HP bypass. Dati: generic line na may range-rule gain.

**Hindi isinama:** PICSB1052. Ang gain mula sa PCV-SB1053 sheet (0.254 kg/cm2 bawat %) ay tama lang kapag may blower na humihigop; kapag walang blower, sarado ang dulo ng header at ibang anyo ang presyon (umaabot sa P1, hawak ng controller). Bumagsak ang sootblower lane (header 12.35 < 12.9 sa 60 % na walang blower), kaya ibinalik ang dating linya; kailangan ng header na may sariling mass balance (sariling hakbang).

**Natuklasan:** sa 30 loop ng listahan, ang tunay na nasa generic na linya sa 150 MW ay FA1043A ~ D, PICSB1052 at TICHR1012 lang. Physics na ang PICFG108 (ID fan curve), TICMS1022 (energy balance), LICCD1104 / LICCD1110A / FICCD1120 (AN_CYC, valve sheets); ang iba ay hawak ng unit model.

**Sinubok**
- Headless 150 MW start, 5 plant min: walang talon (TICMS1022 372.13 C, TICHR1012 136.0 C dahan-dahang lumalamig); Pd 142.89 ~ 142.90.
- Energy balance ng LP bypass laban sa vendor sheet COND 1: 186.9 C vs 187.0 C.
- no-fit, no-snapshot, one-path, u-const: PASS.

**Hindi sinubok dito:** ang pagbukas ng LP bypass sa Cold start (Checks lanes ang susubok).

**Natitira:** FA1043A ~ D burner air dampers: E2-0-142 ay butterfly valve lang, walang flow curve (NOT IN DOCS).
