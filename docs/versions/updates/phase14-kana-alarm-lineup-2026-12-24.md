# Standing alarms at 150 / 90 / 45 MW, line-up gaps, 2026-12-24

KANA. The alarm list was read with the screen drawn and the save loaded the way the app's LOAD does it (`lsEventsLoaded`). A save loaded only by `DITL150.savePut` (base.cjs) skips the alarm scan, which is why the earlier hold check saw an empty list.

Saves: `phase14/cold-150mw-stage5-hold-2026-12-24`, `cold-90mw-lineup-after-150-2026-12-22`, `cold-45mw-hold-rem-2026-12-23`. 10 ~ 15 min each. The 150 MW start (st150) was read as well, for comparison.

## Line-up gaps fixed (test operator, `lineup150.cjs` + `base.cjs htrGuard`)

- **Chemical dosing pumps never started.** Phosphate Z-1107A, amine Z-1108A, carbohydrazide Z-1109A (field start, I/O list STN101 MIR-Z1107A ~ Z1109B). All were stopped in the Cold chain and running (A) in st150.
  - Before: economizer inlet dissolved oxygen AT-SP1010 10 ppb (HIGH-HIGH 4.4).
  - After 15 min: 3.4, clear. It falls with the feedwater tank residence (unit.js AN_CHEM).
- **No.1 LP heater out of service.** Inlet / outlet MOV DITL-69 / 70 were shut and bypass DITL-71 open (st150: in service).
  - Before: No.2 LPH inlet TT-CD1102 37.7 °C (LOW 57).
  - The REINSTATE HTR #1 P.B. (DITL-69 input row 4) opens the heater in steps, read from the sheets:
    - one press opens the outlet;
    - the inlet open FF is held reset while the bypass is FULLY OPEN and the ISOLATE OFF DELAY stands.
  - The operator therefore presses again once a guard round. It took 3 presses.
  - After: 71.3 °C (150 MW), 62.3 °C (90 MW), clear.
- **Deaerator pressure LOW at 150 MW.** PT-CD1104 5.097 < 5.1 cleared to 5.14 once the heater was in.

## Real for the plant state (equipment out of service)

- Start-up burners out under coal:
  - burner hot SA flow FIFA1043A ~ D LOW / LOW-LOW;
  - burner diesel oil pressure PT-DO1043-A2 ~ D2 LOW (0);
  - flame detectors BT-DO1043-A / B LOW-LOW.
- LP bypass shut: spray flow FT-CD1115 LOW, outlet pressure PT-HR1011 LOW.
- Sootblowers idle: PT-SB1040 / 1042 LOW.
- Fly ash silo level LT-BH1750 LOW (silo near empty).
- HP first stage pressure PIST10012 / 10013 HIGH. These limits are the alarm list's "DCS temporary values" (93.8 / 62.5), and face-defaults.js already records that they stand at 150 MW.
- SH panel #1 inlet TE-BR1110 353 > 350: an earlier finding, the app reads it about 30 °C high.
- Part load (90 / 45 MW):
  - O2 HIGH / HIGH-HIGH (AIFG1122 / 1123, AT-FG1057-4, AT-FG1131): DCS air floor LN5, the logic gives more air than FHI at part load (phase 11 finding, DCS wins).
  - Extraction pressures No.2 ~ 5 LOW and deaerator / LPH temperatures LOW at 45 MW: they slide with load.
  - Deaerator pressure LOW (sliding pressure).

## App items for their owners (not changed here)

- **LP bypass outlet TIHR10121 / 10122 300 °C (HIGH 220) with the bypass shut, at all loads.**
  - PICHR1003 is in REMOTE with SV 35.1 against PV 34.6 at 150 MW, so PCV-HR1010 cracks 0.01 % and 0.07 ~ 0.11 T/H of unsprayed steam keeps the pipe at about 497 °C (U.xt.T.lpb rising).
  - TICHR1012 (spray) is MANUAL 0 % in both the Cold save and st150.
  - Turbine / reheat owner.
- **Middle / upper furnace DP DPT-FG1083 / 1183 637 mmH2O (HIGH-HIGH 250) at 150 MW; grate DP HIGH-HIGH at 45 MW.** Furnace solids, combustion owner.
- **Limestone dispensing vessel PT-LM1812 1.05 (LOW-LOW 1.4) at all loads.** Limestone system owner.
- **SH panel #2 inlet PT-BR1130 140 (HIGH 138) and final SH inlet PT-BR1150 136.4 (HIGH 132) at 150 MW.**
  - These pressures follow the FHI SH pressure drop (16 kg/cm2 at MCR, drum about 145).
  - The list limits are below the design profile at MCR. KANA keeps this open with the drum / SH audit.
- **Condensate polisher inlet flow FT-CD1121 0.2 (LOW 160).**
  - The polisher is bypassed (FICCD1121 MANUAL 100 %, MOV DITL-64 / 65 shut) in st150 and in the Cold chain.
  - The polisher flow set point is in no document read so far, so it is not put in service here.

No alarm limit was changed.
