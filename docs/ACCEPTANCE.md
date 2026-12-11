# ACCEPTANCE — Finish Line ng LMYP OTS

Inaprubahan ng user: **GO LIST, 2026-11-24 06:06 PHT** (GO FINISH LINE 2026-11-24 00:37 PHT). Ito ang IISANG depinisyon ng "tapos". Ang wala rito ay hindi hinahabol; ang user lang ang nagdadagdag o nagbabawas ng item. Page na inaprubahan: https://claude.ai/artifact/WpPERCH8eojG4XHgjeeSCb (v3). Gawa ng AUDIT FIX : LISA; design values mula kay LEADER : JENNIE (design table, study file 15).
## Batas

1. Tapos ang app kapag pasado ang lahat ng item ng Part 1, 2 at 3.
2. Bawat target ay galing sa design document (HB = Hitachi heat balance PPE-14-0725 R1; FHI = CFB boiler manual P2S7 curves at Tab 3; L20 = Howden APH OMM; L21 = TCV-FW1150 valve sheet; vendor data, I/O list, P&ID, logic). Walang curve = kuwenta ng physics, nakasulat sa tabi ng value ("kinuwenta"). Ang snapshot at trend ng planta ay pang-check lang.
3. Iisang model para sa lahat ng load; walang constant na para lang sa isang load; walang patch.
4. Bawat merge na nagbabago ng estado ng isang item ay nag-a-update ng seksyon "Bilang" dito at ng tracker.
5. Logic ang masusunod sa setpoint, limit at FX (ABC sheets, parameter workbook); design (FHI / HB) ang masusunod sa physics. Kapag logic input ang dahilan ng agwat sa FHI, ang target ay kinukuwenta sa design physics gamit ang logic input, at nakasulat ang sheet at ang FHI value (user 2026-11-24 ~15:14 PHT, "Ok").

6. **DCS ang masusunod kapag hindi tugma sa FHI design (user 2026-12-05 7:12 PM PHT: "Sundin nio DCS. kung hnd tugma FHI DESIGN, DCS pa rin ... tuned na yan in actual by vendors, lalo n ung linear").** Ang hangin ng furnace ay ang hangin ng DCS: ABC-002 SI0021 = high select ng S1-LN5 (boiler master) at S1-LN22, floor 446 T/H, O2 trim LN15 0.8 ~ 1.0. Ang FHI Fig 8 (furnace gas out), Fig 10 (SH spray), Fig 13 (coal) at L20 (APH gas in) ay naka-print sa hangin ng FHI Fig 12. Kaya sa apat na row na ito, ang minutong lampas sa tolerance ay binibilang na "within (DCS air)" kapag (a) sinusunod ng fans ang DCS demand (Total air row, 3 %) at (b) ang direksyon ng agwat ay galing sa agwat ng hangin (first law / J&L). Hindi binago ang tolerance; nakalimbag ang agwat. Agwat at reference: `docs/versions/updates/phase12-aoi-dcs-air-governs.md`.
7. **Walang limit na walang source sa malfunction test (user 2026-12-06 10:44 PM PHT "Oo").** Ang 10 MW (barado ang chute ng coal feeder, `cf.jamA ~ C`) at 100 mm (tube leak, `tl.ww / tl.eco`) na isinulat ng team sa `tests/scenarios/phase12-faults.cjs` ay walang design source, kaya inalis. Ang pasado / bagsak ngayon ay galing sa balance: chute: ang coal na nasusunog = 2/3 ng coal na nababasa ng FIC-CM ±1 % (ang feed rate ay belt load x speed, Yamato P4 / P8, kaya binibilang pa ang coal na hindi umaabot sa furnace), walang MFT, turbine nasa load; leak: FW - steam ≥ kalahati ng tagas at sa dulo FW - tagas ≥ steam - 2 % (drum mass balance, three element ABC-010). Ang MW (151 -> 137 sa 5 min, patungo ~113: 2 feeder sa limit = 66.6 / 88.8 T/H) at ang level (economizer -228 mm, bumabalik) ay ipinapakita, hindi hinuhusgahan.
8. **Ang bed temperature band ay FHI P2S4 p2-4-8 (normal 850 ~ 900 °C) (user 2026-12-07 6:46 PM PHT "Ok ok sige approved").** Ang 850 ~ 870 na isinulat na "SU:10198" noong 2026-11-23 (359a45e) ay walang dokumento sa repo o sa project files, kaya hindi ito pass / fail (rule 2). Hihingin kay YUA ang basa ng SU:10198 kapag naka-connect na ang PC; kapag design doc ito, ibabalik. Ang 45 MW (kinuwentang 720 ~ 770) ay hindi binago.
9. **Main steam pressure sa 150 MW: HB (126 ata sa MSV) + ang line drop mula sa pipe drawing (user 2026-12-07 8:13 PM PHT "Kung ano ang makatotohanan").** Hindi puwedeng pareho ang FHI Fig 11 (129 kg/cm²g sa SH outlet) at HB: 129 + 1.03 - 126 = 4.0 kg/cm² na drop ang kailangan, pero ang line drop mula sa line list at BOM (unit.js AN_MSLN, K1AU3-L1-0-011, K1AU3-P3-1-001) ay 1.74 sa 474 T/H, at upper bound pa ito. Ang makatotohanan: ang SV na hawak ng PIC-COBM (126.58) = HB + ang drop na iyon, kaya iyon ang target ng SH outlet sa 150 MW; ang FHI Fig 11 ay nakatala lang sa tabi. Hindi binago ang tolerance; ang 45 / 90 MW ay FHI pa rin (pasado).

