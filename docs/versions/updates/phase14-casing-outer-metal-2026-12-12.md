# Row 78 slice 3: turbine casing outer wall metal, TCS hardware NORMAL contacts (YUI 2026-12-12)

| Target | Before | Now | Still open |
|---|---|---|---|
| CRI 1.34 HP FIRST STAGE TEMP. DIFF. OK | 0: TE-ST1001-2 outer wall had no value (inner 477 C, outer 0) | 1 after ANN RESET (inner 477, outer 475 C at Hot 45 MW) | |
| CRI 1.35 REHEAT BOWL TEMP. DIFF. OK | 0: TE-ST1005 outer had no value | 1 (inner 481, outer 480 C) | |
| CRI 1.2 TCS NORMAL | 0: EHG CPU (A) / (B) NORMAL and Modbus DI P.S. NORMAL (TCT040) read 0 | those three = 1 | CV (A) / (B) position abnormal: the sheet demand (TCE212) is -5 % while tcs.js moves the CV to 23 %. The sheets must drive the valves (one path) |

What changed:
- **Outer wall metal (src/analog/engine/tcs.js).** `c.Thpo` and `c.Trho` follow the inner wall by conduction, with tau = 4 t^2 / (pi^2 alpha).
  - No document gives the wall thickness t. It is sized from the hoop stress of the design pressure (ASME VIII-1 UG-27).
  - The radius is scaled off section 310PK03-994.
  - The pressure is the first-stage pressure (turbine.js) for the HP first stage and the hot reheat design 45 kg/cm2 g for the reheat bowl.
  - S is 50 MPa, the low end of the textbook Cr-Mo / CrMoV range. This gives the thickest wall and the slowest outer wall.
  - The derivation is in `tools/accept/derive/casing-wall.py`. Over the whole S range of 50 to 120 MPa, the difference at the FHI 110 C/h ramp is 8 to 61 C, under the TCA531 limit of 122 C.
- **TCS inputs (src/digital/tce-io.js).** TCA961-25 (TE-ST1001-2) and TCA960-27 (TE-ST1005) now read them. `docs/phase8/open.json` drops Modbus 30043 and 30051.
- **NORMAL contacts (src/analog/engine/tcs-sheets.js).** The TCT040 NORMAL contacts stand at 1, the same as the PI/O ERR = 0 rule: the app has no hardware fault.

Tested:
- Hot stage 3 from the hot chain save reaches 45 MW at m86, as before. The sheet criteria were read with and without ANN RESET.
- phase8-gate, tcs-io, tce links, acceptance, no-source and ats-parity (150 MW: 20 of 21 the same) pass.

Not tested: Cold and Warm chains.
