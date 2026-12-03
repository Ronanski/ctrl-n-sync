# Phase 12: Cold path, HP heaters, RH temperature, 150 → 90 → 45 MW (YUI, 2026-12-03)

Scope: test and operator guide only. No logic, tag, alarm or model change.

## Root causes (physics, no tuning)

1. **Extra coal at 150 MW (100 T/H vs FHI design 89):** the feedwater heaters were never put in service on the Cold path.
   Feedwater reached the economizer at 53 °C (deaerator 51 °C) instead of ~245 °C, so the furnace had to supply the missing sensible heat.
   With the heaters in (LICHD11011 ~ 11062 A, extraction MOV DITL-98 → 94 OPEN P.B., one every 5 min at 45 MW), 150 MW = coal 88 T/H, O2 3.1 %, deaerator 157 °C, HPH outlet 245 °C.
2. **Load stopped at ~144 MW:** RH temperature control was left MANUAL. HICHR1002A.MAN forces TICHR1002A MAN, and the closed RH spray SOV (DITL-35, I.088F → M.0170 / M.0173) forces TICHR1002 MAN.
   RHT stayed ~500 °C, and the TCS load limit (LLM, fd > 1.02) held the turbine. After HICHR1002A A, TICHR1002A A 538, DITL-35 OPEN P.B. (row 0) and TICHR1002 A 541: RHT 541 °C, 150 MW.
3. **Heaters cut in at 150 MW instead of at 45 MW:** the 120 °C feedwater step took the drum to L.L. So the heaters go in at 45 MW (OPERATOR_GUIDE 4.8).

## Below 220 T/H (OPERATOR_GUIDE 7.2, PR-OPE-5003)

BU-CMD (ABC-001C M.2013) puts HIC-BM and EIC-TM in MANUAL and takes the CCS out. If the operator does nothing, coal is frozen, MW stays at ~71, and MSP fell from 122 to 76 in 30 min.
Operator steps (stage 6):

- Hold MSP with HIC-BM M (P+D, at most 1 %/min).
- Lower the TCS target 1.5 MW/min, only while MSP ≥ 121 and not falling.

## Result (`tests/scenarios/phase12-cold/6-heaters-and-load-down.cjs`)

- From the stage 5 save with heaters (144 MW, RH MAN):
  - RH A → 150 MW held: coal 88.0 ~ 88.2, O2 3.0 ~ 3.1, MSP 123.0, RHT 540 ~ 541.
  - ULD 90 → 90 MW held 30 min: coal 54, O2 6.7, MSP 122.9.
- Resume from the 90 MW save (`d45`): 45 MW held 30 min, no trip, drum max 54 mm. **PASS.**
- MSP swung 115 ~ 130 at 45 MW under hand control (BU-CMD), with no trip. The 1-element feedwater change (OPERATOR_GUIDE 7.3) was not needed, because the drum held ±60 mm.

Saves (project files `phase12/`):

- `cold-144mw-heaters-rh-man-2026-12-03.json`
- `cold-150mw-heaters-rh-2026-12-03.json`
- `cold-90mw-heaters-2026-12-03.json`

## Not tested

- Full stage 5 rerun with the new RH step (`rhAuto`). It was tested on its own from the 144 MW save, and inside stage 6.
- The 150 → 90 → 45 MW run was in two parts. The first part was stopped by the 30 min cloud background limit during the 45 MW leg, so the 45 MW leg was resumed from the 90 MW save.
- The oil burners (~0.85 T/H) are still in service at 150 MW. Not handled here.
