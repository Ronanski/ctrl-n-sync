# Phase 14: condenser Ts lag derived (2026-12-12)

ACCEPTANCE Part 2 "Values na walang design source": `src/analog/engine/unit.js` AN_CD.tau 30 s (NO-SOURCE) is deleted.

- With seawater: the condensing temperature follows the tube water, replaced in its transit time L / V. L = 12.32 m between the tube sheets (D1-039 R1, read in mei-condenser-vendor-reads-2026-11-28.md), 1 pass, V = 2.4 m/s x flow / 31,500 t/h (the velocity the tube law already uses). That gives 5.1 s at the design flow, longer at a lower flow. The titanium wall (0.5 mm, 22.5 t) follows in about 0.3 s, inside that.
- With no seawater: the steam heats the still tube-side water (76.28 m3, D1-039) and the tubes: dTs/dt = Q / 324 MJ/K, up to 100 C. Before, it jumped toward 100 C with the 30 s lag.
- Checked: condenser-hb (8 HB cases), vacuum-mw, turbine-hb, bypass-valves, turbine-scenarios all pass.
