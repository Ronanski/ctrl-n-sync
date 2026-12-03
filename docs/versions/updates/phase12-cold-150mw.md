# Phase 12: Cold to 150 MW (YUI, 2026-12-03)

- New stage `tests/scenarios/phase12-cold/5-load-to-150mw.cjs`, which starts from the 45 MW Cold save. Result: 150 MW held for 30 min, MSP 122 ~ 127, drum ±54 mm, MST 541 C, no trip.
- `docs/OPERATOR_GUIDE.md` corrections:
  - 5.2: the coal feeders go to A before FIC-CF (ABC-004A M.0131).
  - 4.6 / 5.5: FICFW1007 and FIC-CM take R only. An A after the R is LOCAL.
  - 5.7: the spray water SOVs on DITL-32 / 33 must be opened (ABC-011 M.0234).
- The LP bypass after sync needs no logic change: close it in M, then press A + R.
- Still open: 150 -> 90 / 45 MW from Cold (coal 100 T/H at 150 MW). Details: `phase12-cold-sync.md`.