## Bilang (2026-12-07 10:30 AM PHT, Part 1 mula sa sweep at sukat sa main; bagong paraan, RULES.md 3.12)

- Part 1 (process): 24 na item. **16 pasado, 8 bukas (2026-12-07: sweep 22/22 + Part 1 sa main; bed temp sa 45 MW, mga kinuwentang target sa 45 MW, 8 oras na steady).** Ang hangin, O2, SH spray, furnace gas out at APH gas in ay hinuhusgahan sa hangin ng DCS (rule 6), gaya ng sweep.
- Part 2 (kumpleto): 32 na item (21 + 11 ANS-3.5, idinagdag ng user 2026-11-25 8:43 PM). Pasado (TAMA): 13 (ABC at DITL sheets; Bilis 135 ~ 144 FPS, sukat ni Rosé; Gamit ng instructor, Phase 13 2026-11-27; 10 item ng Phase 12 2026-12-07: turbine trip, MFT, BFWP trip, fan trips, load rejection, runback, malfunctions, steady, real time, repeatability). Natitira: 19. May usad: HMI (452 faceplates sumasagot sa totoong click, kulang pa ang approval mo bawat page); sea water (SWP trip naayos at may test, 102 tag walang kabit pa).
- Part 3 (live run): 1 item. Natitira: 1 (ang user ang nagpapasya kung kailan).
- **Kabuuan: 29 pasado, 28 natitira.**

## Part 1 · Process bawat load

Steady na takbo, 30 min na walang ginagalaw, naka-AUTO ang lahat ng loop. 45 / 90 / 150 MW = HB cases 7 / 4 / 1 (32.7 / 59.6 / 100 %).

