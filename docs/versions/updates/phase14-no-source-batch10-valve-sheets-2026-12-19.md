# Phase 14 NO-SOURCE batch 10: valve at MOV sheets mula sa PC (YUI 2026-12-19)

Binasa (read only) sa PC ng user: K1AU3-E2-0-122 RA Drawing of Motor Valve (Nihon Koso / Limitorque) at K1AU3-E2-0-123 R1 Drawing of
Control valve (Copes-Vulcan). Hindi kinopya sa repo ang mga PDF (pag-aari ng FHI); ang numero at pahina lang ang nakasulat sa code.

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| PCV-SB1053 sootblower PCV | walang pressure drop | max Cv 8.2 (CASCADE, 25 mm) | E2-0-123 item 9, PDF p47 |
| MV-SB1001 sootblower MOV | bukas = buong pressure | 2" globe bore 48 mm, lift 29 mm, Cv 42.0 (Crane K = 340 fT) | E2-0-122 drawing p15, PDF p24 |
| MV-AS1391 MS to aux steam | gate Cv 1500 | Cv 1338 (6" gate, bore 100 mm, Crane K = 8 fT) | E2-0-122 drawing p13, PDF p22 |
| MV-AV1391 vacuum breaker | 8 inch, CdA 0.0195 m2 | 2" globe, bore 44 mm, CdA 0.000598 m2 | E2-0-122 item 29 drawing p27, PDF p36 |
| MV-MS1392 warming bypass | 10 % ng daloy | 0.0286 % (1" globe bore 14 mm vs 18" gate bore 265 mm) | E2-0-122 drawing p1 / p2, PDF p10 / p11 |

Ang header ng sootblower: kapag mas malaki ang gusto ng mga blower kaysa sa kayang ipasa ng dalawang valve (series 1 / Cv^2) sa
S/H panel #1 pressure, bumababa ang header (source.js R.PICSB1052). Ang LCV-CD1104 note ng plant.js at 4 pang lumang tala ay
kasaysayan na (165 -> 156).

Nasubok: st150 headless (6 min), no-source PASS 156. Hindi nasubok: Cold start / shutdown (vacuum break mas mabagal na ngayon,
mga 30x, dahil 2" ang valve ayon sa sheet).

Tala sa vacuum breaker: 2" ang valve sa MOV list at sa Limitorque sheet (2B-800 globe, 10 s), pero sa isometric K1AU3-P3-1-101 R7
AV ISO (PDF p14) ang linya mula sa condenser (AV-1-031) ay 6" at ang valve ay nakasulat na "6 CONTROL VALVE, BY VENDOR" na walang
reducer. Ang vendor (2") ang sinunod dahil ito ang aktuwal na binili at may actuator sheet; nakasulat ang pagkakaiba sa code.

## Batch 11 (156 -> 153): TG engineering data (PC, read only)

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| RH blow-off silencer Z-1006 (MV-HR1391) | 200 T/H x bukas x reheat pressure / 150 MW reheat pressure | 200 T/H x bukas x absolute pressure / (44.5 + 1.033) | K1AU3-D1-0-046 R0 PDF p9 (200,000 kg/h, 550 C, 44.5 kg/cm2 G) |
| TCV-CD1124 aux steam spray | 1000 kg/h | 5,333 kg/h (4,436 x 2.2 / 1.83) | K1AU3-D1-0-043 R0 PDF p13 (max Cv 2.2) |

## Batch 12 (153 -> 152): air compressors (O&M L17-2 / L17-3, PC read only)

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| Surge floor ng compressor (blow-off) | 70 % ng capacity | PA 42.0 / 69.9 A x 671 / 600 kW = 0.672; IA 192.5 / 286 A x 190 / 176 kW = 0.727 | IHI panel parameter tables 10-44: TRE IXB-01424, T2A IXE-00037 ("BOV close interlock current") |

Nasubok: st150 headless 6 min: PA 8.2 kg/cm2, current 42.0 A (nasa blow-off floor, 1500 ng 5100 m3/h); IA 7.1 kg/cm2, 211.9 A.

## Batch 13 (152 -> 151): sea water booster pump

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| SWBP power sa mababang daloy | 40 % x 50.87 kW = 20.3 kW | 45 kW (P(kW) curve sa 0 m3/h; halos patag, mga 51.5 kW sa 1,330 m3/h) | K1AU3-D1-0-034 R0 p8 (PACO CL12151) |

Hindi nakita sa BFWP data (K1AU3-D1-0-031, 63 pahina) ang running temperature ng bearing / winding at ang hati ng cooling water: limit lang ang nasa vendor docs.

## Batch 14 (151, walang bawas sa bilang): bottom ash screw cooler metal

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| Bilis ng temperatura ng cooler habang may tubig | 120 s (hula) | 6220 kg x 0.487 kJ/kg K / (3 kg/s x 4.18) = 242 s | Raumaster drawing P1128517 parts list item 8 "Cooling screw" 6220 kg (buong cooler 6550 kg); cp Incropera Table A.1 AISI 1010 |

Walang tubig: 1800 s pa rin (NO-SOURCE: wala sa docs ang labas na film ng casing). Ang hati ng tubig shell / shaft: wala rin sa spec o drawing.

Hindi rin nakita (binasa): tunay na stroke time ng PCV-MS1020 / PCV-HR1010 (IOM 384 / 391 pahina, sheet limit "< 2 s / < 5 s" lang, walang test record); FA blower TECOFI valves (Kv, spring: generic na catalogue); dome valve stroke (L5-3: 5 s fault timer lang); XV-BH1060 inlet valve (wala sa Raumaster scope).

Nasubok: st150 headless 2 min: cooler na nakatigil na may tubig, inlet thermocouple 715 -> 447 C (dati 720 -> 676 sa 1800 s), Pms 126.6 steady.

Binasa rin, walang kapal ng tube (wall thickness, unit.js AN_TL.tw 6 mm NO-SOURCE): K1AU3-B-0-005 economizer arrangement (E-001 parts list: OD at material SA210 Gr.C lang, design pressure 157 kg/cm2) at K1AU3-B-0-002 panel erection (material list K1AU3B-902 = attachments lang, erector notes). Ang tube detail drawings (E-102 / E-122 / E-124, panel tube sheets) ay wala sa set na ito.

## Batch 15 (151 -> 150): TG lube oil cooler node

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| Init ng langis + plates sa loob ng cooler (Ch) | 730 kJ/K (3 mm gap, 0.6 mm plate: hula) | 637 kJ/K: langis 185 kg x 2.0 = 370; plates 560 kg x 0.477 = 267 | Hisaka outline QC75-665 R4 (O&M L2 TG 2-3 p28): empty 2,800 / operating 3,200 kg, 239 plates, 146.94 m2, pack MIN 812 mm -> gap 2.92 mm, plate 0.48 mm |

Tala: ang parehong drawing ay 63.4 -> 46.0 C ang langis (ang model ay 63.0 -> 46 sa Co); hindi binago ang Co (ang 63.0 ay galing sa ibang basa ng O&M; maliit ang agwat, 2.3 %).

## Batch 16 (150, walang bawas): diesel heating value

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| LHV ng diesel (burner oil) | 42.7 MJ/kg (textbook) | 10,221 kcal/kg = 42.79 MJ/kg (+0.2 %) | Burner O&M 1612 13-4-099 Vol. A, A 1.3 Fuel: light diesel oil, viscosity 1.6 ~ 2.68 cSt sa 37.8 C, 10 kg/cm2 g sa battery limit |

Ang C / H analysis ng diesel ay wala pa rin sa Vol. A (LHV at viscosity lang): NO-SOURCE pa rin ang C 86.5 / H 13.5. Hindi sinubok sa takbo: walang langis sa 150 MW save point, at 0.2 % lang ang agwat.

## Batch 17 (150, walang bawas): haba ng riser

| Value | Dati | Ngayon | Source |
|---|---|---|---|
| Haba ng riser pipe (loss ng circulation) | 12 m (hindi mabasa ang parts list) | 9.4 m = 20.84 t / (52 x 42.67 kg/m) | K1AU3-B-0-001 AS BUILT p6 weight table: RISER 20.84 t; 52 risers 168.3 x 11 mm (ID 146.3, SCH80). Check: DOWNCOMER 46.62 t laban sa 49.3 t ng 48 / 26 m (5 %) |

Nasubok: st150 headless 5 min, drum level 13.0 -> -9.5 mm (lumang code 13.3 -> -9.3 mm, parehong drift ng save point), MW 151.0, Pms 126.56.
