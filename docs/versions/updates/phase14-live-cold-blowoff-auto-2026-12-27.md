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

## Piece 3 try 2 and the move to the roll

Try 2 reached the roll pressure (60 kg/cm2, c-D.json) with no machine stop and 0 JS steps; the drum peaked +158 mm at plant 353.4 min
(9 mm at 349.9, 111 mm at 355.1: above +150 under 2 min), when the HP bypass went in. The bypass PICMS1006 showed 96.7 % one plant minute
after AUTO with PV 47.5 / SV 54.3 and the pressure fell 54 -> 47.5 kg/cm2. Not reproduced: from c-D, MAN 0 then AUTO (headless and live
by mouse) is bumpless, 2.4 -> 27 % in 80 s. The cause of the 96.7 % stays open. Stage 2 now keeps a blow-off that a save left in AUTO in
AUTO (SV = P0) instead of starting it by hand from 100 % (not yet run). Stage 3 ROLL_TEST=3600 saves c-3600.json at rated speed for the
live breaker-open button checks.

## HP bypass 97 % at AUTO: cause and operator fix

Cause: the save left PICMS1006 MANUAL 0 with SV 127. The live operator pressed A (bumpless, MV 0), then stepped the SV down to the MSP
54 at once: the positional P part (P 33.3 % -> kp 3, face-defaults ABC-050) gave kp x 73 kg/cm2, the output went to 97 % within one plant
minute (dMVH 20 %/s), the pressure fell 54 -> 47.5 and the drum swelled to +158 mm. No override, and the SV does not follow the PV in
MANUAL (the engine has no PV tracking). PR-OPE-5002 7150 / OPERATOR_GUIDE 3.1 ask SV = PV before A, but the app's SV is for AUTO only
(hmi.js, user rule 2026-10-15; checked by mouse: the SV box does not open in MANUAL). Not changed (user rule).
Operator fix (2-coal-vacuum-bypass.cjs): A with the SV still high (bypass shut), then the SV down 5 kg/cm2 every 30 s to the MSP; the
integral (Ti 100 s) takes each step back while the SV is above the PV. Headless replay from the coal permit save: SV down in steps
(PICMS1006 44.3 / 52.3 / 7.0 % AUTO), bypass in at 47 kg/cm2, roll pressure 60 reached, drum -14 ~ +117 mm in the samples.
