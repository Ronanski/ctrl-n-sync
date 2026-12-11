# Phase 14 prep: ACCEPTANCE Part 2 batch 1 (2026-12-11, YUI)

Ang Estado ng Part 2 ay galing pa sa 2026-11-24. Binasa ulit sa main gamit ang mga gate at isang bagong sukat; walang binagong "Pasado kapag" o tolerance.

| Row | Dati (11-24) | Ngayon (12-11) | Basehan |
|---|---|---|---|
| HMI pages at faceplates | MAY, kulang ang approval bawat page | TAMA: 33 / 33 aprubado ng user (11-27 "Approve lahat") | phase9-gate, PHASES row 9 |
| Starting points | MAY, HP metal hindi pa sinusukat | TAMA: 4 na simula; Cold / Warm / Hot umikot sa ATS hanggang 150 -> 90 -> 45 MW | instructor gate, Phase 12 PR 825 / 826 |
| I/O tags | KULANG 476 walang kabit | MAY: UNLINKED 0; 129 nasa drawing pero wala sa row, 15 walang source, 8 hindi tiyak ang station | trace 150 MW 2 min |
| Equipment | KULANG, hindi pa nabibilang | MAY: 341 / 349; 8 wala sa anumang flow diagram | phase9-gate |
| Alarms | KULANG 116 tag | MAY: 717 / 717 nakatala; 25 nakatayo sa 150 MW | phase10-gate, bagong `tools/accept/standing-150.cjs` |
| TCS logic | KULANG tcs.js pa | MAY: 419 / 419 sheet; ATS sequence nasa tcs.js pa | tce-complete |
| Control loops | KULANG | MAY: PID A / M 56 / 66, force manual 68 / 68 | pid-am, force-manual |
| Values na walang source | 217 / 24 | KULANG: 284 marka, snapshot lines 250 | grep, no-snapshot |

Bilang: Part 2 TAMA 13 -> 15; kabuuan 29 -> 31 pasado, 26 natitira.

Bago: `tools/accept/standing-150.cjs [MIN] [out.json]` = listahan ng alarm line na nakatayo sa steady 150 MW (AN.laneAlm), bawat 10 min.

Ang 25 nakatayong alarm, isa-isa: `tools/accept/results/standing-150-2026-12-11.md` (12 kagamitang patay sa 150 MW; 13 galing sa model, kasama ang nawalang continuous blowdown mula 2be63e6).

Part 1 tool: binabasa na rin ang extraction pressures (U.tbS.P: No.6, No.5, deaerator, No.3 / 2 / 1) para sa Part 2 row "Extraction"; hindi pa hinuhusgahan.

Turbine trips: bagong `tests/scenarios/phase14-ibd-trips.cjs`, bawat trip input ng IBD TA-9 na may value sa model, mula 150 MW, isang bagong planta bawat kaso: normal na gilid ng OFF 10 s = walang trip; lampas ON = trip at tamang first out. 13 kaso PASS (kasama ang 2 sa turbine-scenarios at MFT sa phase12-trips: 16 / 23). Ang ON / OFF ay binabasa mula sa CMP ng IBD sheet sa app.

Sea water / make-up / closed cooling / sampling: TAMA. Ang `tests/regress/hx_values.js` (Checks) ay walang NOVAL sa sea-water, makeup-cooling, sampling at compressed-air pages: bawat value box ay may value sa 150 MW. Part 2 TAMA 16; kabuuan 32 pasado, 25 natitira.


Feedwater, BFWPs, HP heaters: TAMA. Part 1 final feedwater pasado; `tests/regress/feedwater.js` 2026-12-11 ALL PASS (BFWP-A sa KSB curve, B auto start). Part 2 TAMA 17; kabuuan 33, natitira 24.


MFT: bagong `tests/scenarios/phase14-mft-causes.cjs` (drum H.H. / L.L., furnace pressure H.H. / L.L., instrument air L.L., total air < 25 % MCR, PA flow L.L.: bawat isa walang MFT sa normal 10 s, MFT at tamang iisang first out lampas sa set point ng switch). Kasama ang Phase 12: 13 / 18 na MFT cause.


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
