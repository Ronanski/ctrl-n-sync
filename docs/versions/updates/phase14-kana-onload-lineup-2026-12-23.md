# Phase 14 KANA: the on-load line-up the Cold chain never made (2026-12-23)

Coordinator ask: list every station / sequence the Cold chain leaves in MANUAL, LOCAL, not in operation or not READY at 150 MW, say from
the logic what normal running needs and what it does, and add the missing operator steps. Read from the Cold chain 150 MW save
(phase14/cold-150mw-lineup-held-2026-12-22) against the app 150 MW start (src/data/st150.txt) and the sheets; headless, no long run.

## Found and added (tests/scenarios/phase12-cold/lineup150.cjs, called once on load from base.cjs: > 40 MW, coal in)
1. Field LOCAL / REMOTE selectors to REMOTE, 35 rows (the logic can only drive a device in REMOTE):
   - standby pumps: SWP C (DITL-29A #C), SWBP C (DITL-30 #C), BFWP A / B aux. LOP B (DITL-22 #B / #D), IWP A / B (DITL-111 / #B), MWP C
     (DITL-112 #C). Left in LOCAL, the standby does not auto start when the running pump trips.
   - MOVs: aux steam header drain (52), gland steam drain separator drain (53), HP turbine warming line drain (75), extraction drains
     No.1 ~ 5 (99 ~ 110), T/B gland steam line drain (116), polisher inlet / outlet (64 / 65), IW tank to fire water tank (87).
   - motor control valves DITL-38 (MV-FW1001, MV-BD1002, MV-FW1391, MV-FW1002, MV-FW1392); sootblower steam MV and N-1011 ~ 38 (80S / 80M).
2. CRT AUTO selection (memory row "... AUTO MODE SELECTED", the faceplate AUTO, op-api.js dsel), 35 sheets that were MANUAL:
   - extraction steam shut-off MOV No.1 ~ 5 (DITL-94 ~ 98): in AUTO the logic closes them on a turbine trip / heater level high-high
     (water induction protection); in MANUAL they stay open.
   - turbine and line drains (52, 53, 55 SJAE steam inlet, 73 / 74 / 121 CRH drain pots, 75, 80 / 81 HRH drain pots, 83 LP bypass warming,
     88 / 89 main steam drain pots, 99 ~ 110, 116): in AUTO they open on a trip and at low load and close at load.
   - spray block valves: condenser curtain spray (62), flash chamber spray (63, two), aux steam and gland steam desuperheater spray (67 /
     68), HP bypass desuperheater spray (79): in AUTO they open with their control valve / bypass.
3. TCS (TCE300 / 305 / 310): MOP-B, COP-B and EOP to AUTO (auto start on low oil pressure / AC loss); oil purifier P-1941 started at its
   panel. The Cold chain had all three standby pumps in MANUAL.
3b. DITL-38 OPEN P.B.: the standby BFWP B discharge MV-FW1002 and the continuous blowdown MV-BD1002, both OPEN in the 150 MW start and
   shut in the Cold chain save (see the trip check below: with MV-FW1002 shut a BFWP A trip ends in a drum LOW-LOW MFT).
4. ABC stations to AUTO (faceplate A; force manual 0 in the save, so AUTO holds): TICAS1001 aux steam temperature (PV 474 C against SV 350
   C, spray at 0 %), TICAS1017 gland steam temperature, PICAS1005 aux steam pressure, PICDO1008 diesel oil header pressure, PICCD1104
   deaerator pegging, HICBR1391.

## Left as they are (with the reason)
- Burner loops FICFA1043A ~ D, PICDO1043A ~ D, FICDO1043A ~ D, FIC-OM: oil burners out at load (by design).
- PICFG108A, FICFA1055B, PIC-BASC, LICBR1001B, DPICFG108: force manual = 1 by the logic (BU-CMD / selection / start-up station).
  DPICFG108 is AOI's (bed DP).
- PICSB1052, DITL-80A sootblower system: sootblowing not in service (an operator action when blowing).
- TICMS1022 / TICHR1012 (HP / LP bypass spray temperature), FICCD1121 (polisher bypass 100 %): MANUAL in the app 150 MW start too; not
  changed here.
- DITL-92 / 93 potable water tank inlet SV: water treatment side (excluded).
- PAF lube oil pump A running / B standby against B / A in st150: a duty choice, both fine.

## Check (headless, tools/trace/world.cjs, save point phase14/cold-150mw-lineup-held-2026-12-22)
- After the line-up: 0 REMOTE rows left out; MANUAL left only on 80A / 92 / 93 (above); MOP-B / COP-B / EOP AUTO.
- 14 min hold, with / without the line-up (same save): 149.6 / 149.6 MW, drum pressure 139.8 / 139.8, drum level -4.4 / -4.4 mm (the
  fall is the save's own, the same in both), RH 540.4 / 540.4 C. The drains stay closed at load and the extraction shut-off MOVs open
  (their AUTO keeps them as they are at load). What changes: aux steam temperature 474 -> 332 C (SV 350, spray block DITL-67 opened, still
  settling), gland steam spray MV 0 -> 11.5 % (PV 264.9, SV 259). No trip, no new alarm.
- Not run: a Cold chain (needs the user).

## Trip check (headless, same save, with / without the line-up)
- Turbine trip (AN.turbine('trip')): with the line-up the drains open at 6 ~ 11 s (DITL-88 / 80 first, then the extraction drains 99 ~
  108) and the extraction shut-off MOVs No.1 ~ 5 close one after the other at 32 / 42 / 55 / 76 / 89 s. Without it nothing moves: the
  extraction stays open into the tripped turbine (the water induction protection of DITL-94 ~ 98 is off in MANUAL).
- A STOP P.B. of a running pump does not start the standby, which is right by the drawing (DITL-61A #B: the auto start is A TRIP, or
  outlet pressure LOW while A runs, or A strainer DP high). So the pumps were tested with the field trip faults of the app.
- CEP A trip (mt.cepa): CEP B starts in 1 s, with or without the line-up (B was already AUTO / REMOTE in the save).
- ACWP A trip: ACWP B starts in 1 s, both cases.
- BFWP A trip (mt.bfwpa): BFWP B starts in 2 s in both cases. WITHOUT the line-up B runs against its shut discharge MV-FW1002: pump
  flow at the minimum flow, discharge 211 kg/cm2, no feedwater, the drum level falls 9 mm/s, DRUM LEVEL L.L. MFT at 40 s. WITH the
  line-up (MV-FW1002 open) B carries 512 T/H, the drum holds at +12 mm, 148.8 MW, no MFT.
- Turbine oil: MOP-A stopped: with the line-up the EOP starts at 2 s (EOP AUTO); without it no oil pump starts. MOP-B / COP-B do not
  start on a STOP command (their auto start is the running pump's discharge LOW while it runs, CPL A005; a STOP is not that).