| Sukat | 45 MW | 90 MW | 150 MW | Tolerance | Design source | Estado |
|---|---|---|---|---|---|---|
| **Steam at tubig** | | | | | | |
| Main steam flow, T/H | 149.95 | 273.36 | 458.33 | ±3 % | HB PPE-14-0725 cases 7 / 4 / 1 (32.7 / 59.6 / 100 %) | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 150.7 / 272.7 / 459.6) |
| Main steam sa turbine: pressure ata · temperature °C | 98.9 · 505 (sliding) | 126.0 · 538 | 126 · 538 | ±1.5 · ±5 | HB PPE-14-0725 | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 99.4 · 502 / 127.0 · 541 / 126.0 · 540) |
| SH outlet pressure, kg/cm²g | 100.0 | 126.5 | 126.58 (HB + line drop; FHI Fig 11 129) | ±1.5 | FHI Fig 11 (SH outlet pressure vs load), Tab 3; 150 MW: HB 126 ata sa MSV + line drop 1.6 (rule 9) | pasado (rule 9; Part 1 2026-12-07: 98.6 / 126.6 / 126.6) |
| SH outlet temperature, °C | 507 | 541 | 541 | ±5 °C | FHI Fig 6; 45 MW: Fig 2 cold start table (9.2 h point) | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 502.7 / 541.2 / 541.0) |
| Cold reheat: flow T/H · ata · °C | 145.0 · 12.79 · 328.8 | 265.4 · 23.48 · 358.1 | 446.1 · 38.64 · 370.2 | ±3 % · ±1 · ±5 | HB PPE-14-0725 | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main) |
| Hot reheat: flow T/H · ata · °C | 134.8 · 11.51 · 505 | 243.1 · 21.13 · 538 | 400.9 · 34.77 · 538 | ±3 % · ±1 · ±5 | HB PPE-14-0725 | BUKAS: flow at ata pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main); °C sa turbine (binabasa na ng tool, 2026-12-11) 90 / 150 MW pasado (533.5 / 538.4); 45 MW 492.3 vs HB 505: ang DCS SV ng RH outlet sa 45 MW ay 488 (ABC-020 S2-LN6), kaya sinusunod ng planta ang logic (rule 5) |
| RH outlet temperature, °C | 488 (logic) | 541 | 541 | ±5 °C | FHI Fig 6, Tab 3 (RH in 370 °C / 36.6, out 541 °C / 35.1); 45 MW: logic SV ABC-020 S2-LN6 (MW vs RH outlet) = 488 sa 45 MW (FHI Fig 2 table 507) | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 490.8 / 536.2 / 538.4) |
| Economizer outlet water, °C | — kinuwenta (susunod) | — kinuwenta (susunod) | 303 | ±3 °C | FHI Tab 3 (245.4 pasok, 303 labas); part load: kukuwentahin mula sa HB feedwater at sa duty ng economizer | BUKAS: 150 MW 300.8 pasado; 45 / 90 MW wala pang kinuwentang target |
| Final feedwater: °C · T/H | 188.6 · 150.3 | 218.0 · 273.7 | 245.4 · 458.7 | ±3 °C · ±3 % | HB PPE-14-0725, FHI Tab 3 | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main) |
| SH spray, T/H | 0 | 0 | 12.4 (2.70 %) | ±3 T/H | FHI Fig 10 (60 ~ 100 % lang; 0 sa 60 %) | pasado (DCS air, rule 6; sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 0 / 1.4 / 15.9) |
| RH spray, T/H | 0 | 0 | 0 | ≈ 0 | kinuwenta: HB HRH = CRH bawas ang No.6 HP heater extraction, eksakto, kaya walang spray sa design; RHT hawak ng bias dampers (ABC-019); TCV-FW1150 trim lang, max 21 T/H (L21) | pasado (Part 1 2026-12-07: 0 / 0 / 0) |
| Generator output, MW | 45 | 90 | 150 | ±1 MW | HB PPE-14-0725 | pasado (Part 1 2026-12-07: 45.0 / 89.5 / 151.0) |
| Turbine heat rate, kcal/kWh | 2331 (36.88 %) | 2079 (41.35 %) | 1989 (43.23 %) | ±1 % | HB PPE-14-0725 | pasado (sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main, steady equivalent: 2322 / 2084 / 1979) |
| **Gas, bed at hangin** | | | | | | |
| Bed temperature, °C | 745 ±25 (kinuwenta, logic air) | 850 ~ 900 | 850 ~ 900 | sa band | FHI P2S4 p2-4-8 normal 850 ~ 900 (rule 8; ang "SU:10198" 850 ~ 870 ay walang dokumento), hanggang 950 sa mahabang takbo, lampas 900 tawag sa FHI (P2S4 p2-4-8); 45 MW kinuwenta: energy balance ng bed sa logic air 446 T/H (team-files/plant-study/16-part-load-bed-2026-11-24.md, D14), sa FHI air 365 nasa band | BUKAS: 90 / 150 MW pasado (889.0 / 882.7, Part 1 2026-12-07); 45 MW 776.8 vs kinuwentang 720 ~ 770 |
| Furnace flue gas outlet temperature, °C | 610 | 755 | 840 | ±15 °C | FHI Fig 8: ang y axis ay "FURNACE FLUE GAS OUTLET TEMPERATURE" (YUA read, aoi-cfb-heat-transfer-2026-11-28.md seksyon 2), kaya U.tgF ang binabasa, hindi ang average ng taas (user 2026-11-29 1:01 AM PHT; dati "average, hindi exit"); 45 MW: Fig 2 table | pasado (DCS air, rule 6; sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 591.5 / 763.5 / 858.7) |
| Bed inventory (furnace DP), mmH2O | 1380 (low 1150) | 1380 (low 1150) | 1630 (low 1450) | low ~ 2100, basa ±20 | FHI Fig 9: 1380 sa 40 ~ 60 %, 1440 sa 70, 1550 sa 85, 1630 sa 100; high limit 2100 | pasado (band low ~ 2100; sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 1867 / 1859 / 1847) |
| Economizer outlet gas = air heater gas in, °C | 265 | 285 | 322 | ±10 °C | L20 Howden APH duties 322 / 285 / 272 sa 100 / 60 / 40 %; 45 MW kinuwenta: L20 line pinahaba | pasado (DCS air, rule 6; sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 278 / 296 / 323) |
| Air heater gas out, °C | — | — | 135 (128.4 corrected) | ±10 °C | FHI Tab 3, L20 | BUKAS: 150 MW 126.0 pasado; 45 / 90 MW walang target |
| Coal flow, T/H | 32.3 | 56.0 | 89.5 | ±3 % | FHI Fig 13; 45 MW kinuwenta: slope ng Fig 13 pinahaba | BUKAS: 90 / 150 MW pasado (sweep); 45 MW 31.3 vs 32.3 (kinuwenta, Fig 13 pinahaba) = 3.1 % |
| Limestone flow, T/H | 4.3 | 4.9 (logic cap) | 4.9 (logic cap) | ±10 % | FHI Fig 13 (7.1 / 12.0); 90 / 150 MW: logic cap AICFG10571 MH 35 % × 14 T/H = 4.9 (ABC-005, DITL-LS240); 45 MW kinuwenta: pareho ang Ca/S, SO2 control pa ang susukatin | BUKAS: 90 / 150 MW 4.9 pasado; 45 MW 3.46 vs 4.3 (kinuwenta) |
| Total air · PA · SA, T/H | 446 (logic) · 245 · 96 | 371 · 236 · 111 | 596 · 354 · 218 | ±3 % | FHI Fig 12; 45 MW total air: logic minimum ABC-002 S1-LN5 floor 446 T/H (FHI Fig 12 365); PA / SA kinuwenta: hawak sa 40 % value (PA 245 = minimum fluidization) | pasado (DCS demand, rule 6; sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 446 · 285 · 137 / 487 · 330 · 133 / 618 · 382 · 212) |
| O2, % | 12.7 (kinuwenta, logic air) | 3.6 | 3.6 | ±0.5 | FHI Fig 7; 45 MW kinuwenta: stoichiometric 5.43 kg air / kg coal (Tab 2) sa hangin ng 40 %; parehong paraan sa 40 % = 9.0 laban sa Fig 7 8.8; 45 MW sa logic air 446: coal 32.3 × 5.43 = 175.4 T/H stoich, EA 2.543, O2 ≈ 20.95 × 1.543 / 2.543 = 12.7 (sa FHI air 365: 10.9) | pasado (DCS O2 demand, rule 6; sweep 2026-12-06 22/22 + Part 1 2026-12-07 sa main: 12.2 / 6.8 / 3.0) |
| Boiler efficiency (LHV), % | 88.5 | 91 | 90.9 | ±1 | FHI Tab 3 sa 150 MW; 45 / 90 MW kinuwenta: parehong losses, iba ang excess air at exit gas | BUKAS: 90 / 150 MW pasado (91.6 / 90.1); 45 MW 91.2 hilaw, 89.2 kapag binawas ang init na inilalabas ng refractory (2.98 MW), hindi pa ito ang basa ng tool |
| **Steady (lahat ng load)** | | | | | | |
| Galaw sa 8 oras na walang ginagalaw | MW ±2 · MSP ±2 · drum level ±60 mm · MST ±6 °C · bed sa 850 ~ 900 °C | | | sa loob ng band | ISA-77.20; bands ng behaviour gate; bed FHI P2S4 (rule 8) | BUKAS: 6 oras sa 150 MW pasado (2026-12-07, tools/accept/steady-150.cjs: MW 0.00, MSP 0.02, drum 3.2 mm, MST 0.08 °C, bed 881.4 ~ 882.8, walang MFT); ang huling 2 oras ay hindi natapos (2 oras lang ang isang cloud run) |

