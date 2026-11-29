# Phase 11: re-settle on main d41ff35 + O2 trim REMOTE + reheat storage in the heat rate (2026-11-29)

## Binago
- `src/data/st150.txt`: 150 MW start re-settled 30 min on main d41ff35 (PR 771, 775, 776, 777, 774 in). End: Pms 126.58, Pd 142.9, MS 459.6 T/H, steady over the last 10 min.
- `tools/accept/part1.cjs`: (1) MARIA: the O2 trim AICFG112 is put in REMOTE once at the start of every leg (ABC-002 AMT #11 = the SV switch; REMOTE takes SI0053, LOCAL the faceplate SV). (2) MEI: sample `s.rhS` = reheat system stored steam [C T/H s per kg/cm2 (turbine.js tbCrh, design volumes), hot reheat kg/cm2 g, h HRH - h FW].
- `tools/model/sweep-judge.cjs`: MEI: heat rate row counts `s.Qrh`, the heat of the steam the reheat system gives out on a ramp (works in IP / LP with no new boiler heat). Physics accounting, not a tolerance change; it LOWERS the row's in-band count (175 -> 168), kept because it is the correct balance.

## Sinubok
- Save points 120/90/60/45 MW remade from the new st150; 4 legs, 290 samples.
- Result: **10 / 22 PASS** (same count as the 774 re-judge). Better: coal 128 -> 136 in band, cold reheat flow 275 -> 282, final feedwater flow 279 -> 285 (PASS). Worse: air heater gas in 91 -> 69, SH spray 37 -> 30, heat rate 187 -> 168, O2 141 -> 135.
- Report: `/mnt/project-files/phase11/sweep-main-d41ff35-2026-11-29.md`; save points `/mnt/project-files/phase11/savepoints/main-d41ff35/`.

## Hindi sinubok
- PR 778 (AOI post-combustion) and 779 (KANA SH outlet node) are not in this st150; they go in the next batch re-settle.

## Susunod
- Batch re-settle after 778 + 779 (+ AOI seal-pot lump). Blocker (a) bed law stays open (kKL 9.2, RULE 0 tag).
