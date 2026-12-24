# Test operator: main steam pressure SV rises at most 0.5 above the pressure (KANA, 2026-12-24)

- Fault (found by AOI): the Cold / Warm / Hot chain operator (base.cjs mspGuard) raised the PIC-COBM SV to the goal (HB + line drop, 126.6 at 150 MW) at 2.1 kg/cm2 a minute with no cap against the pressure.
  - From the 150 MW save that still held SV 123, the coal went to 99.8 T/H. The feeder high limit timer (ABC-004A M.0137) forced FIC-CM MANUAL, and HIC-BM and PIC-COBM followed.
  - The pressure overshot to 129.7, then the load sagged to 136 MW and the pressure to 111.
- Fix: the rule part1.cjs already had (AOI, the SV at most 0.5 above the pressure PIC-COBM reads) now lives in one place, tools/model/msp-sv.cjs next(). base.cjs (Cold, Warm, Hot and the live driver, which all use it) and part1.cjs both call it. No second copy.
- Proof, save cold-150mw-lineup-clean-sw-2026-12-23 (SV 123), 8 min: the SV rose 123.0 -> 126.55 with the pressure following (123.0 -> 126.5). Coal stayed 90.3 ~ 91.8 T/H, all masters AUTO / REMOTE, drum -3 ~ +3 mm, 150 MW flat.
- Why the 33 min hold at 150 MW did not show it: in the stage 5 run the SV climbed during the load ramp from 86 MW, where the feeders had room. The hold save already carried SV 126.6, so there was no step at full load, where the coal sits near its high limit.
- The 0.5 is the test operator's step (TRAINER SETTING), not a plant value.
