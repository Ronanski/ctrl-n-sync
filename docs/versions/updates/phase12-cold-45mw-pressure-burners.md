# Phase 12: 45 MW pressure under BU-CMD, start-up burners out (YUI, 2026-12-04)

Scope: test and operator guide only. No logic, tag, alarm or model change.

## MSP 115 ~ 130 at 45 MW: root cause

Below 220 T/H, BU-CMD (ABC-001C M.2013) holds HIC-BM and EIC-TM in MANUAL, as drawn. Nothing automatic holds the pressure.

With HIC-BM held at 45 MW:

- the bed fell from 824 to 783 °C in 20 min;
- MSP fell about 1.2 kg/cm2 a minute, with no oscillation.

The plant is stable. The drum pressure integrates heat in minus steam out, and a coal move shows in MSP only after about 10 to 15 min (bed and refractory stored heat).

A hand rule that acts on the pressure itself keeps turning past the target. Each version was run from the 90 MW save:

| Rule | MSP at 45 MW (kg/cm2) |
|---|---|
| P+D each minute | 115 ~ 130 |
| Same, with a load feed forward | 113 ~ 125 |
| One move every 3 min | 115 ~ 130, steady limit cycle |
| Act on the pressure RATE: k = 0.05 (123 − P) − 1.0 dP a minute, max 1 %; TCS target −1.5 MW only while MSP is 123 ± 3 and steady | 121.5 ~ 128.6, drum max 36 mm, no trip |

Stage 6 now uses the rate rule. The upper edge touches the MS blow-off (PICMS1002 AUTO, SV 128).

## Start-up burners out (OPERATOR_GUIDE 2.6)

The DITL-09 "OFF" P.B. (row 10) on each burner in service runs the shutdown sequence: oil valves closed, gun purged.

- Tested at 150 MW: oil 0.85 → 0, no MFT, coal 88 → 90 T/H.
- Burners out in stage 2 (one feeder at 10 T/H): the bed fell 768 → 580 °C. So `base.cjs burnersOut` is called in stage 4 and stage 5 (bed > 750 °C, one burner every 5 min, order A, D, B, C).
- Not yet run in a full chain (see below).

## Full Cold → 45 MW chain on today's main: not finished

- Stage 2 passes.
- Stage 3: the HP turbine warming took 210 min (AMBIENT COLD), then roll, soak at 1800 rpm, then 3600 rpm.
- After sync, the turbine tripped (first out TURBINE TRIP) with the bed at ~580 °C and coal 10 T/H (feeder A only). The stage 3 pressure loop holds MSP with the HP bypass, so coal never rises.
- OPERATOR_GUIDE 4.1 lists bed 750 °C as a roll condition. Next: hold the bed ≥ 750 °C before roll, then find the trip cause. Stage 3 now logs the TCS trip name.

Save point: project files `phase12/cold-3600rpm-before-sync-2026-12-04.json`.

## Checks

Stage 5 does not fit in Checks:

- It runs about 65 min, against a 30 min limit for the longest step.
- It needs a 1.6 MB save in the repository.
