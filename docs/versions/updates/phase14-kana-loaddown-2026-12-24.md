# Load-down 150 → 90 → 45 MW on FHI Fig 5, from the Hot 150 MW save (KANA, 2026-12-24)

## Changes (test operator and judges only; no plant model change, no limit changed)
- **tools/model/startup-curve.cjs:** the Fig 5 load-down rate is now taken per segment, from the times the figure prints:
  - 100 % at 0 h, 60 % at 0.85 h, 40 % at 2.0 h, 30 % at 2.45 h, 15 % at 4.0 h;
  - that gives 0.78 % a minute above 60 %, 0.29 from 60 to 40 %, 0.37 from 40 to 30 %, and 0.16 below 30 %;
  - before, one rate of 0.78 was used all the way to 45 MW. That walked the load 2.7 times faster than the figure below 60 %, so the pressure could not follow and the steps stalled (57.5 → 55.1 MW in 30 min).
- **tests/scenarios/phase12-cold/base.cjs:** new `holdModes()`. During a hold it reads, every minute, whether the masters and the main stations are in their hold mode:
  - PIC-COBM, HIC-BM, EIC-TM and LICBR1001 in AUTO;
  - FIC-CM, HS-COAL, FICFA1071, FICFA1081 and FICFW1007 in REMOTE;
  - a master in MANUAL is excused while BU-CMD M.2013 (ABC-001C) holds it there.
  - HS-COAL is excused with the masters: its force manual M.2020 (ABC-004A OR) takes "BOILER PRESSURE CONTROL IN MANUAL" (PIC-COBM.MAN), so the coal master goes MANUAL with the boiler master. Checked: M on PIC-COBM puts HS-COAL in MANUAL at once.
  - Stage 5 (150 MW hold) and stage 6 (90 and 45 MW holds) fail when a station is out of its hold mode. The check flags the earlier Hot 150 MW save, where the masters had dropped to MANUAL at minute 2, and passes the Warm save.
- **Stage 6:**
  - It can now resume on the way down to 90 MW (`d90`). The 2 h local piece from 150 MW ends inside the 90 MW hold.
  - It saves on the way down when the load crosses 120 and 60 MW.

## Result (build: main with PRs 927, 929 and 930; Hot 150 MW save remade with the masters on AUTO)
All pieces from the Hot 150 MW save, local 2 h pieces, each resumed from the newest save of the one before.
- **150 → 90 MW** with the masters on AUTO: no trip; MSP 125.2 ~ 126.6 (Fig 5: 127 at 60 % and above); drum -3 ~ +33 mm; MST 541 ~ 544 °C, RHT 537 ~ 540 °C.
- **90 MW, 30 min hold:** PASS, no station out of its mode; drum -4 ~ +4 mm; MSP 125.2 ~ 125.8; MST 541, RHT 531 ~ 535.
- **90 → 45 MW:** below 220 T/H the back-up command M.2013 takes HIC-BM and EIC-TM to MANUAL (and with them PIC-COBM and HS-COAL), as the drawing does. The test operator holds the pressure with HIC-BM and walks the TCS target down. No trip; drum -5 ~ +4 mm.
  - Slower than Fig 5 below 60 %: about 0.1 ~ 0.2 MW a minute against the figure's 0.43. The pressure lags the curve by 2 ~ 4 kg/cm2 because the bed answers a coal cut only after 10 ~ 15 min, and the step waits for the pressure. Not tuned.
  - MST falls to 502 ~ 509 °C and RHT to 489 ~ 497 °C at 45 ~ 50 MW (furnace side, AOI's furnace set).
- **45 MW, 30 min hold:** no trip; MSP 101.1 ~ 105.1 (Fig 5: 100 at 30 %); drum 0 ~ 2 mm.
