# Phase 14 Part 2: DITL-03H MFT link, MFT causes, extraction, turbine trips (2026-12-11)

## MFT: RH outlet H.H. at cyclone outlet H.H. (DITL-03H) naikabit (2026-12-11)

- Bug: ang LOCAL analog rows ng DITL-03H (rows 10/11 TT-HR1002-1/-2, 13~16 TT-FG1095/1096-A/B, 17 ZT-MS1020, 23 ZT-HR1010) ay walang value source; default lang ng row (277.5 C, 267.5 C, 15 %, 7.5 %). Kaya hindi kailanman kumikilos ang REHEATER OUTLET HEADER TEMP. H.H. (> 568 C) at CYCLONE OUTLET GAS TEMP. H.H. (NO REHEATER STEAM) (> 535 C).
- Ayos: `src/world/field/ditl.js` 5b (an: 1 rows): TT-HR1002 = ABC-019 AI0867/AI0899 (STN102); TT-FG1095/1096 = U.gCy (gas sa labas ng cyclone A/B); ZT-MS1020 = U.hpbO; ZT-HR1010 = U.vp.lpb.
- 150 MW: RH 537.9 C, cyclone 902 C, bypass 0 %; walang MFT (tumatakbo ang turbine). Bagong standing alarm ayon sa drawing: CYCLONE OUTLET GAS TEMP. > 535 C (CRT).
- Test: `tests/scenarios/phase14-mft-causes.cjs rh-hh` PASS (580 C = MFT sa 1 s, first out tama). MFT causes 14/18.

## Extraction pressures (2026-12-11)

- Part 1 run (settle 60 min, window 30 min), `tools/accept/results/part1-2026-12-11-extraction.md`: Px6/Px5/DA/Px3/Px2/Px1 laban sa HB cases 1/4/7. 45 MW max +2.3 %, 90 MW +1.0 %, 150 MW +0.6 %: lahat sa ±3 %. Part 2 Extraction row = TAMA. Kabuuan 34 pasado / 23 natitira.

## MFT causes 17 / 18 (2026-12-11)

- Dagdag sa `tests/scenarios/phase14-mft-causes.cjs`: furnace temp inadequate for coal (ABC-027 AI0832 ~ 0866 hawak sa 650 C: MFT sa 47.5 s, first out "FURNACE TEMP. INADQUATE FOR COAL FIRING", baybay ng drawing), emergency trip P.B. (OPC) (DITL-03F rows 25 / 26 N.C. bukas: 1 s), all FAB stopped (FAB A field trip + FAB B trip contact: DITL-03B 60 SEC. ON DELAY, MFT sa ~62 s). Bawat case may sariling hintay (wait) ayon sa timer ng drawing.
- Cold stage 2 (`tests/scenarios/phase12-cold/2-coal-vacuum-bypass.cjs` mula cold-coal-permit-40ksc) sa bagong kabit ng DITL-03H: tapos (AT 123), walang MFT.
- Natitira: cyclone outlet H.H. (no RH steam): nakakabit, hindi pa nasubok.

## Turbine trips 20 / 23 (2026-12-11)

- Dagdag sa `tests/scenarios/phase14-ibd-trips.cjs`: HP inlet / exhaust DP (TA-21, PT-CR1006 ABC-019 AI0529 hawak sa 5 kg/cm2: trip sa 1.5 s), HP exhaust pressure very high (TA-22, 46 kg/cm2 g > 44.9: 1.5 s), TCS major trouble at turbine shutdown command (TA-9 input 20 / 18 hawak sa AN.turbine('fault'): 1 s). Lahat tama ang first out.
- Hindi pa: thrust bearing front / rear (walang model ng rotor position), back-up overspeed (sa overspeed test mode lang, tinatanggihan sa 150 MW na sarado ang 52G).

## Fans sa fan curve (2026-12-11)

- Bagong `tools/accept/fans.cjs` (browser, mula sa saves sa 45 / 90 / 150 MW, 2 min run): PAF / SAF sa ilalim ng full-open curve ng Cheng Chen (anFdCrv sa node vm), current sa ilalim ng rated ng TECO motor; IDF coupling speed sa 350 ~ 1,145 rpm; FA blower sa loob ng chart at current sa pagitan ng L.L. 24.6 at FLA 49.4 A. 24 / 24 PASS (`tools/accept/results/fans-2026-12-11.md`).
- ESP: iisang DCS I/O point (PT-FG1134, STN101 AI0163). Part 2 Fans row = TAMA; Kabuuan 35 pasado / 22 natitira.
