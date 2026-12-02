# Phase 12: Cold to sync and first load (YUI, 2026-12-02)

Scripts: `tests/scenarios/phase12-cold/` (browser, `dist/*.html`, one stage per file, each starts from the save point of the stage before). The operator actions are the faceplate and DITL push buttons only; nothing is forced.

## Result: Cold → coal → 123 kg/cm2 → roll → sync → 45 MW, no trip

| Stage | Start | End |
| --- | --- | --- |
| 1 | 2 burners, 22 kg/cm2 | 4 burners, 40 kg/cm2 held by the blow-off, level -4 mm, coal permit ON, bed 700 C |
| 2 | coal permit | feeder A 10 T/H, aux steam, gland, SJAE, HP bypass AUTO, MSP 123 |
| 3 | MSP 123 | vacuum 0.05 ata, LP bypass AUTO, roll, 1800 rpm soak, 3600 rpm, SYNC 4.5 MW, LOAD UP to 44.5 MW |
| 4 | 44.5 MW, MSP 44 (one feeder) | 3 feeders, 45 MW with MSP 107 ~ 121 and drum level within ±16 mm for 30 min |

Save points (project files `phase12/`): `cold-two-burners-22ksc-2026-12-01.json`, `cold-coal-permit-40ksc-2026-12-02.json`, `cold-to-45mw-2026-12-02.json`.

## Operator steps the run needed (the logic is right in each)

1. **Firing near the blow-off pressure.** With PICMS1002 in AUTO at SV 35, the blow-off swung from 0 to 77 %. The pressure fall then shrank the level to L.L. (4 of 4 runs). What works: slow the oil before 35 kg/cm2 and open the blow-off by hand, 2 % a minute (OPERATOR_GUIDE 1.4, 2.1).
2. **Makeup water.** The blow-off dumps 65 ~ 140 T/H, more than LCV-MU1110 can make up (58 T/H). The hotwell then reaches L.L. and the logic stops condensate pump A. The fix: the makeup bypass MV-MU1001 (DITL-60), then a restart of pump A with its START PB (DITL-61A row 2) once the hotwell is back (SUZU).
3. **Start-up ejector.** The start-up ejector DITL-54 must be opened as well as the SJAE. With the SJAE alone the vacuum stays at 0.5 ata. PS-CD1110-1/2/3 (2oo3, ABC-052 I.004D/E/F, M.0727 → M.0723) then hold the LP bypass in MANUAL at 0 %.
4. **Level transfer.** At 80 T/H of steam the start-up valve cannot follow (L.L. even by hand). Move the level to LICBR1001A AUTO, as OPERATOR_GUIDE 4.2 says.
5. **Lube oil temperature control.** TICLO1002 was in MAN at 0 %, so the bearing oil reached 99 C. ATS criterion 1.16 then held the roll at 1800 rpm for 10 h. With TICLO1002 in AUTO (SV 46) the oil is at 46 C and the roll goes on.
6. **Main steam stop MOVs.** Open MV-MS1392, then MV-MS1391 (DITL-38). Without them the ATS reads 0 main steam pressure (U.Pmsv, criterion 1.3) and refuses the rub check.
7. **Coal for 45 MW.** One feeder is not enough: MSP fell to 44 kg/cm2. Three feeders with the coal raised by Fig 1 (≤ 1 kg/cm2 a minute) hold 123. Raising it faster (3 kg/cm2 a minute) shrank the level to L.L. in 2 runs.

## Test tool lesson

`DITL150.savePut` restores `AN.run = true`. A harness that does not set it back to false lets the app clock run between page calls, so the plant time no longer matches the steps. This showed up as a false "water lost from the drum". `base.cjs` sets it to false.

## Open (not done here)

- After SYNC the LP bypass PICHR1003 stays in MANUAL. ATS criterion B6 1.8 "HP / LP BYPASS CONTROL IN AUTO" then shows as a hold, but the load still reached 45 MW. Not checked: the drawing path of the REMOTE press after sync (OPERATOR_GUIDE 4.3).
- 45 → 150 MW from Cold: not run. The load ramp test covers 90 ↔ 150 MW.
- The stages are not in Checks: a full run is about 3 h real time.
