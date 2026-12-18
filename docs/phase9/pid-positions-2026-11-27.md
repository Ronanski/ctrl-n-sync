# Phase 9: P&ID position of the 158 HMI equipment with no own symbol (2026-11-27, 07:00 to 08:00 PHT)

Read only, by eye, from the flow diagram set K1AU3-A1-0-001 RA (FHI / Gibsin, 65 scanned pages, sheets K1AU3-PD-010 to PD-074). Zone = grid on the sheet (columns 1-10 left to right, rows A-H top to bottom). "A -> B -> C" = order along the line in flow direction. The RB set (20 revised sheets) was not re-read in this slice.

List used: /mnt/project-files/phase9/equipment-no-symbol-2026-11-27.md (158 items).

## Counts

| Result | Items |
|---|---|
| Found, tag printed on the sheet | 84 |
| Found, tag printed differently or not printed (position is sure, see note) | 21 |
| Line found, but the item itself is not drawn (T-1065A-C, OR-MS1001/1002, OR-CD1002, S-1960) | 7 |
| NOT IN DOCS (not on any RA flow diagram sheet) | 46 |
| Total | 158 |

Tag differences to know (the symbol position is still sure):
- S-1053 / S-1054 are printed as Z-1053 / Z-1054 SILENCER on PD-052 / PD-053.
- L-1903 / L-1904 are printed as L-1093 LOADING SPOUT / L-1094 TWO WAY SEPARATOR on PD-071.
- Orifices RO-xx and OR-CW / OR-CD1001 / OR-MU1002 / OR-FW are drawn as "RO" with no tag number (OR-FW1001-1004 are printed).
- Generator air coolers are drawn as "GENERATOR AIR COOLER (A)..(D)", no H-1971 tag.
- T-1135 is drawn as "FLASH PIPE", Z-1140 as the box "BY SAMPLING RACK SUPPLIER", P-1716A/B as "CONDENSER POLISHER BOOSTER PUMPS NO.3 / NO.4".

## ash (22) - PD-073 fly ash handling, PD-071 bottom ash

Fly ash transmitters, PD-073 sheet 1/9. Each one: hopper -> V-FH (manual) -> XV-FH inlet dome -> vessel -> XV-FH outlet -> FH-1-70x conveying line -> fly ash silo T-1251 (PD-073 sh2/9). Conveying air comes from T-1250 on PA-1-707.

