# Cold roll stall: the main steam stop MOV was never opened by the test operator (YUI, 2026-12-25)

## What the operator saw
From the Cold pre-roll save (60 kg/cm2), the ATS rolled the turbine, the rub check went to ~190 rpm and coasted, and then the
ACCELERATION step (target 1800 rpm) never raised the speed: it fell to ~40 rpm and later SPEED HOLD came on (TCE164 / TCA768).

## Cause (traced on the sheets, not guessed)
- Target chain is right: TCE161 / TCE162 select 1800 rpm; TCE163 TARGET SPEED (HEAT SOAK) gives 400 rpm (CV hold speed); TCE167 takes it.
- TCE207 FLOW CONTROL(2), HEAT SOAK CONTROL macro A007 (LME242): with HEAT SOAK CONTROL on (NOT002 = 0) the RL B009 follows the
  FLOW DEMAND, so ICV = HSG B018 = max(DEMAND - B009, ...) goes to ~0 and CV = B009 + CV OPENING BIAS (SG C008 20 %). The speed is
  handed from the ICVs (rub check, reheat steam) to the HP CVs. That is the drawing (331DM09784 p.141).
- At the stall: CV share 0.49, ICV 0, HP work Whp 0, main steam through the CVs 0.03 T/H. The main steam stop MOV share U.msG was
  0.0003: MV-MS1391 was shut, only the warming bypass MV-MS1392 was open. So the CVs had no steam behind them.
- The Cold stage 3 operator presses MV-MS1391 OPEN at minute 11 (DITL-38). Log: `MV-MS1391 4 false`. WORLD.dpress refuses a press
  while WORLD.live is false (src/world/dock-eng.js live()), and the scan job clears WORLD.live whenever the world is idle between
  two H.run of the headless test (src/world/world.js scanJob). The headless `ditl` helper of base.cjs did not set WORLD.live (press()
  does). A test bug, not an app bug: on the page the world runs and the faceplate press is taken.
- SPEED HOLD comes after the stall (TCA768 ffr006 = 0 at minute 270, on later): an effect, not the cause. The roll pressure 60
  (PR 919) is not the cause either: the same stage at 60 kg/cm2 rolls once the MOV opens.

## Change
- tests/scenarios/phase12-cold/base.cjs `ditl`: sets WORLD.live before the REMOTE selection and the push button (as `press`).
- Stages 3 and 4: stop the run at minute 13 if MV-MS1391 is not FULL OPENED (it stalled silently for 2 h before).
- Stage 3 `ROLL_TEST=1` mode and tests/scenarios/phase14-roll-1800.cjs: from a pre-roll save, rub check to 1800 rpm within 120 plant
  minutes of the roll, no trip; one case per save. Long run, not a Checks job.
No app code, logic, tag or link changed (no MOC record).

## Results (save points used)
- Cold 60 kg/cm2, /mnt/project-files/phase14/live-rehearsal-2026-12-23/first-coal-to-roll-pressure/save-hp-warming-m180-before-roll.json:
  MV-MS1391 opened at minute 11, roll at minute 26, rub check 152 rpm and coast, 400 rpm at minute 80, 1800 rpm at minute 100
  (74 plant minutes after the roll), no trip.
- Warm, /mnt/project-files/phase14/preroll/warm-preroll-80-2026-12-24.json (KANA, after PR 919): `PASS roll test at 120.8 kg/cm2
  (warm): rub check -> 1946 rpm, 29 min after the roll`. The save is named for the Warm roll pressure 80 but the main steam was
  120.8 kg/cm2 at the roll.
- Hot 109, /mnt/project-files/phase14/preroll/hot-preroll-109-2026-12-24.json (KANA, after PR 919): `PASS roll test at 108.7 kg/cm2
  (hot): rub check -> 2005 rpm, 27 min after the roll`.
- Hot 122, /mnt/project-files/phase14/hot-preroll-2026-12-12.json (old save, before the 12-20 Warm / Hot chain fixes): `FAIL no roll in
  90 min`. Not a roll fault: the turbine trip of that save stays latched, TURBINE RESET answers "Trip still held by: TURBINE TRIP OIL
  PRESS. VERY LOW TRIP, HP TURBINE EXHAUST STEAM TEMP. VERY HIGH TRIP" (the trip logic holding as drawn), so the ATS never starts. The
  save is retired as a roll start; the Hot case of the test is the 109 kg/cm2 save.

## Every press the app refused (coordinator 2026-12-25: make the guard general)
- base.cjs now records every WORLD.dpress / WORLD.dset that returns false (headless and live) and the next H.run stops the run with
  `PRESS REFUSED by the app: ...`. A refusal is never a drawing permissive (a permissive acts inside the logic on the pressed signal);
  it means the press did not reach the app. The stage 2 aux / vacuum helper (`pb`) now sets WORLD.live first too.
- Refused presses found in the headless run logs of stages 1 ~ 6 (12-02 ~ 12-25, /tmp run logs of this thread and phase14/preroll):
  - MV-MS1391 OPEN (stage 3 / 4 minute 11): Cold 12-02 chain4 / chain5, run10, s3-run3, the 12-24 Cold s3h (this stall); Warm
    12-24 (KANA): no effect, the MOV was already open in the Warm save.
  - MV-MS1392 OPEN (warming bypass, minute 1): Cold chain / chain2 / chain3 / chain9, coldchk runs, Warm run3 / run4 / s4r, Hot run,
    the 12-04 45 MW s4: the MOV opened later by the minute-11 press or was already open.
  - MV-MU1001 OPEN (makeup bypass, stage 2): Cold / Warm / Hot chain and s2 logs: the hotwell guard pressed again later.
  - XV-CD1114 AUTO (stage 3, LP bypass spray block): p12run s3 / s3-run4 (before the press() of base.cjs set WORLD.live).
  - aux steam MOV / vacuum (stage 2 `pb`, retried each minute): Cold chain / chain2 / coldchk s2 at minute 5.
- Which passed results are touched: the saves the work uses now all have the MOV open (U.msG = 1: cold-45mw-lineup-after-loaddown,
  hot-down-90mw, warm-preroll-80), and the 12-04 Cold PASS rolled with the old kinematic ATS (speed set by tcs.js, not by the steam),
  so a shut MV-MS1391 did not show there. The one result the refusal made wrong is the 12-24 Cold stall; the other refusals cost
  minutes (a press repeated later), not a wrong result.
