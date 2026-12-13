# I/O: sootblower lance contacts and bypass valve positions (2026-12-14)

**Ano ang binago**
- `src/world/field/boiler.js`: ang field signal ng bawat sootblower lance N-1011 ~ N-1038 (STN102 I/O list): ZSE = nasa dulo ang lance (full stroke), MIF = umaandar pasulong, MIR = pabalik. Galing sa lance travel ng DITL-80G copy (world.js sbLance), parehong rule ng MIF-N1011 at ng DITL-80L limit rows (plantsw.js sbZs). Walang logic row na bumabasa nito (CRT / HMI).
- `src/world/field/bop.js`: ZT-FW1391 (AI0769) at ZT-MS1392 (AI0548) = position ng DITL-38 copy ng valve (#MV-FW1391 / #MV-MS1392), tulad ng ibang motor valve.
- `tools/trace/trace.cjs`: ang punto na nasa drawing text pero walang row, at may field signal row, ay "MODEL / HMI ONLY" (may source) at hindi na "ON DRAWING, NOT ON A ROW".
- `tools/trace/baseline.json`: io.onDrawing 127 -> 30, io.value 2306 -> 2388.

**Sinubok:** `tests/lanes/qa/trace-gate.cjs` (150 MW start, 2 min): PASS, 26 counts held. Guards one-path / no-source / no-fit PASS.

**Natitira (30):** 25 sootblower MIT trip (walang motor fault ng lance sa model), MIA-CL1061-A1, INV-M1311, SC-LO1756, PCV-AS1020-1 / 2.
