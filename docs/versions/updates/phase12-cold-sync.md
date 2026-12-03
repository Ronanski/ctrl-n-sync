# Phase 12: Cold to sync, first load and 150 MW (YUI, 2026-12-02 / 03)

Scripts: `tests/scenarios/phase12-cold/` (browser, `dist/*.html`, one stage per file, each starts from the save point of the stage before). The operator actions are the faceplate and DITL push buttons only; nothing is forced.

## Result: Cold → coal → 123 kg/cm2 → roll → sync → 45 MW → 150 MW, no trip

| Stage | Start | End |
| --- | --- | --- |
| 1 | 2 burners, 22 kg/cm2 | 4 burners, 40 kg/cm2 held by the blow-off, level -4 mm, coal permit ON, bed 700 C |
| 2 | coal permit | feeder A 10 T/H, aux steam, gland, SJAE, HP bypass AUTO, MSP 123 |
| 3 | MSP 123 | vacuum 0.05 ata, LP bypass AUTO, roll, 1800 rpm soak, 3600 rpm, SYNC 4.5 MW, LOAD UP to 44.5 MW |
| 4 | 44.5 MW, MSP 44 (one feeder) | 3 feeders, 45 MW with MSP 107 ~ 121 and drum level within ±16 mm for 30 min |
| 5 | 45 MW (stage 4 save) | LP bypass REMOTE, FW three element, coal / air masters REMOTE, sprays AUTO, boiler master AUTO (I.0082 = 1), turbine master AUTO; 150 MW reached at minute 191 and held 30 min: MSP 122 ~ 127, drum ±54 mm, MST 541 C |

Save points (project files `phase12/`): `cold-two-burners-22ksc-2026-12-01.json`, `cold-coal-permit-40ksc-2026-12-02.json`, `cold-to-45mw-2026-12-02.json`, `cold-150mw-reached-2026-12-03.json`, `cold-150mw-held30-2026-12-03.json`.

## Operator steps the run needed (the logic is right in each)

1. **Firing near the blow-off pressure.** With PICMS1002 in AUTO at SV 35, the blow-off swung from 0 to 77 %. The pressure fall then shrank the level to L.L. (4 of 4 runs). What works: slow the oil before 35 kg/cm2 and open the blow-off by hand, 2 % a minute (OPERATOR_GUIDE 1.4, 2.1).
2. **Makeup water.** The blow-off dumps 65 ~ 140 T/H, more than LCV-MU1110 can make up (58 T/H). The hotwell then reaches L.L. and the logic stops condensate pump A. The fix: the makeup bypass MV-MU1001 (DITL-60), then a restart of pump A with its START PB (DITL-61A row 2) once the hotwell is back (SUZU).
3. **Start-up ejector.** The start-up ejector DITL-54 must be opened as well as the SJAE. With the SJAE alone the vacuum stays at 0.5 ata. PS-CD1110-1/2/3 (2oo3, ABC-052 I.004D/E/F, M.0727 → M.0723) then hold the LP bypass in MANUAL at 0 %.
4. **Level transfer.** At 80 T/H of steam the start-up valve cannot follow (L.L. even by hand). Move the level to LICBR1001A AUTO, as OPERATOR_GUIDE 4.2 says.
5. **Lube oil temperature control.** TICLO1002 was in MAN at 0 %, so the bearing oil reached 99 C. ATS criterion 1.16 then held the roll at 1800 rpm for 10 h. With TICLO1002 in AUTO (SV 46) the oil is at 46 C and the roll goes on.
6. **Main steam stop MOVs.** Open MV-MS1392, then MV-MS1391 (DITL-38). Without them the ATS reads 0 main steam pressure (U.Pmsv, criterion 1.3) and refuses the rub check.
7. **Coal for 45 MW.** One feeder is not enough: MSP fell to 44 kg/cm2. Three feeders with the coal raised by Fig 1 (≤ 1 kg/cm2 a minute) hold 123. Raising it faster (3 kg/cm2 a minute) shrank the level to L.L. in 2 runs.

8. **LP bypass after sync.** PICHR1003 closed by hand (M, -10 % a minute) to 0, then A 7.6 and R: it stays REMOTE (30 min checked) and ATS criterion B6 1.8 clears (OPERATOR_GUIDE 4.5). The logic was right; it only needed this order.
9. **Coal master.** Coal feeders FICCL1061A/B/C A first: with the three in MANUAL, ABC-004A M.0131 (through the ON DELAY M.0132) holds FIC-CF in MANUAL. Then FIC-CF A at SV = PV, PA / SA R, FIC-CF R, and FIC-CM **R only** once its REMOTE SV SI0141 meets the coal. An A after the R is LOCAL AUTO (FIC-CM.LOC = 1 holds SI0141): the coal then stays put while HIC-BM moves, and MSP fell to 39 kg/cm2 in one run. The same for FICFW1007: R only (OPERATOR_GUIDE 4.6, 5.2, 5.5 corrected).
10. **Spray water shut-off valves.** DITL-32 / 32 #B / 33 / 33 #B OPEN P.B. While they are shut, ABC-011 M.0234 = I.0011 AND I.0091 (SOV CLOSED) holds TICBR1130 in MANUAL: no spray, MST 590 ~ 600 C at 90 ~ 125 MW, and the turbine tripped at 88 MW. The 2nd stage needs the valve opened by hand first (PV 450 ~ 465 against SV 418), then A / R (OPERATOR_GUIDE 5.7).
11. **Pace of the load.** TCS target +1.5 MW only when the last step is done, MSP >= 121 and not falling; HIC-BM +0.5 % every 2 min below 123; boiler master A only within 3 kg/cm2 of 123. Larger steps drew MSP down to 74 ~ 95 kg/cm2.

## Open after stage 5

- **150 -> 90 MW from Cold: not done.** At 150 MW the coal reaches 98 ~ 100 T/H (FHI design 89 T/H at MCR) with O2 2.0 % (SV 3.5). The feeder demand reaches the ABC-004C HIGH MONITOR 33.32 %, so M.0130 forces FIC-CM to MANUAL, and then HIC-BM, PIC-COBM, EIC-TM and HIC-ULD go to MANUAL (I.0082 = 0, ABC-001C M.2016 = 1). This is the drawing's protection (finding b). HIC-ULD 90 then does nothing (checked 5 min from `cold-150mw-held30`). The st150 start burns 87 T/H at 150 MW. Not checked: the HP heaters. Their drain level controllers LICHD11011 ~ 11062 are AUTO at st150 and MANUAL on this path, so colder feedwater would need more coal. That is the next thing to look at, with AOI (combustion) and NANA (feedwater).
- In run 12 (no hand spray), 150 MW was also reached and held (MSP 123 ± 1, coal 98) but with MST 582 C; 150 -> 45 then stopped at 83.5 MW with MSP 122 ~ 132 and the drum level swinging ±150 mm.

## Test tool lesson

`DITL150.savePut` restores `AN.run = true`. A harness that does not set it back to false lets the app clock run between page calls, so the plant time no longer matches the steps. This showed up as a false "water lost from the drum". `base.cjs` sets it to false.

## Open (not done here)

- After SYNC the LP bypass PICHR1003 stays in MANUAL: solved by the operator order in step 8 (no logic change).
- 45 → 150 MW from Cold: done in stage 5 (step 8 ~ 11 above); 150 -> 90 MW still open.
- The stages are not in Checks: a full run is about 3 h real time.
