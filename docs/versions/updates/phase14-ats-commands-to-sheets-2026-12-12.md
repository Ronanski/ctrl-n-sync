# Row 78 slice 2: the DCS and CRT commands of the ATS reach the TCE / TCA sheets (YUI 2026-12-12)

| Target | Before | Now | Still open |
|---|---|---|---|
| The ATS sheets follow the start-up | every sheet step latch 0 after a real Hot start to 45 MW (tcs.js step 6) | sheet STEP 0 COMPLETED, STEP 1 EXECUTING | STEP 1 waits on CRI 1.2 / 1.34 / 1.35 of the sheets (not in tcs.js) |

What changed (one source each, the command the operator or the ATS gives):
- The Turbine Modbus DCS commands into the sheets: CON:TCT090.n (TCT090 DO n): 3 ATS AUTO / 4 ATS OFF -> TCA501, 5 ~ 13 STEP 0 ~ 8 push
  button -> TCA520 ~ TCA528, held 3 s (HMI_DO HOLD 3000 ms). Pressed where tcs.js takes the command (ATS AUTO on / off, a step accepted).
- The CRT TARGET SPEED of TCE161 (CLOSE VALVES / RUB CHECK / LOW / MED / RATED = IMC / IMN / IML / IMM / IMR) and the TARGET ACCELERATION of
  TCE160 (SLOW / MED / FAST = IMS / IMM / IMF), each with its CRT AVAILABLE (IYS).
- Only the sheets that do not drive the plant read them: the plant does not change (Hot stage 3 reaches 45 MW at m86, as before).

Tested: Hot stage 3 from the hot chain save (tests/scenarios/phase12-cold/3-roll-sync-load.cjs), sheet latches read before and after.
Not tested: Cold and Warm chains.
