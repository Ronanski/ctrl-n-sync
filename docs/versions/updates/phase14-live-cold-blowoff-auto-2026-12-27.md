# Live Cold heat-up: MS blow-off in AUTO at the 35 kg/cm2 hold (YUI, 2026-12-27)

Cold to sync by mouse, piece 2b try 4 (from the 22 kg/cm2 save): the drum was held at 35 kg/cm2 by the MS blow-off PICMS1002 by hand,
2 %/min, as the headless Cold stage 1 does. A live pass is about 5 plant minutes, so each hand step was ~10 %: the drum swung 29 ~ 51
kg/cm2, and the oil rule (rise slows to 0 at the hold) left the bed at 566 C after 200 plant minutes, short of the coal permit (700 C).

Fix (tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs, test operator only): the blow-off goes to AUTO with SV 35 once the drum is
at the hold, as OPERATOR_GUIDE 2.1 writes ("ABC-013 PICMS1002 (MS blow-off) A, SV 35 kg/cm2"). The oil rise slows only on the way up
(30 ~ 35 kg/cm2); at the hold the oil goes on rising by the rate rule to heat the bed, and slows again only if the blow-off is past 95 %.
No logic, tag, alarm or link change (no MOC record).

## Piece 3 try 1: bypass-in swell, drain too slow in LIVE

Piece 2b passed with this hold (coal permit at plant 289 min, bed 710 C, drum -145 ~ +3 mm). Piece 3 (2-coal-vacuum-bypass.cjs from that
save) reached the roll pressure 60 kg/cm2 with no machine stop, but when the HP bypass went in (plant ~369 ~ 374 min, pressure 53 -> 47)
the drum swelled to +167 mm, above +150 for at most one 5-minute sample. The stages' drain rule adds 1 % a pass, and the live field drain
steps CLOSE / 10 / 25 / 50 %, so the 10 % step came ten passes late (377.5 min). Stages 2 / 3 / 4 now take the first 10 % step at once in
LIVE (as the light-off in w1). Piece 3 repeated from the coal permit save (the nearest one).
