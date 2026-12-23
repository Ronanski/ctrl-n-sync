# 90 MW main steam pressure set point: where it comes from (AOI, 2026-12-23 ~11:30 PM PHT)
- PIC-COBM SV in the saves (probe of the app's own saves, build of main 75947c44):
  - st150: 126.58 kg/cm2g = rule 9 (HB 126 ata at the MSVs - 1.0332 + main steam line drop), set by the part1 operator.
  - Cold-chain saves (cold-150mw-lineup-*, cold-90mw-lineup-after-150 and every leg made from them): 123.00.
- The 123.0 is the Cold test operator's "PIC-COBM A SV 123" (OPERATOR_GUIDE 5.8). It has no design source. The part1 operator only slid the SV DOWN (ramp45 / slide45), so legs from Cold-chain saves held 123.0 at 150 and 90 MW.
- HB PPE-14-0725: 126 ata at the MSVs from 100 % down to 60 %. At 90 MW the drop is 0.59, so the goal is 125.56 kg/cm2g.
- Fix (tools/accept/part1.cjs): the operator moves the SV to the rule 9 goal from below too, at 2.1 kg/cm2/min (the same derived rate as falling; no rising rate is in the docs). It does this in hold150 and at the start of settle90.
- Rerun: app now (bN), from f90B end (oxygen trim AUTO / REMOTE), settled minute 45, same settle rule. Before = f90B (SV 123.0), after = SV 125.56:
  - Pms at the turbine: 123.45 → 126.00 ata (PASS 126 ±1.5)
  - SH outlet: 123.01 → 125.56 kg/cm2g
  - MS at the turbine: 535.5 → 534.4 C. SH outlet: 536.1 → 535.0 (FAIL by 1 C)
  - HRH: 526.0 → 526.9; RH outlet 527.0 → 527.9
  - Heat rate: 2106.7 → 2107.9 (FAIL 2079 ±1 %). The higher pressure did not help, because the lower MS temperature cancels it.
  - Bed 911.9 → 909.5; exit 775.0 → 775.2; coal 57.61 → 57.54; efficiency 91.68 → 91.72
  - Bed weight 176.7 → 184.4 t (sand ran: DP 1496 START)
- Conclusion: the pressure was set wrong, and it is corrected. Main steam pressure is NOT what carries the heat rate. The gap is the steam temperatures: HRH 527 vs 538 and MS 534 vs 538. Those come from the gas side, the same furnace / solids term as the bed size item.

## 2026-12-24: rising SV step (trip found at 150 MW)
- A leg from a Cold-chain 150 MW save (SV 123.0) raised the PIC-COBM SV at 2.1 kg/cm2 a minute: coal went to the feeder high limit, ABC-004A M.0137 (TON 30 s of M.014F / 015F / 016F AND M.3405) forced FIC-CM MANUAL, HIC-BM (ABC-001C FIC-CM.REM = 0) and EIC-TM followed, the pressure overshot to 131 and the drum went LOW LOW: MFT at minute 9 (app now and trial build alike).
- Now, rising, the test operator keeps the SV at most 0.5 kg/cm2 (PMS_LEAD, a test operator step, TRAINER SETTING) above the pressure PIC-COBM reads. The app now from the same save holds 150 MW with the SV at 126.58 (no trip, 23 min checked).
