# Bottom ash cooler water circuits: one outlet temperature, from the design heat balance (KANA, 2026-12-23)

What changed (comment and source label only, no behaviour change):
- `src/analog/engine/model/cooling.js` (AN_BAC): the casing and shaft cooling water outlets share one temperature. Before, this
  was marked NO-SOURCE ("the shell / shaft split of the 3 kg/s is not in the spec"). Source now: Mass Balance K1AU3-MB-021 p.13
  gives each cooler casing 8 + shaft 12 T/H, both 34 -> 62 C (Raumaster P&I P1129465: 33 -> 60 C). Equal temperature rise means
  the heat splits as the water (40 / 60 %), so one outlet temperature for both circuits is the design.
- `src/world/world.js` sootblower lance speed 50.8 mm/s: cross-check added from the IK4M manual text (42.3 mm/s at 50 Hz, 4-pole;
  the plant is 60 Hz, 42.3 x 60 / 50 = 50.8). Same value, second source.
- No-source baseline 111 -> 110.

Also checked (no code change): aux steam TT-AS1001 falls below 350 C at 150 MW once PICAS1005 (cold reheat supply, SV 10.2) is
in AUTO: PCV-AS1010 (PICAS1004, SV 10.0) closes, the main steam pipe has no flow and cools at its heat loss (~0.4 C/min); the
header stays 348 ~ 351 C. TICAS1001 winds up, as drawn (ABC-033: the PID has no tracking input). Save point:
phase14/cold-150mw-lineup-held-2026-12-22, headless 8 min.

Tests: `node tools/check/no-source.cjs` PASS 110. No plant behaviour changed, so no scenario run.

## Standby pump trip check (same PR, KANA 2026-12-23 evening)

Save point: phase14/cold-150mw-lineup-held-2026-12-22, headless, one field trip of the running machine (ELECTRIC TROUBLE flag of its
sheet, as the Faults menu), 60 ~ 90 s each. With the on-load line-up of `tests/scenarios/phase12-cold/lineup150.cjs`:

| Running machine tripped | Standby start | Held |
| --- | --- | --- |
| BFWP A aux. lube oil pump A (DITL-22) | before: none, BFWP A tripped at 6 s on LUB. OIL PRESS. LOW, BFWP B started 7 s; after the fix: LOP B 1 s | yes, BFWP A stays |
| PAF lube oil pump A (DITL-24) | B 1 s | yes |
| Seawater booster pump A (DITL-30) | B 1 s | yes |
| Diesel oil pump A (DITL-31) | B 1 s | yes |
| Make-up water pump A (DITL-112) | B 1 s | yes |
| FA blower A (DITL-28A) | B 1 s | yes, 148.7 MW |
| Seawater pump A (DITL-29A) | before: B 1 s, but the booster pump A stopped (no SWP RUNNING in that scan, DITL-30 rows 17 ~ 19) and no booster took over; after the fix (two SWP running): C 1 s, booster stays | yes |
| CEP A, BFWP A, ACWP A, MOP-A (earlier today) | 1 / 2 / 1 / 2 s (EOP) | yes |

Fixed in the line-up (test operator):
- `stby`: the four BFWP auxiliary lube oil pumps to AUTO (M.1082 / 1092 / 1052 / 1062; all four AUTO in the 150 MW start).
- `two`: the seawater pumps run two at load (Sea Water Mass Balance K1AU3-MB-020: 2 x 18,900 m3/h = 37,800 m3/h normal; the 150 MW start
  runs two). The next stopped pump goes to MANUAL and START (the DCS START is taken only in MANUAL), the last one to AUTO. With two
  pumps the unit gives about 0.7 MW more (149.0 -> 149.7 MW, condenser).

Not a line-up gap:
- Control oil pump A: the TCS sheet TCE305 starts COP-B on COP-A discharge LOW while A runs, or on COP-A MOTOR ELECTRICAL TROUBLE. The
  model has no single-pump fault for the TCS pumps (only the black-out); a forced stop without that signal leaves B stopped and the
  turbine trips on control oil. Listed for the turbine owner, not changed here.
- No vacuum pumps (steam jet air ejectors) and no generator seal oil in this plant model; the gland steam exhauster is a single machine.

Warm and Hot saves (src/data/stwarm.txt, sthot.txt) and the 150 MW start: the same MOV sheets in MANUAL and the TCS standby pumps in
MANUAL; the BFWP lube oil pumps and the seawater pumps are already right there. The Warm / Hot chain runs the same on-load step of
base.cjs (above 40 MW with coal), so it gets the same line-up.

