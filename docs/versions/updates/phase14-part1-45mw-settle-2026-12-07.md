# Phase 14 prep: Part 1 at 45 MW after a 3 h settle (2026-12-07 PHT)

Same Part 1 run with 180 min settle after each load step (`tools/accept/results/part1-2026-12-07-settle180.md`). At 45 MW the plant
still gives back stored heat after 3 h (refractory / metal, cfb.js anStoredE: ~2.1 MW in the window), so it is not fully steady.
- bed 777.6 C vs the calculated 720 ~ 770 (7.6 C over, stable within the window);
- efficiency 90.88 % raw, 89.5 % on the steady equivalent (the sweep's stored-heat rule);
- coal 31.38 T/H raw, ~31.9 steady equivalent vs the calculated 32.3;
- limestone 2.78 T/H vs the calculated 4.3 (SO2 control decides it);
- SH outlet pressure 97.82 = the PIC-COBM SV (HB 98.9 ata sliding) vs FHI Fig 11 100 (the same HB / FHI split as rule 9 at 150 MW);
- RH outlet at 90 MW 533.5 C, between the DCS set point 527 (S2-LN6) and Fig 6 541 (the sweep's rule).
No change to the ACCEPTANCE status from this run.
