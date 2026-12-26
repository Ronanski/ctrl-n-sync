# Live heat-up resume: bottom drains as the save left them (YUI, 2026-12-27)

Cold to sync by mouse, piece 2b (from the 22 kg/cm2 save of piece 2 try 5) first start: the save had the drum bottom drains
(V-BD1021 field valves to the blowdown tank T-1051, K1AU3-PD-019) at 25 %, opened by the operator for the swell just before the save.
The test operator started the resume with its own drain memory at 0 %, so it never closed them: drum +23 -> -182 mm in 4 plant min with
the start-up valve LICBR1001B at 100 %. Operator (tool) fault, not an app fault; the run was stopped.

Fix (tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs): on FROM=heatup the operator first reads the drain opening the drain page
shows (AN.lhdPct(), hx-sys-ms.js). Re-run from the same save: drains closed at plant 231.1 min, drum back to +50 mm by 234 min.
Test-tool change only: no logic, tag, alarm or link change (no MOC record).
