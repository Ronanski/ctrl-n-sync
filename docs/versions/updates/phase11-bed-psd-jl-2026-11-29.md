# Phase 11: the solids law per size class of the equilibrium bed (kKL 9.2 out of the plant law)

2026-11-29 PHT, phase thread. Blocker (a) of `docs/PHASES.md` row 11.

## Binago
- `src/analog/engine/cfb.js`:
  - `AN_BB.jl` (K 0.23, H 34.9 m, U0 4.92 m/s);
  - `AN_PSD` + `anBedPsd()`: the equilibrium bed by size, Kunii & Levenspiel population balance, 160 classes 5 um ~ 12 mm;
  - `anBbPhiV`: Johnsson & Leckner per class, phi = f(U) / f(U0).
- Sources of the population balance:
  - feed: coal ash 6.82 % x 89 T/H (K1AU3-D2-0-017 RA 2.04) at the crushed coal size, d50 1.1 mm, d99 7.5 mm (K1AU3-D2-0-102 p2, FHI P2S7 Tab 3); limestone 12 T/H x 0.59 at d50 0.4 mm (FHI Tab 3);
  - cyclone Lapple cut 31.6 um (K1AU3-C-0-007, C-0-002);
  - bottom ash 20 % (L5-1);
  - attrition shrink solved for the 194.2 t loop (FHI Fig 9).
- NOT IN DOCS (written in the code):
  - coal ash size after burnout;
  - limestone spread;
  - particle density 2650;
  - dense bed voidage 0.55 (textbook);
  - sand make-up.
- kKL 9.2 is now read only by the settle blend `AN.jlW` (`tools/steady150/init/jl-blend.js`). Test `tests/lanes/model/jl-law.cjs`: nothing in src writes AN.jlW, and it is unset after load, after the 150 MW start and after Cold.
- `src/data/st150.txt`: re-settled on the new law (45 plant min, blend 30 min).

## Sinubok
- d ln phi / d ln U at MCR:
  - one size (0.20 mm): 2.69;
  - this bed: 10.9 (10.5 ~ 13.6 over every doc band and NOT IN DOCS choice).
  - The linear model of the 150 MW loop, with the air path as drawn (PA from the coal flow, ABC-002 LAG 30 s), needs >= 4.5.
- 150 MW hold, headless, 80 plant min, J&L blended in over the first 30 min:
  - one size: Pd swing grows to +-1.4 kg/cm2 at 80 min;
  - this bed: Pd 142.88 ~ 142.90 from 30 to 80 min, MW 151.0, bed 882.5 C.
- Rule 0 guards: no-fit, no-snapshot, one-path and u-const pass.

## Hindi sinubok / bukas
- Open (c): the computed bed is coarse (d50 1.45 mm) against FHI P2S4 p9 "bed 100-300 um". A finer coal ash keeps E 11.9 ~ 13.6.
- The 45-150 MW design-curve sweep runs after the merge, as its own report.

Notes: `/mnt/project-files/phase11/blocker-a-bed-law-2026-11-29.md`.
