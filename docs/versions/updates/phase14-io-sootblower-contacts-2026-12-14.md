# I/O: sootblower lance contacts and bypass valve positions (2026-12-14)

**Ano ang binago**
- `src/world/field/boiler.js`: ang field signal ng bawat sootblower lance N-1011 ~ N-1038 (STN102 I/O list): ZSE = nasa dulo ang lance (full stroke), MIF = umaandar pasulong, MIR = pabalik. Galing sa lance travel ng DITL-80G copy (world.js sbLance), parehong rule ng MIF-N1011 at ng DITL-80L limit rows (plantsw.js sbZs). Walang logic row na bumabasa nito (CRT / HMI).
- `src/world/field/bop.js`: ZT-FW1391 (AI0769) at ZT-MS1392 (AI0548) = position ng DITL-38 copy ng valve (#MV-FW1391 / #MV-MS1392), tulad ng ibang motor valve.
- `tools/trace/trace.cjs`: ang punto na nasa drawing text pero walang row, at may field signal row, ay "MODEL / HMI ONLY" (may source) at hindi na "ON DRAWING, NOT ON A ROW".
- `tools/trace/baseline.json`: io.onDrawing 127 -> 30, io.value 2306 -> 2388.

**Sinubok:** `tests/lanes/qa/trace-gate.cjs` (150 MW start, 2 min): PASS, 26 counts held. Guards one-path / no-source / no-fit PASS.

**Natitira (30):** 25 sootblower MIT trip (walang motor fault ng lance sa model), MIA-CL1061-A1, INV-M1311, SC-LO1756, PCV-AS1020-1 / 2.

## Sootblower trip contacts MIT-N1013 ~ N1037 (team decision A)

- DITL-80Q ay gumuhit ng TRIP row ng N-1011, N-1012 at N-1038 lang, at ang OR output nito ay "N-1011~38, AIR PREHEATER S/B NOT TRIP". Ibig sabihin, implied ang mga row ng N-1013 ~ N-1037. Kumpleto ang 28 MIT sa I/O list.
- `src/world/field/ditl.js`: 25 field state ng SB panel (normal 0, kayang i-trip ng trainer) na sinusulat sa kanilang I/O point (I.056E ~ I.072E). Ang OR ng DITL-80Q sa app ay bumabasa pa rin ng tatlong nakaguhit na row.
- Ang mga address ay nakasulat na sa src ng mga row ng lance (field-rows check).
- Trace: io.onDrawing 30 -> 5, io.value 2388 -> 2413. trace-gate, field-rows, field-loader at field-state: PASS.

## AO address sa input ng AO block (trace)

- `tools/trace/trace.cjs`: ang address na binind ng reader sa input ng AO block (S.tagN "by AO") ay pangalan ng wire na iyon, kahit 9 ang layo (ang block mismo, hindi text gap). Eksaktong 4 na punto ang nagbago: INV-M1311 (ABC-005), SC-LO1756 (ABC-008), PCV-AS1020-1 / -2 (ABC-030, PICAS1005) -> LINKED.
- Baseline: io.onDrawing 5 -> 1, io.linked 1887 -> 1891, io.value 2413 -> 2417. trace-gate PASS.
- Natitira 1: MIA-CL1061-A1 (coal feeder A totalized pulse).

## Debris filter COMMON FAIL at coal feeder A totalizer

- `src/world/field/ditl.js`: DIT-DF1001 (I.009A) at DIT-DF1002 (I.041A) COMMON FAIL ng debris filter panel ng DITL-39 = field state (normal 0, kayang i-fault ng trainer), tulad ng SB panel trips.
- `tools/trace/trace.cjs`: ang input point na sinusulat ng plant model (unit.js T[tag]) ay may source kahit nakasulat ang tag sa sheet text. MIA-CL1061-A1 (AI0688) ay kapareho na ng B1 / C1. May comment sa unit.js na nagsasabi ng tatlong tag.
- Trace: on drawing 1 -> 0, on sheet no source 4 -> 2, linked 1891 -> 1893. trace-gate, field-loader, field-state, field-contact: PASS.
- Natitira 2: LT-BH1750 (DITL-BA60 row 20, AI sa digital row), O.0203 MOR-L1092 (DITL-BA66 output 01, hindi naikabit ng reader).

## Output address sa drawing na hindi pantay ang agwat ng row (trace)

- `tools/trace/trace.cjs`: ang address sa output side na walang row sa loob ng 5 ay kinakabit sa pinakamalapit na OUTPUT row sa loob ng 8. DITL-BA66: O.0203 MOR-L1092 (y 223) sa tabi ng output 01 (y 221), row 5 sa 217, row 4 sa 230. Isang punto lang ang nagbago (O.0203 -> LINKED).
- Baseline: io.noSource 2 -> 1, io.linked 1893 -> 1894, io.value 2419 -> 2420. trace-gate PASS.
- Natitira 1: LT-BH1750 AI0386 sa DITL-BA60 row 21: ANALOG INPUT na dinadaan sa digital row papunta sa output 21 (display); ang value ay galing sa model (field/alarm.js U.bhSilo).