Cold start-up (FHI Fig 1, 2): pagtaas ≤ 110 °C/h (pababa 83 °C/h); turbine roll ~6.0 h, sync ~7.0 h, full load ~12.5 h mula light-off. Cold shutdown: Fig 5. Turbine roll, soak at sync: TCE / TCA ATS criteria (heat soak Fig 1 / 2, hold timer Fig 3). Warm (8 ~ 56 h) at Hot (< 8 h): FHI Fig 3 / 4 (furnace 360 / 700 °C, SH 40 / 100 kg/cm² sa restart).

## Part 2 · Kumpleto ang planta

TAMA = nasa app at may patunay; MAY = nasa app, hindi pa nasusuri ang galaw; KULANG = wala pa.

| Grupo | Source | Estado (2026-11-24) | Pasado kapag |
|---|---|---|---|
| **Boiler** | | | |
| Furnace, bed, cyclone, backpass, sootblowers | P&ID K1AU3-A1-0-001, FHI P2 ~ P5, DITL-80x | KULANG (Part 2 check 11-24: bed heat-up 747 °C/h vs 110; 80 tag walang kabit) | Part 1 pasado at bawat page tugma sa P&ID |
| Drum, SH, RH, sprays, drains, vents | P&ID, FHI P4, ABC-010 ~ 013 | KULANG (MST tumataas pagka-trip; 12 tag walang kabit) | Part 1 pasado; bawat valve gumagalaw ayon sa logic |
| Coal, limestone, sand, bottom ash, fly ash | P&ID, PLC logic zips, DITL | KULANG (ash cooler outlet; 49 tag walang kabit) | Bawat feeder, cooler, conveyor sumusunod sa PLC / DITL sheet |
| Fans, air, flue gas, air heater, ESP | Fan curves (Cheng Chen), FHI P5 | KULANG (ESP walang signal; fan motor temp) | Fan flow at current sa fan curve; ESP sa I/O list |
| Diesel oil, burners, purge, MFT | M&S BMS 1612 13-4-105, DITL-02 / 03 / 07 | KULANG (58 burner / purge signal walang kabit) | Bawat MFT input ng DITL-03A nagti-trip; purge 300 s |
| **Tubig at steam cycle** | | | |
| Feedwater, BFWPs, HP heaters | P&ID, heat balance, pump data | KULANG (HP heater No.2 drain; 42 tag) | Part 1 FW temperature; pump curve |
| Condensate, LP heaters, deaerator, hotwell | P&ID, K2MC3A-100, heat balance | KULANG (J6 hotwell; CEP auto; 23 tag) | Level stable sa load change |
| Extraction, aux steam, gland, vacuum | Heat balance, P&ID | KULANG (extraction ±3 % hindi pa sukat) | Extraction pressures sa heat balance ±3 % |
| Sea water, make-up, closed cooling, air compressors, sampling | P&ID, vendor data | KULANG (lahat ng SWP patay sa 150 MW: walang turbine trip; 102 tag) | Bawat pump at valve sa page, may value |
| **Turbine at generator (TCS)** | | | |
| TCS logic: speed, load, ATS, thermal stress | TCE / TCA sheets (499) | KULANG tumatakbo pa ang tcs.js, hindi ang sheets (Audit 3 #4) | Ang TCE / TCA sheets mismo ang tumatakbong logic |
| Turbine trips | IBD trip sheets | KULANG (low vacuum trip hindi kumilos; 19 tag) | Bawat trip ng IBD nagti-trip sa tamang kondisyon |
| Turbine oil, generator, excitation, electrical | MHPS / Hitachi manuals, GAE-2013-0136, UNITROL 6080, ETAP | KULANG (AVR gains walang source; 29 tag) | Sync at load sa data sheet; NO-SOURCE = 0 |
| **Control system** | | | |
| Control loops (PID / MAN / SUMA) | Parameter list, 65 na loop | KULANG (MAN station hold ramp; MOV travel) | Bawat loop: A / M / R, SV, MV, tracking at force manual ayon sa ABC sheet |
| ABC at DITL sheets | 54 ABC, 134 DITL na drawing | TAMA live, 1:1 sa PDF | Walang sheet na hindi tumatakbo |
| I/O tags na nakakabit | DCS I/O list 2,702 tag | KULANG hanggang 476 walang kabit (bilang 11-24, kumpirmahin sa takbo) | 0 tag na walang kabit (sheet, model o page) |
| Equipment | Equipment list K1AU3-L1-0-002 R0, 349 na PASOK (SCOPE seksyon 4) | KULANG nasuri ang listahan; hindi pa nabibilang ang simbolo sa app (Phase 9) | Lahat ng 349 na PASOK nasa app |
| Alarms at priority | Alarm list 20160912, 717 | KULANG 116 tag wala pa; 0 nakatayong alarm sa 150 MW | Lahat ng 717 nasa app, may priority; 0 nakatayong alarm sa steady 150 MW |
| Values na walang design source | docs/audit/no-source-list.md, snapshot-values-list.md | KULANG 217 NO-SOURCE, 24 mula sa snapshot | 0 at 0 |
| **Operator** | | | |
| HMI pages at faceplates | 22 plant pages + turbine / generator | MAY: 452 faceplates sumasagot sa totoong click (Rosé); kulang ang approval mo bawat page | Bawat page aprubado mo; bawat item sumasagot sa click |
| Starting points | Cold, Warm, Hot, 150 MW (Q3) | MAY apat na simula sa start screen at sa Plant menu (Warm / Hot = save point ng trip sa 150 MW, nasubok na naglo-load sa instructor gate); hindi pa sinusukat ang HP metal laban sa ATS band | Apat na simula sa start screen, gawa ng physics |
| Bilis | Q6: 60 FPS pataas | TAMA 135 ~ 144 FPS (Rosé, 2026-11-24) | ≥ 60 FPS sa PC at tablet sa bawat page |
| **Galaw sa trip at sira (ANSI/ANS-3.5; idinagdag ng user "IDAGDAG" 2026-11-25 8:43 PM PHT)** | | | |
| Turbine trip sa 150 MW | IBD trip sheets, DITL turbine trip / MFT interlock, ABC-001C (M.2013 BU-CMD), FHI P2 Sect 8 | TAMA (Phase 12, 2026-12-07): `phase12-trips.cjs tt` sa Checks + 5 min plant (record) | Bawat awtomatikong aksyon na nasa logic ay nangyayari sa tamang ayos (HP / LP bypass, Boiler Master MANUAL sa M.2013, runback); walang aksyon na wala sa logic; tama ang direksyon ng physics (drum pressure, level, main steam temperature); walang MFT na hindi hinihingi ng logic |
| MFT sa 150 MW | DITL-03A / 07 (MFT), M&S BMS 1612 13-4-105 | TAMA (Phase 12, 2026-12-07): `phase12-trips.cjs mft` sa Checks + 5 min plant (record) | Bawat MFT output ng DITL-03A kumilos (feeders, burners, fans ayon sa logic); turbine trip ayon sa logic; purge 300 s bago muling light-off |
| Isang BFWP trip sa 150 MW | DITL ng BFWP, ABC-010 drum level, pump data | TAMA (Phase 12, 2026-12-07): `phase12-trips.cjs bfp` + malfunction `mt.bfwpa`: B standby start, walang MFT | Standby pump at runback ayon sa logic; drum level hindi umaabot sa trip limit maliban kung ang physics ang nagdadala; walang aksyon na wala sa logic |
| Fan trip (ID, SA, PA) sa 150 MW | DITL ng fans, fan curves (Cheng Chen), FHI P5 | TAMA (Phase 12, 2026-12-07): `phase12-trips.cjs idf / paf / saf` sa Checks: MFT, iisang first out, furnace pressure tama ang direksyon | Ang pares na fan at ang runback / MFT ayon sa logic; furnace pressure at air flow tama ang direksyon at nasa fan curve |
| Load rejection (generator breaker bukas) | IBD trip sheets, TCE / TCA speed control, GCB 52G1 DITL | TAMA (Phase 12, 2026-12-07): `phase12-trips.cjs gen`: turbine hindi trip, house load 5 min, walang MFT | Pinakamataas na speed ay mas mababa sa overspeed trip ng TCS (o trip kung ang logic ang nagsasabi); bypass at boiler ayon sa logic |
| Runback | ABC CCS / boiler master sheets, DITL runback | TAMA (Phase 12, 2026-12-07): ang tanging runback na nakadrawing ay ang governor runback ng TCS (TCE182 / 196, 60 s, IP 4.2 %), sinusuri sa `gen`; ang DCS RUNBACK COMMAND (TCE195) ay '-' sa drawing, walang boiler runback sa DITL / ABC | Bawat runback na nasa logic: tamang target load at rate; walang trip na hindi hinihingi ng logic |
| Malfunctions (sira na ipinapasok ng instructor) | `src/analog/engine/faults.js`, P&ID equipment | TAMA (Phase 12, 2026-12-07): `phase12-faults.cjs` 278 / 278 (35 process, 243 field contact), bawat isa may nakasulat na tugon; rule 7 | Bawat malfunction sa listahan (sirang transmitter, stuck valve, pump trip, tube leak) ay may nakasulat na inaasahang tugon mula sa logic at physics, at iyon ang nangyayari |
| Steady 60 min sa 150 MW | ANSI/ANS-3.5 steady-state stability (kopya ng standard wala pa sa repo) | TAMA (Phase 12, 2026-12-07): pinakamalaki 0.25 % (record) | Sa 60 min na walang pindot, ang bawat item ng Part 1 ay hindi gumagalaw nang higit sa ±2 % ng simula |
| Real time | ANSI/ANS-3.5 real time; `src/analog/engine/sched.js` (AN_STEP_MAX 1 s) | TAMA (Phase 12, 2026-12-07): browser x1 60 min = 1.0000, bawat minuto ≤ 0.16 % (`phase12-realtime.cjs`); tablet: sa live run (Part 3) | 60 min sa x1 sa PC at sa tablet: plant time = orasan ±1 %, walang hakbang na nalaktawan |
| Repeatability (parehong takbo, parehong resulta) | ANSI/ANS-3.5; `tests/gate/behaviour.cjs` (fixed 0.5 s, 2 takbo) | TAMA (Phase 12, 2026-12-07): 7 trip scenario 2 takbo = parehong log (record) | Bawat test sa grupong ito: 2 takbo mula sa parehong save at parehong pindot = parehong numero |
| Gamit ng instructor | ANSI/ANS-3.5 instructor functions; Q1 Save / Load | TAMA (Phase 13, 2026-11-27): Plant menu at Run / Pause / Speed; bantay `tests/gate/instructor.cjs` sa bawat Checks (freeze, x0.5 / x5, backtrack bawat 2 plant min hanggang 1 oras, malfunction, field action ng drain valve, 52L1, Warm / Hot) at `tests/gate/behaviour.cjs` (SAVE / LOAD) | Nasa instructor menu at nasubok: freeze, save / load ng simula, backtrack, bilis (x1 / mabilis / mabagal), pasok ng malfunction, field action (local valve, breaker) |

## Part 3 · Huling patunay: isang live run

Sa tunay na app, totoong pindot na napapanood ng user, screenshot bago at pagkatapos ng bawat hakbang, hinuhusgahan ng physics at ng Part 1. Ang user ang nagsasabi kung kailan.

1. Cold start: utilities, fans, purge, light-off; heat-up ≤ 110 °C/h (FHI Fig 1).
2. Coal sa bed; pressure at temperature para sa roll.
3. Turbine roll, rub check, soak, 3600 rpm (ATS criteria).
4. Sync at initial load (FHI Fig 2: roll ~6.0 h, sync ~7.0 h).
5. Load up 45, 90, 150 MW; 30 min hold at basa ng Part 1 sa bawat isa.
6. Load down 150 hanggang 45 MW.

Pasado kapag: walang trip o MFT na hindi sinadya, bawat aksyon ay pindot sa HMI, pasado ang Part 1 sa bawat hold.
