# Phase 11 AOI: APH seal leak flow as a port (2026-11-29)

- What: `src/analog/engine/boiler.js` anAphStep now writes `U.aphLkT` = the PA + SA seal leak in T/H (the same `anAphLeak` value the APH gas outlet mix already uses). No behaviour change: nothing in the plant reads it.
- Why: the O2 analyzers of ABC-002 (AICFG112) read the furnace gas. The seal leak bypasses the furnace and joins the gas after it. The sweep O2 balance (`tools/accept/part1.cjs` O2bal, owned by the phase thread) must use the furnace air = fan air less this leak.
- Check (headless, 150 MW start, 120 s): fan air 617 T/H, leak 50.5 T/H, coal 88.6 T/H. `AN.fgO2dry(coal, 617)` = 4.51 %, `AN.fgO2dry(coal, 617 - 50.5)` = 3.02 %, analyzer `U.o2v` = 3.02 %.
- Source: the leak law AN_APK (design + fault), already in boiler.js. No new constant.
