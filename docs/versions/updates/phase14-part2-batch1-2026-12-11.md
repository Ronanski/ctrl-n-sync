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

