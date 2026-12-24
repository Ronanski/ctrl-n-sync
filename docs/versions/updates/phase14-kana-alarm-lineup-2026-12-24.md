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

## LP bypass outlet 300 C with the bypass shut: app fault, fixed

- The LP bypass REMOTE SV is the HP first stage pressure through ABC-052 S2-LN12 plus a bias: SI0182 = LN12(SI0181), SI0187 = 5.1, SV SI0185 = 35.13 at 150 MW.
- LN12 puts the HB case 1 hot reheat (34.77) at a first stage pressure of 108.94 kg/cm2. The IBD trip tables of TA-21 (104.2 ~ 111.1) sit in the same range.
- The app's PT-ST1001 was the start-state reading scaled by the steam flow: 94.1 at 150 MW. That gave SV 35.1 against a hot reheat of 34.6.
  - PCV-HR1010 cracked open, passing 0.07 ~ 0.11 T/H with no spray.
  - The outlet pipe (U.xt.T.lpb) rose to 497 C, so TIHR10121 / 10122 read the 300 C top of range.
- Fix (unit.js): PT-ST1001 is now the Stodola ellipse over the HP stages after stage 1, on the steam path's cold reheat pressure.
  - Design point: 108.94 kg/cm2 G (LN12) at HB case 1 (458.327 T/H, CRH 38.64 ata).
  - Cross-check: equal stage ratios over the 11 HP stages from 122.3 to 38.64 ata give 109.1 G after stage 1.
  - PT-TS1022 (extraction no.4, the 4th list) is scaled as before.
- Result at 150 MW:
  - first stage 108.7, SV 39.9, PICHR1003 stays REMOTE, the valve is shut (qlp 0 ~ 0.02 T/H);
  - the pipe cools (497 -> 487.5 C in 10 min; the pipe constant is 20 x 362 s, so the reading falls below 300 / 220 C after about 1 / 2 h);
  - TCS TA-21 differential pressure 108.7 - 37.6 = 71.1, under the ANN line 74.2 and the TRIP line 76.2 at that first stage pressure.
- The spray station TICHR1012 stays MANUAL, as in the 150 MW start. Tried in AUTO, it sprayed up to 90 T/H of condensate into a pipe with no steam, and No.3 LPH level went LOW-LOW.
- New standing alarm: PIST10012 (B) HIGH-HIGH 105. The list's "DCS temporary values" (H 93.8 / HH 105 for B, H 62.5 / HH 125 for C) disagree with the drawing (LN12 108.94 at full load) and with the TCS tables. Both sources are recorded here, and the list's limits are kept.

## Superheater tap pressures: two documents disagree

- PT-BR1130 (spray 1 point, panel #2 inlet) and PT-BR1150 (spray 2 point, finishing SH inlet) are the drum less a share of the SH drop (unit.js AN_SHDP).
- The shares come from the spray valve outlet pressures at the MCR spray, control valve data sheet K1AU3-E2-0-123 R1:
  - item 19 TCV-FW1110-1 COND 2: 166.5 -> 142.0 kg/cm2 G;
  - item 23 TCV-FW1120-1 COND 2: 166.5 -> 138.5 kg/cm2 G.
- These are the process pressures at the spray points, where the taps are, so no static head is added. The impulse line leg of a steam transmitter is zeroed in its calibration.
- The model reads 140.0 / 136.4 at 150 MW (main steam 126.6), below the design 142.0 / 138.5.
- The alarm list (2016-09-12) has HIGH 138 / 132, below the design pressures at MCR.
- Both sources are recorded here, and the list's limits are kept.

## Limestone dispensing vessel PT-LM1812 1.05 (LOW-LOW 1.4)

- The conveying pressure in boiler.js AN_LM is 0.8 + 0.05 per T/H of limestone, marked NO-SOURCE in the code. At the SOx demand of 150 MW (about 5 T/H) that gives 1.05.
- The documents bound it differently:
  - DITL-LS230 (PLC) CONVEYING PRESSURE LOW 0.5;
  - O&M L5-3 2.5 blockage 1.5 bar (1.53 kg/cm2);
  - the alarm list dispensing vessel LOW-LOW 1.4 and HIGH 5.8.
- The line geometry and the conveying velocity are not in the docs read, so the law is not derived here. It stays NO-SOURCE with these three sources recorded. No limit is changed.

## Condensate polisher inlet FT-CD1121 0.2 (LOW 160)

- The polisher is bypassed in the 150 MW start and in the Cold chain: FICCD1121 MANUAL 100 %, inlet / outlet MOV DITL-64 / 65 shut.
- The FICCD1121 SV (polisher flow) is not in the PID parameter list or any document read: face-defaults.js gives only the range 0 ~ 200 T/H and P 300 / I 30.
- It is not put in service. NO-SOURCE: the polisher flow set point.

## No.3 LPH level LOW-LOW after No.1 LPH comes in

- When No.1 LPH is reinstated, the warmer condensate makes No.3 LPH condense less, and its drain level falls from -6 to -35 mm in 10 min (LIHD11031 LOW-LOW).
- The same happens with or without the first stage change. LICHD11031 is in AUTO and the level turns back at minute 11.
- This is the transient of a heater cut-in.

## Left for the combustion owner

- Middle / upper furnace DP DPT-FG1083 / 1183 HIGH-HIGH and grate DP: AOI's bed weight correction is still being judged.

No alarm limit was changed.
