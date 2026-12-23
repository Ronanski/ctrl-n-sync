# Stations forced to MANUAL at low load or at the trip, back to AUTO in the on-load line-up (KANA, 2026-12-23)

## What the operator sees
- In the Cold chain 90 MW save, the O2 trim AICFG112 stood in MANUAL at 50 % with main steam at 275 T/H.
  - ABC-002 forces it to MANUAL only below 220 T/H (M.0103 "O2 CONTROL FORCE MANUAL").
  - A station forced to MANUAL keeps .MAN until the operator presses A.
- In the Warm and Hot 150 / 90 MW saves (made after the 150 MW trip), these stations stood in MANUAL while their force-manual address was already 0:
  - SOx control AICFG10571 (ABC-005 M.0148) at MV 11 %;
  - FA blower A flow FICFA1055A (ABC-014 M.0266) at MV 25 %.

## Change (test operator only, no app change)
- `tests/scenarios/phase12-cold/lineup150.cjs`:
  - `LINEUP.back` = AICFG112, AICFG10571, FICFA1055A;
  - `LINEUP.backRem` = AICFG112.
- `tests/scenarios/phase12-cold/base.cjs`: a new `backGuard` runs on every 6th guard round in the Cold, Warm and Hot chain. Above 220 T/H main steam:
  - a station of the list still in MANUAL gets A;
  - AICFG112 then gets R, because the drawn O2 curve S1-LN16 + LN17 only reaches the set point through the REMOTE leg (ABC-002 AMT #11).
- It runs every round, not once, because a load-down below 220 T/H sets the trim MANUAL again.
- This is the same step as AOI's acceptance operator (PR 902).

## How the list was found
- Every ABC station in seven saves was compared with the 150 MW start (st150). Saves: Cold 150 / 90 / 45 MW, Warm 150, Hot 150 / 90.
- The list keeps each station that is MANUAL in the save, AUTO in st150, and whose force-manual is now 0.
- Already covered by earlier steps:
  - the six `LINEUP.abc` stations (PICDO1008, PICAS1005, TICAS1017, HICBR1391, PICCD1104, TICAS1001), by the on-load line-up;
  - AICFG10571, by the solids line-up (it now also sits in the back list for a later trip);
  - HS-COAL and PIC-COBM at 45 MW: still forced there (M.2020, BU-CMD); the chain presses A above 220 T/H.
- Found but NOT changed: furnace pressure PICFG108 (ABC-008) in the Warm / Hot saves is MANUAL at 70 % with its force still on.
  - M.0205 = OR(NOT IDF running, MV < 14 %, NOT M.0202 "IDF HYDRAULIC / DAMPER CONTROL SELECT").
  - The select stands on DAMPER, whereas the 150 MW start runs on HYDRAULIC.
  - This is a furnace draft choice, so it goes to the furnace owner.

## Tested (from save points, browser harness, 2 min each)
- Cold 90 MW save (phase14/cold-90mw-lineup-after-150-2026-12-22):
  - AICFG112 MAN 50 % → AUTO, then REMOTE;
  - SV 3.5 → 5.4 % (the LN16 O2 curve), MV 50 → 42.9 %.
- Hot 150 MW save (phase14/hot-150mw-2026-12-20):
  - FICFA1055A MAN → AUTO;
  - AICFG10571 MAN → AUTO (35 %).

## Not tested
- The full Cold, Warm and Hot chains were not re-run with the guard. CI runs the lanes.