## TCS oil pump trip, seawater with two pumps, fan trips (same PR, KANA 2026-12-23 night)

Save point: phase14/cold-150mw-lineup-held-2026-12-22 with the on-load line-up, headless, 60 s after each fault.

New trainer faults (Faults menu, group Turbine and condenser): `tc.copA`, `tc.copB`, `tc.mopA`, `tc.mopB`, one TCS oil pump trips on its
motor protection. Source: the TCS I/O list gives each pump its own MOTOR ELECTRICAL TROUBLE contact (PI/O TCE040 di2 / di4, TCE042 di2 /
di4); TCE300 / TCE305 take it as EF of the pump (it stops) and as the AUTO START of the other pump. Before, only the black-out drove
these contacts (both pumps at once).

Control oil accumulator T-1935 (src/analog/engine/tcs.js, TCS_OIL.acc): 0.08 m3, N2 precharge 102 kg/cm2 (Hitachi TEQ p859, read
rin-actuators-2026-11-28.md). Isothermal gas; the header demand is at most one COP, 60 L/min (310PB64-455; one pump holds the header at
163 with its regulating valve, so the demand cannot be more), the upper bound. Before, the header was the pump discharge with a 1.5 s lag
(NO-SOURCE): a pump changeover dipped it to 90 kg/cm2 and IBD TA-13 (2 of 3 below 112) tripped the turbine.

| Fault | Standby | Result |
| --- | --- | --- |
| COP-A trips | COP-B 0.5 s (TCE305) | before: header 90, turbine trip at 2.5 s (TA-13); now: header lowest 153, no trip |
| MOP-A trips | MOP-B 0.5 s (TCE300) | lube oil lowest 3.7 kg/cm2, back to 6.6 in 6 s, no trip |
| PA fan trips | none (one fan) | MFT at 1.5 s (DITL-03), turbine trip 3 s |
| SA fan trips | none (one fan) | PA fan trips too, MFT 1.5 s, turbine trip 3 s |
| ID fan trips | none (one fan) | PA fan trips too, MFT 1.5 s, turbine trip 3 s |

Seawater after 5 min (alarm list evaluated by the engine, AN.laneAlm), one SWP (before) / two SWP (now), design MB-020 37,800 m3/h:
total 23,587 / 36,753 m3/h; condenser inlet 0.06 / 0.62 kg/cm2 (LOW alarm 0.3: on / off); outlet -0.03 / 0.16 (LOW on in both: the
debris filters of this save are dirty, DP 1,866 mmH2O, and the Cold chain presses their START in base.cjs dfGuard; clean filters give
0.32, Warm / Hot check earlier today); condenser seawater out 37.9 / 35.0 C (HIGH 46); condenser 40.9 / 38.1 C; 149.4 / 150.2 MW. No new
alarm with two pumps; two inlet pressure LOW alarms cleared.

Not changed: the 4 faults in group Other (fs.DF1001.fail, fs.DF1002.fail, tb.thrF, tb.thrR) were there before this PR.

## Seawater line-up with clean debris filters (same PR, KANA 2026-12-23 late night)

The test operator line-up (`tests/scenarios/phase12-cold/lineup150.cjs`) gets two more operator steps:
- DITL-39 debris filter panels A / B: REMOTE AUTO START (rows 8 / 19) when the panel output is not on. The Cold chain left them NOT IN OPERATION, so the filters never backwashed.
- Condenser outlet valves V-SW1009 / 1010 (field valves) to the model line-up `AN.swV0()`, 35 %. The Cold chain left them at 40 %.

Result, headless, from the save phase14/cold-150mw-lineup-held-2026-12-22 with two SWP running:
- Filters clean in 15 min: DP 1866 / 1283 mmH2O → 765 / 782.
- Outlet valve sweep with clean filters, outlet tap PT-SW1110 (LOW 0.3 kg/cm2, alarm list):
  - 30 %: flow 33,837 m3/h, outlet 0.576, condenser 0.070 kg/cm2 abs;
  - 35 %: flow 36,261, outlet 0.327 (clear), condenser 0.068;
  - 40 %: flow 37,638, outlet 0.174 (LOW);
  - 45 %: flow 38,404, outlet 0.082 (LOW);
  - 50 %: flow 38,900, outlet 0.025 (LOW).
- 35 % is the widest opening that clears the LOW alarm (same as the model's `swLineup`). It gives 4 % less than the design flow 37,800 m3/h (Mass Balance MB-020) and costs about 0.2 C of condenser temperature.
- The clean state was saved privately (project files, not the repo) for later tests.
