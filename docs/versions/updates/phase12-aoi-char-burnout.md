# Phase 12 AOI: char burnout follows the furnace O2 and the gas velocity (2026-12-03)

## What changed
- `src/analog/engine/cfb.js` anCharTau: the char burnout time (diffusion law, Basu ch. 4) now uses
  1. the furnace log-mean O2 (20.9 % at the grid to the exit O2, plug flow; Levenspiel) instead of the exit O2 alone;
  2. the gas-velocity Sherwood number Sh = 2 emf + 0.69 (Re / emf)^0.5 Sc^(1/3) (La Nauze and Jung, in Basu ch. 4) instead of Sh 2
     (still gas). U = AN_BB.jl.U0 x uRel of the previous scan; emf 0.45 and flue gas mu 4.4e-5 Pa s are textbook values.
- `src/analog/engine/unit.js`: keeps uRel for the next scan (U.uRelC).
- `src/data/st150.txt`: re-settled 30 min (`node tools/steady150/settle.cjs 30 char-store`). The old start held 1.87 t of char from
  the old time; with the new time it burnt in seconds (MFT at the first sweep). New steady store 0.23 t.
- `tools/steady150/init/char-store.js`: clears the store so the engine starts it at its own steady value.

## Why
At 90 MW the pressure swing of the hold grew on main (Pms 126.7-127.2 at the start, 124.3-129.6 after 60 min). The exit O2 made the
char slow down a lot on a small O2 dip (more lag); a fixed Sh 2 gave no fast answer of the fire to the air. With both forms the 90 MW
hold swing dies out (124.0-129.5 at the start, 125.9-127.1 at 50 min). No gain and no per-load number changed.

## Test
Full design-curve sweep (tools/accept/sweep-legs.cjs make): **17 PASS / 5 FAIL, no trip** (main 13 / 9, no trip).
Still failing: furnace flue gas outlet temperature, SH spray, coal, air heater gas in, final feedwater flow.
Guards: no-fit, u-const, one-path, no-snapshot pass.

## Open
Char share of the bed is now ~0.1 % (textbooks 0.5-3 %): the kinetic resistance of the char is not in the model (no char reactivity in the docs, NO-SOURCE).
