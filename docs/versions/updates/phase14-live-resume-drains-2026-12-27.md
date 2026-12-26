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