| Item | Sheet, zone | Where on the line |
|---|---|---|
| T-1250 air tank | PD-073 sh1/9, F/G-2 | Plant air PA-1-042-3" (PD-023 sh3/6) -> V-PA1700 -> **T-1250** -> V-PA1705 -> PV-PA1700 -> V-PA1707 check -> PA-1-707-2" header to all transmitters. ZV-PA1700 on top. |
| S-1250A (EP-1A, 1000 L) | PD-073 sh1/9, G-6 | V-FH1700 -> XV-FH1700 -> **S-1250A** -> XV-FH1701 -> FH-1-700-3". Air V-PA1708A -> XV-PA1700 -> V-PA1708B. |
| S-1250B (EP-1B, 1000 L) | PD-073 sh1/9, G-5 | V-FH1701 -> XV-FH1702 -> **S-1250B** -> XV-FH1703 -> FH-1-701-3". Air XV-PA1703. |
| S-1251A (EP-2A, 1000 L) | PD-073 sh1/9, F-6 | V-FH1702 -> XV-FH1704 -> **S-1251A** -> XV-FH1705 -> FH-1-702-3". Air XV-PA1706. |
| S-1251B (EP-2B, 1000 L) | PD-073 sh1/9, F-5 | V-FH1703 -> XV-FH1706 -> **S-1251B** -> XV-FH1707 -> FH-1-702. Air XV-PA1709. |
| S-1252A (EP-3A, 600 L) | PD-073 sh1/9, D-6 | V-FH1704 -> XV-FH1708 -> **S-1252A**; in series with S-1252B on air XV-PA1712; out XV-FH1710 -> FH-1-703-3". |
| S-1252B (EP-3B, 600 L) | PD-073 sh1/9, D-5 | V-FH1705 -> XV-FH1709 -> **S-1252B** -> same out line XV-FH1710. |
| S-1253A (EP-4A, 200 L) | PD-073 sh1/9, C-6 | V-FH1706 -> XV-FH1711 -> **S-1253A**; air XV-PA1715; out XV-FH1713 -> FH-1-704-2.5". |
| S-1253B (EP-4B, 200 L) | PD-073 sh1/9, C-5 | V-FH1707 -> XV-FH1712 -> **S-1253B** -> XV-FH1713. |
| S-1254A (EP-5A, 100 L) | PD-073 sh1/9, B-6 | V-FH1708 -> XV-FH1714 -> **S-1254A**; air XV-PA1717; out XV-FH1716 -> FH-1-705-2.5". |
| S-1254B (EP-5B, 100 L) | PD-073 sh1/9, B-5 | V-FH1709 -> XV-FH1715 -> **S-1254B** -> XV-FH1716. |
| S-1255A (AH-A, 100 L) | PD-073 sh1/9, A/B-4 | Air heater hopper (PD-051 G-5) -> V-FH1710 -> XV-FH1717 -> **S-1255A** -> XV-FH1718 -> FH-1-706-2.5". Air V-PA1715A -> XV-PA1720 -> V-PA1715B. |
| S-1255B (AH-B) | PD-073 sh1/9, A/B-3 | V-FH1711 -> XV-FH1719 -> **S-1255B** -> XV-FH1720 -> FH-1-706. Air XV-PA1722. |
| S-1255C (AH-C) | PD-073 sh1/9, A/B-2 | V-FH1712 -> XV-FH1721 -> **S-1255C** -> XV-FH1722 -> FH-1-706. Air XV-PA1724. |
| S-1255D (AH-D) | PD-073 sh1/9, A/B-1 | V-FH1713 -> XV-FH1723 -> **S-1255D** -> XV-FH1724 -> FH-1-706. Air XV-PA1726. |
| S-1256 dedust venting filter | PD-073 sh2/9, B-5 | On the roof of fly ash silo T-1251; **S-1256** -> F-1250 vent fan -> atmosphere. Pulse air IA-1-713 via PV-PA1702. |
| F-1250 dedust venting fan | PD-073 sh2/9, B-5 | On top of S-1256 (silo roof), between S-1256 and atmosphere. |
| L-1250 dry unloader | PD-073 sh2/9, G-4 | Silo T-1251 bottom -> V-FH1715 -> XV-FH1725 -> XV-FH1726 -> 8" -> **L-1250** (M-1251 fan, M-1252 lift motor) -> truck. |
| S-1091 bag filter | PD-071 sh1/2, C-8 | On the roof of bottom ash silo T-1090; **S-1091** -> F-1091 fan. Pulse air PA-1-753 from the air tank (PD-072 sh2 G-8). |
| S-1092 vibration screen | PD-071 sh1/2, C-4/5 | L-1094 two way separator (left 10" leg) -> **S-1092** (M-1096/1097) -> top of silo T-1090. |
| L-1904 two way separator | PD-071 sh1/2, B-5 | Printed **L-1094**. L-1091 bucket elevator -> L-1092 screw conveyor -> **L-1094** (XV-BH1754) -> S-1092 or 10" direct to T-1090. |
| L-1903 loading spout | PD-071 sh1/2, G-7 | Printed **L-1093**. T-1090 bottom -> XV-BH1756 -> **L-1093** (M-1093) -> truck. F-1090 dedust fan on the spout. |

## aux-steam, sootblowers (2)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| ZV-AS1001 | PD-014, C-2 | Aux steam header AS-1-005-12" -> branch AS-1-027-14" -> **ZV-AS1001** -> Z-1007 silencer. |
| ZV-SB1001 | PD-015, A-9 | SH panel #1 outlet SB-1-002-2" (PD-019 D-7) -> MV-SB1001 -> PCV-SB1001 -> **ZV-SB1001** -> sootblower header SB-1-003-4". Relief outlet SB-1-101-10" -> Z-1001 silencer (PD-019 B-5). |

## boiler-steam (4)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| T-1050 flash tank | PD-019, E/F-9 | In: BD-1-003 continuous blowdown. Top out: FS-1-001-4" -> ZV-FS1001 tap -> V-FS1001 -> deaerator (PD-013 E-2). Bottom: TRP-FS1001 / V-FS1003-1005 -> T-1051. |
| T-1051 blowdown tank | PD-019, F-8 | In: BD-1-002 mass blowdown, boiler drains, T-1050 drain, MS drains MS-1-013/014 (PD-011). Vent FS-1-019-14" to atmosphere. Drain V-BD1601. |
| OR-MS1001 | PD-011, C-2/3 (line only) | No orifice drawn. The two continuous drains are MS-1-014-1" (V-MS1510 -> V-MS1509) and MS-1-013-1" (V-MS1508 -> V-MS1507) -> blowdown tank T-1051 (PD-019 G-6). PCV-MS1020 (HP bypass) is at F-4. |
| OR-MS1002 | PD-011, B-2/3 (line only) | Same as above, MS-1-013. PCV-MS1010 is not on the RA sheet (PCV-MS1001 start-up vent is at A-3). Which drain is which orifice: NOT IN DOCS. |

## boiler-steam, furnace-gas (2)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| S-1009B cyclone B | PD-054 sh3/3, A/B-5 (also PD-051 C-3) | Furnace outlet -> **S-1009B** -> dip leg -> T-1009B. Gas out top -> back pass. |
| T-1009B seal pot B | PD-054 sh3/3, D/E-5 (also PD-051 D-3) | S-1009B dip leg -> **T-1009B** -> return leg (10") -> lower furnace. Fluidizing air 14" header (from FA blowers, PD-054 sh2 F-7) -> V-FA1036..1043 and FE-FA1009-B1/B2. |

## coal (30)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| T-1065A/B/C air buffer tank (coal feeder) | PD-061, D-2 / D-4 / D-7 (line only) | Tank not drawn. Its line: instrument air (PD-023 sh5/6 E-4, V-IA1111) -> lines 1/2/3 -> FILTER -> solenoid S -> coal feeder L-1061A/B/C gate cylinder. The tank would sit on this IA line before the filter. |
| T-1066A-I, T-1067A-I, T-1068A-I air cannons (27) | NOT IN DOCS | PD-061 note 3: "coal silo with air cannon will revise and add detail description in the future." They mount on coal bunkers T-1008A/B/C (PD-061 B-2, B-4/5, B-7). |

## combustion-air (11)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| S-1053 PAF suction silencer | PD-052, E-7 | Printed **Z-1053 SILENCER**. Air from boiler building top -> silencer -> FE-FA1071 venturi -> MCV-FA1053 inlet vane -> F-1053 PAF. |
| S-1054 SAF suction silencer | PD-053, A-7 | Printed **Z-1054 SILENCER**. Air from boiler building top -> silencer -> FE-FA1081 -> MCV-FA1054 -> F-1054 SAF. |
| S-1055A filter silencer | PD-054 sh1/3, E-6 | Atmosphere -> **S-1055A** (PDSH/PDG-FA1055-A) -> 20" -> FCV-FA1055-A1 -> EJ-FA1005 -> F-1055A suction. |
| S-1055B filter silencer | PD-054 sh1/3, E-3 | Atmosphere -> **S-1055B** -> FCV-FA1055-B1 -> EJ-FA1007 -> F-1055B suction. |
| Z-1055A discharge silencer | PD-054 sh1/3, D/E-7 | F-1055A discharge EJ-FA1006 -> 6" blow-off branch -> XV-FA1055-A2 -> **Z-1055A** -> atmosphere. (Main line: V-FA1101 -> XV-FA1055-A1 -> 20" header.) |
| Z-1055B discharge silencer | PD-054 sh1/3, D/E-4 | F-1055B discharge EJ-FA1008 -> 6" branch -> XV-FA1055-B2 -> **Z-1055B**. |
| V-FA1001 / 1002 / 1003 / 1004 | PD-052, C-5/6 (Detail A) | Hot primary air header 2600 mm (after H-1052 air preheater) -> **V-FA1001..1004** (1250 mm) -> EJ-FA1001..1004 -> furnace rear wall. Right to left: 1001, 1002, 1003, 1004. |
| Z-1053 PAF lube oil cooler | PD-021, E-5 | ACW supply CW-1-077 -> V-CW1063 -> **Z-1053** -> SG-CW1011 -> V-CW1066 -> CW-1-079 return. |

## condensate (17)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| OR-CD1001 min flow recirc | PD-016, A-8 | Condensate line CD-1-029-6" after FCV-CD1120 (V-CD1041/1042) -> RO (tag not printed) -> condenser H-1110. |
| OR-CD1002 flash chamber spray | PD-016 G-9 / PD-027 D-4 (line only) | No orifice drawn. Line: V-CD1063 -> STR-CD1004 -> XV-CD1005 -> V-CD1064 -> V-CD1078 -> CD-1-037-3" -> flash chamber top (PD-027 D-4). |
| OR-MU1002 | PD-016, A-9 | MU-1-025-3" after LCV-MU1110 and V-MU1026 -> RO (tag not printed) -> condenser. |
| P-1716A / P-1716B polisher booster pumps | PD-047, B-8/9 | Printed "booster pumps NO.3 / NO.4" (NO.1/2 serve Unit 2). Unit 1 condensate pump discharge -> anthracite filters -> mix bed towers -> M valve -> **NO.3 / NO.4** -> check + M valve -> to Unit 1 condensate system (PD-016 B-9). NO.3 = A, NO.4 = B is my reading. |
| STR-CD1002 | PD-016, D-10 | V-CD1002 -> **STR-CD1002** (DPIT-CD1002) -> EJ-CD1002 -> P-1116B suction. (STR-CD1001 is P-1116A, D-9.) |
| STR-CD1003 | PD-016, F/G-9 | V-CD1060 -> **STR-CD1003** -> XV-CD1006 -> V-CD1061 -> V-CD1077 -> condenser curtain spray (PD-027 D-1). |
| STR-CD1004 | PD-016, G-9 | V-CD1063 -> **STR-CD1004** -> XV-CD1005 -> V-CD1064 -> V-CD1078 -> flash chamber spray (PD-027 D-6). |
| STR-CD1005 | PD-016, G-6/7 | V-CD1033 -> XV-CD1114 -> **STR-CD1005** -> TCV-CD1115 -> V-CD1034 -> V-CD1036 -> LP bypass DSH (PD-012 D-9). |
| STR-CD1006 | PD-016, E-6/7 | V-CD1037 -> XV-CD1123 -> **STR-CD1006** -> TCV-CD1124 -> V-CD1038 -> V-CD1040 -> aux steam DSH (PD-014 B-6). |
| STR-CD1007 | PD-016, F-6/7 | V-CD1066 -> XV-CD1125 -> **STR-CD1007** -> TCV-CD1126 -> V-CD1067 -> V-CD1069 -> gland steam DSH (PD-014 H-1). |
| STR-CD1008 | PD-016, A-3 | Condensate CD-1-017 -> V-CD1032 -> **STR-CD1008** (V-CD1507) -> deaerator H-1104 top. |
| STR-CD1011 | NOT IN DOCS | Not on RA PD-016 (only STR-CD1001/1002 at the pumps). |
| T-1135 flash pipe | PD-027, F-7 | Printed "FLASH PIPE". Header FS-1-011-8" (MSV/CRV leak-off, MS drain pots, aux steam drains) -> flash pipe -> vent to atmosphere at top; bottom FS-1-012-6" -> XV-FS1005 -> condenser flash chamber. LT-FS1410. |
| Z-1130 sparger (flash pipe) | NOT IN DOCS | No sparger tagged at the flash pipe. PD-027 D-2 shows only "Z-1110 SPARGER" on the LP bypass HR-1-008 into the condenser. |
| Z-1113A / Z-1113B water box priming ejector | NOT IN DOCS | Not on PD-020 or PD-021. |

## feedwater (10)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| OR-FW1001 | PD-017, A-2 | BFP A min flow FW-1-021: V-FW1007 -> **OR-FW1001** -> deaerator T-1104. |
| OR-FW1002 | PD-017, A-2 | BFP B min flow FW-1-022: V-FW1008 -> **OR-FW1002** -> T-1104. |
| OR-FW1003 | PD-017, B-2 | Balance line 2 FW-1-028: V-FW1045 check -> V-FW1046 -> **OR-FW1003** -> T-1104 (right one as printed). |
| OR-FW1004 | PD-017, B-2 | Balance line 1 FW-1-027: V-FW1043 check -> V-FW1044 -> **OR-FW1004** -> T-1104 (left one as printed). |
| STR-FW1001 | PD-017, E-2 | T-1104 -> FW-1-002-12" -> V-FW1001 (MO) -> ZV-FW1001 -> **STR-FW1001** -> P-1115A suction. |
| STR-FW1002 | PD-017, E-7 | FW-1-003 -> V-FW1002 (MO) -> ZV-FW1002 -> **STR-FW1002** -> P-1115B suction. |
| Z-1104 | PD-042, B/C-5 | As drawn: **neutral amine measuring vessel 15 L**. DW water CH-1-032 (PD-016 A-3) -> Z-1104 -> Z-1103 neutral amine tank. A deaerator silencer Z-1104 is NOT drawn on PD-013 (ZV-TS1104 vents to atmosphere only). |
| Z-1115A BFP lube oil unit A | PD-017, G-2 | Under P-1115A, lube oil system box (shaft side). |
| Z-1115B BFP lube oil unit B | PD-017, G-5 | Under P-1115B. |
| ZV-TS1104 deaerator SV | PD-013, D-2 | Top of H-1104 on the steam inlet (extraction III via XV-TS1740 + aux steam AS-1-012) -> **ZV-TS1104** -> atmosphere. |

## feedwater, boiler-steam (6) - attemperator spray strainers, PD-017

| Item | Zone | Where on the line |
|---|---|---|
| STR-FW1003 | A-4 | V-FW1033 -> XV-FW1121-1 -> **STR** -> TCV-FW1120-1 -> V-FW1034 -> V-FW1038 -> SH panel #2 outlet DSH (PD-019 B-10). |
| STR-FW1004 | B-4 | V-FW1035 -> XV-FW1121-2 -> **STR** -> TCV-FW1120-2 -> V-FW1036 -> same DSH. |
| STR-FW1005 | C-4 | V-FW1027 -> XV-FW1111-1 -> **STR** -> TCV-FW1110-1 -> V-FW1028 -> V-FW1032 -> SH panel #1 outlet DSH (PD-019 E-10). |
| STR-FW1006 | C-4 | V-FW1029 -> XV-FW1111-2 -> **STR** -> TCV-FW1110-2 -> V-FW1030 -> same DSH. |
| STR-FW1007 | C-6 | V-FW1039 -> XV-FW1151 -> **STR** -> TCV-FW1150 -> V-FW1040 -> V-FW1042 -> RH inlet DSH (PD-012 F-1). |
| STR-FW1008 | D-6 | V-FW1047 -> XV-FW1061 -> **STR** -> TCV-FW1060 -> V-FW1048 -> V-FW1050 -> HP bypass DSH (PD-011 G-5). |

## feedwater, oil-burners (4)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| ZV-DO1001 | PD-022 sh1/5, G-6 | Burner supply DO-1-021-3": FCV-DO1012 -> V-DO1030 check -> **ZV-DO1001** -> burner branches A-D. Relief into return DO-1-022 to T-0701. |
| ZV-FS1001 flash tank SV | PD-019, E-9 | Top of T-1050 on FS-1-001, between T-1050 and V-FS1001 (to deaerator). |
| ZV-FW1001 | PD-017, E-2 | BFP A suction, after V-FW1001, before STR-FW1001. |
| ZV-FW1002 | PD-017, E-7 | BFP B suction, after V-FW1002, before STR-FW1002. |

## furnace-gas (3)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| T-1064A / T-1064B biasing damper IA buffer tank | NOT IN DOCS | Not on PD-051 or the PD-023 IA sheets. |
| Z-1056 hydraulic coupling ID fan | PD-051, F-8 | Motor -> **Z-1056** -> F-1056 IDF (scoop SC-FG1056). Gas: ESP Z-1010 -> IDF -> stack Z-1057. Its oil cooler is on ACW, PD-021 E-5 (V-CW1065 -> Z-1056 -> SG-CW1013 -> V-CW1068). |

## limestone-sand (3)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| S-1313 limestone filter | PD-062 sh1/2, B-3/4 | Printed "S-1313 VENT FILTER" on the roof of T-1311 limestone daily silo; **S-1313** -> F-1313 vent fan. ZV-LM1812 on it. |
| T-1312 air receiver | PD-062 sh1/2, C/D-9 | Plant air PA-1-058-4" (PD-023 sh3/6) -> V-PA1811A check -> **T-1312** -> PA-1-815 (PV-PA1811) to the vessels, PA-1-817 (PV-PA1812) to the conveying line, 2" to start-up burner valve sets. ZV-PA1811 on top. |
| S-1301 sand filter | PD-063 sh1/2, B-3/4 | Printed "S-1301 VENT FILTER" on the roof of T-1300 sand silo; **S-1301** -> F-1301 vent fan. ZV-SD1801 on it. |

## makeup-cooling, industrial-water (11)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| STR-MU0001 | PD-024, D-7 | Suction header MU-0-003-12" (T-0708A/B) -> V-MU0003 -> **STR-MU0001** -> EJ-MU0001 -> P-0709A. |
| STR-MU0002 | PD-024, E-7 | V-MU0004 -> **STR-MU0002** -> EJ-MU0002 -> P-0709B. |
| STR-MU0003 | PD-024, F-7 | V-MU0005 -> **STR-MU0003** -> EJ-MU0003 -> P-0709C. |
| RO-MU0709A/B/C | PD-024, B-8 | Pump min flow lines MU-0-011/012/013-2" -> RO (tag not printed, vendor "*") -> V-MU0012/0014/0016 check -> V-MU0013/0015/0017 -> back to T-0708A/B. Which RO belongs to which pump: lines cross on the sheet, not sure. |
| STR-IW0001 | PD-025, C-4/5 | T-0714A outlet -> V-IW0007 -> IW-0-009-6" -> **STR-IW0001** -> EJ-IW0001 -> P-0715A. |
| STR-IW0002 | PD-025, D-4/5 | IW-0-010-6" -> V-IW0008 -> **STR-IW0002** -> EJ-IW0002 -> P-0715B. |
| RO-IW0715A/B | PD-025, A/B-5/6 | Pump min flow IW-0-014 / IW-0-013-2" -> RO (tag not printed) -> V-IW0013/0015 check -> V-IW0014/0016 -> IW-0-015 back to T-0714A. |
| T-0114 potable tank, turbine bldg | PD-026, C/D-6 | RO water tank (PD-045 G-2) PW-0-001 -> SV-PW0114 inlet valve -> **T-0114** (5 m3) -> V-PW0001 -> PW-0-004 header to rooms and eye washers. |

## oil-burners (2)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| STR-DO0002 | PD-022 sh1/5, E-4 | T-0701 -> DO-0-004-8" -> V-DO0004 -> **STR-DO0002** (DPIT-DO0001) -> P-0702A/B suction. |
| Z-0701 flame arrester | PD-022 sh1/5, B-3 | On the vent at the top of T-0701 diesel tank. Note: PD-043 B-3 uses the same tag Z-0701 for the hypo solution tank 50 m3. |

## reheat, extraction (2)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| DSH-CD1126 gland steam DSH | PD-014, G/H-2 | Gland steam supply line: water CD-1-041 (from STR-CD1007 line) -> **DSH-CD1126** just before T-1125; TE-AS1015 after it. |
| DSH-FW1150 RH inlet DSH | PD-012, E-3 | Cold reheat CR-1-003-24": PT-CR1003 / TE-CR1004 -> **DSH-FW1150** (water FW-1-018) -> TE-CR1005 -> reheater inlet header. |

## sampling (3)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| Z-1102 measuring vessel | PD-042, B/C-3 | DW CH-1-032 (PD-016 A-3) -> **Z-1102** (10 L) -> Z-1101 phosphate tank -> Z-1107A/B -> CH-1-001 -> drum (economizer inlet, PD-017 F-5). |
| Z-1106 measuring vessel | PD-042, B/C-7 | DW -> **Z-1106** (10 L) -> Z-1105 tank -> Z-1109A/B -> CH-1-004 -> deaerator (PD-016 B-2). The sheet says carbohydrazide (list says hydrazine). |
| Z-1140 sampling rack | PD-044, whole box A-1 to F-8 | Not tagged; drawn as "BY SAMPLING RACK SUPPLIER". 8 sample lines SP-1-001..008 in (deaerator upstream, deaerator outlet, MU pump outlet, economizer inlet, drum blowdown, saturated steam, main steam, condensate pump outlet) -> coolers -> analyzers AIT-SP1001..1020 -> sinks. Chiller printed Z-1110 at C/D-9. |

## sea-water (6)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| L-1111 ball separator | PD-020, C-5 | Condenser outlet B SW-1-008-66" -> **L-1111** -> discharge header SW-1-009. Balls -> Z-1111 -> P-1113. |
| L-1112 ball separator | PD-020, C-4 | Condenser outlet A SW-1-007-66" -> **L-1112** -> SW-1-009. Balls -> Z-1112 -> P-1114. |
| T-1115 ball vessel | PD-020, D-6 | P-1113 discharge SW-1-044 -> MV-SW1005 -> **T-1115** -> V-SW1042 -> Z-1115 -> condenser inlets. |
| T-1116 ball vessel | PD-020, D-7 | P-1114 discharge SW-1-034 -> MV-SW1003 -> **T-1116** -> V-SW1035 -> Z-1116 -> condenser inlets. |
| T-0761 / T-0762 NaOCl storage tanks | NOT IN DOCS | PD-043 shows only the hypo solution tank (printed Z-0701, 50 m3) -> Z-1701A/B dosing pumps -> CH-1-001/002 -> Unit 1 seawater inlet channel. |

## turbine, turbine-valves, generator (5)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| H-1971A gen air cooler A | PD-021 D-2; PD-027 A-1 | ACW CW-1-025/026 -> V-CW1025/1026 -> cooler (A) -> SG-CW1003/1004 -> V-CW1031/1032 -> return. Tag not printed. |
| H-1971B | PD-021 B-2; PD-027 A-4 | CW-1-029/030 -> V-CW1029/1030 -> cooler (B) -> SG-CW1007/1008 -> V-CW1035/1036. |
| H-1971C | PD-021 C-2; PD-027 A-2 | CW-1-027 -> V-CW1027 -> cooler (C) -> SG-CW1005 -> V-CW1033. |
| H-1971D | PD-021 C-2; PD-027 A-3 | CW-1-028 -> V-CW1028 -> cooler (D) -> SG-CW1006 -> V-CW1034. Order on the generator, turbine end to exciter end: A, C, D, B. |
| S-1960 LP hood spray strainer | NOT IN DOCS (tie-in only) | Strainer is on Hitachi dwg 310PB61-986 (not in the doc set). Tie-in on PD-016 D-5: condensate CD-1-026-2" -> TP-1603 -> "to turbine exhaust hood spray (Hitachi)". |

## turbine-motors, turbine (1)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| T-1128 turning gear IA buffer tank | PD-023 sh4/6, C-3/4 | IA riser IA-1-105-2" (T/G building FL +11800) -> V-IA1102 -> IA-1-146 -> V-IA1110 -> **T-1128** (0.5 m3) -> IA-1-109 -> T/G lube oil system (Hitachi). ZV-IA1128 on top, drain V-IA1531/1532. |

## turbine-oil (13)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| OR-CW1001A | PD-021, D-3 | ACW V-CW1020 -> turbine oil cooler (A) -> SG-CW1002 -> RO (tag not printed) -> V-CW1022/1024 -> CW-1-022 return. |
| OR-CW1001B | PD-021, D-3 | V-CW1019 -> cooler (B) -> SG-CW1001 -> RO -> V-CW1021/1023 -> CW-1-021. |
| S-1932A/B, S-1933B, S-1936, S-1942, S-1943, T-1395, T-1934A/B/C, T-1938 (11) | NOT IN DOCS | Inside the Hitachi turbine oil scope. PD-027 shows only boxes "TURBINE MAIN OIL TANK", "TURBINE OIL PURIFIER UNIT", "VAPOR EXTRACTOR" and the MSV/CV/CRV actuator drains (refs Hitachi 310RC26-640, 310QC93-760..762, 310PB61-986, not in the doc set). |

## turbine-readings, extraction (1)

| Item | Sheet, zone | Where on the line |
|---|---|---|
| Z-1912 gland steam condenser drain trap | PD-014, C-9 | Gland steam condenser drain -> V-CD1915 -> **Z-1912** -> V-CD1914 -> condenser (PD-027 F-1). |

## NOT IN DOCS list (46)

T-1066A-I, T-1067A-I, T-1068A-I (27 air cannons); STR-CD1011; Z-1130; Z-1113A; Z-1113B; T-1064A; T-1064B; T-0761; T-0762; S-1932A; S-1932B; S-1933B; S-1936; S-1942; S-1943; T-1395; T-1934A; T-1934B; T-1934C; T-1938.

## Tag clashes and mismatches (data only, not changed)

- Z-1053: PAF lube oil cooler on PD-021, and also the PAF suction silencer on PD-052.
- Z-0701: flame arrester on PD-022, and also the hypo solution tank on PD-043.
- Z-1104: the list says deaerator silencer and neutral amine vessel; the sheets show only the neutral amine vessel (PD-042).
- Z-1106: list says hydrazine, sheet says carbohydrazide.
- Z-1110: used for the LP bypass sparger (PD-027) and the sampling chiller (PD-044).
- S-1053 / S-1054 printed Z-1053 / Z-1054; L-1903 / L-1904 printed L-1093 / L-1094.

## Where to look next (not done in this slice)

- RB set (20 revised sheets) for PD-061 air cannons, PD-016 STR-CD1011, PD-020 Z-1113.
- Hitachi drawings 310RC26-640, 310QC93-760..762, 310PB61-986 (turbine oil items, S-1960) are not in the doc set.
