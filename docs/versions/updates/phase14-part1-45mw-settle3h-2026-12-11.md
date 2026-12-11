# Phase 14 Part 1: 45 MW measured after a 3 h settle (2026-12-11)

User choice (card): "Sukat matapos ang 3 h, HRH sa DCS". Part 1 run 150 → 90 → 45 MW with 180 min settle and a 30 min window at each load (`tools/accept/results/part1-2026-12-11-settle3h.md`).
- Coal flow row: pasado (31.87 / 56.54 / 89.48 T/H, -1.3 / +1.0 / 0.0 %).
- Still open at 45 MW: hot reheat 496.6 C (DCS SV 488, HB 505, ±5), bed 782.8 C (computed 720 ~ 770), limestone 1.95 T/H (computed 4.3), efficiency 91.37 % (computed 88.5).
- Electrical row = MAY: sync and load in Checks (gen-electrical.cjs); NO-SOURCE left in tcs-gen.js / elec.js listed (no document gives them).
