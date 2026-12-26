# Live Cold heat-up: MS blow-off in AUTO at the 35 kg/cm2 hold (YUI, 2026-12-27)

Cold to sync by mouse, piece 2b try 4 (from the 22 kg/cm2 save): the drum was held at 35 kg/cm2 by the MS blow-off PICMS1002 by hand,
2 %/min, as the headless Cold stage 1 does. A live pass is about 5 plant minutes, so each hand step was ~10 %: the drum swung 29 ~ 51
kg/cm2, and the oil rule (rise slows to 0 at the hold) left the bed at 566 C after 200 plant minutes, short of the coal permit (700 C).

Fix (tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs, test operator only): the blow-off goes to AUTO with SV 35 once the drum is
at the hold, as OPERATOR_GUIDE 2.1 writes ("ABC-013 PICMS1002 (MS blow-off) A, SV 35 kg/cm2"). The oil rise slows only on the way up
(30 ~ 35 kg/cm2); at the hold the oil goes on rising by the rate rule to heat the bed, and slows again only if the blow-off is past 95 %.
No logic, tag, alarm or link change (no MOC record).
