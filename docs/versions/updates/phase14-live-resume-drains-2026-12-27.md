# Live heat-up resume: bottom drains as the save left them (YUI, 2026-12-27)

Cold to sync by mouse, piece 2b (from the 22 kg/cm2 save of piece 2 try 5) first start: the save had the drum bottom drains
(V-BD1021 field valves to the blowdown tank T-1051, K1AU3-PD-019) at 25 %, opened by the operator for the swell just before the save.
The test operator started the resume with its own drain memory at 0 %, so it never closed them: drum +23 -> -182 mm in 4 plant min with
the start-up valve LICBR1001B at 100 %. Operator (tool) fault, not an app fault; the run was stopped.

Fix (tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs): on FROM=heatup the operator first reads the drain opening the drain page
shows (AN.lhdPct(), hx-sys-ms.js). Re-run from the same save: drains closed at plant 231.1 min, drum back to +50 mm by 234 min.
Test-tool change only: no logic, tag, alarm or link change (no MOC record).

## Second operator gap: no pressure hold before the bypass (piece 2b try 3)

With the drains right, the run went on with the MS blow-off PICMS1002 shut (MAN 0, as the 22 kg/cm2 save left it): the drum rose
24 -> 87 kg/cm2 in 52 plant min, and at plant 308 ~ 309 min the level fell to -263 mm, DRUM LEVEL L.L. (DITL-26A row 16), and the
machine guard stopped the run on the PA fan trip (DITL-26A). Operator (tool) gap: the Cold mouse heat-up had no 35 kg/cm2 hold.
Fix: the mouse operator does what the headless Cold stage 1 (1-heat-to-coal-permit.cjs) and OPERATOR_GUIDE 1.4 / 2.1 already do:
oil rise slows to 0 at 35 kg/cm2, blow-off opened by hand 2 %/min above 34.5 and closed below 33.5 (HOLD_PD=35 on a resume; a Cold
start holds at 35). Test-tool change only.

## Mouse operator vs the headless Cold stages and OPERATOR_GUIDE, 22 kg/cm2 to sync

The live pieces after 2b run the same stage scripts (2-coal-vacuum-bypass.cjs, 3-roll-sync-load.cjs) with base.cjs in LIVE mode, so their
steps are the same steps by mouse. Checked step by step against OPERATOR_GUIDE 2.1 ~ 4.8: blow-off hold, coal feeder A at the coal permit,
HP bypass spray block AUTO, aux steam, gland, SJAE, start-up ejector, make-up bypass, CEP restart, HP / LP bypass, RH blow-off, lube oil
TICLO1002, MV-MS1392 / 1391, ATS roll / sync / load, burner retract at 750 C (stage 4), O2 by PA / SA. The places where an operator
took a valve as a fixed number instead of reading it from the save:
- stage 2: the four oil valves started at a fixed 45 % (the heat-up leaves them at 10 ~ 27 %): now read from FICDO1043A;
- stage 3: the RH blow-off PICHR1391 started at a fixed 85 % (stage 2 leaves it at 20 %): now read from the faceplate.
The drains (stage 2 / 3 close them by an explicit press), the blow-off PICMS1002 (read), the coal master FICCL1061A (read) and the drum
valves (read) were already right. Kept as found: stage 2 holds the drum at max(40, start pressure) until the bypass, the guide says 35;
from a 35 kg/cm2 save it rises to 40 with the blow-off before the bypass (no trip path), noted, not changed.
