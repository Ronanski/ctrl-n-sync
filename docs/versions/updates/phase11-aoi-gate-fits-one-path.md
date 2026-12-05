# Phase 11 AOI: gate items "old fits" and "one path per value" (2026-12-05)

Coordinator 2026-12-05: Phase 11 closes fully before Phase 12. This PR takes two of the three gate items
(tests/lanes/qa/phase11-gate.cjs): the old physics fits (no-fit baseline) and the plant values computed in more than one
function (one-path baseline). The unwritten ports are YUI's. No physics number, tolerance or DCS logic changed.

## Gate counts
- No-fit baseline: 12 -> 1 line.
- One-path baseline: 16 -> 0 fields.

## Old fits
- 10 lines were history notes or comments that set no value: tagged `NO-FIT-OK:` (cfb.js, hmi-op.js, hx.js, turbine.js, unit.js),
  or the stale note removed (cfb.js bed temperature note of 3.2.1 b6; no code under it).
- `AN_BB.nU 3.5` (cfb.js, from the plant DCS trend): it was used only by `anBedMigrate`, which moved the bed of a save made
  before 1.0.0-beta.256 (no `U.Tu`). The Warm and Hot starts (src/data/stwarm.txt, sthot.txt, ver 3.2.5-beta.10) were the only
  such saves in the build. They were loaded once headless with the migration and their analog half written again with
  tools/startsaves/make.cjs (same name, ver, time and faults). `anBedMigrate`, `AN_BB.nU` and the state.js call are deleted.
  - Check: Warm and Hot, old file + migration against new file, 240 scans (2 min): every value of the unit identical
    (Warm bed 322.66 C, Hot bed 733.31 C).
  - A user save point made before 1.0.0-beta.256 (2026-11-22) no longer gets its bed moved.
- Left (1): boiler.js SOx capture `k = ln(1822 / 200) / 2.715`. The 200 ppm is the SV of AICFG10571 on HMI snapshot 19.PNG.
  The docs carry no SO2 design value: the FHI manual says only "essentially free of SO2"; ABC-005 AICFG10571 is operator set (COS);
  aoi-design-reads-2026-11-28.md and mei-sv-design-reads-2026-11-28.md searched the FHI manual, L01, CEMS and the PC lists.
  Source needed: the FHI contract performance guarantee schedule (contract LMY-130108-01/02/03), not on the PC.

## One path per value (13 fields after the bed migration went; Tb, Tu, phi cleared by it)
- Containers and defaults that step functions made when a state had none (`U.tt`, `U.el`, `U.avH`, `U.tb`, `U.vac`): now made once
  in the AN_UNIT object (unit.js). A Reset takes them back; a save without them gets them on load (state.js anStateInto fills
  from the initial object). The step functions only write into them.
- `U.gv` (HP CV opening): anTbFlow (turbine.js) returns the opening; anUnitStep0 writes it, as in its other turbine modes.
- `U.tcsT` (TCS target load): anElecStep (elec.js) returns the house load target; anUnitStep0 writes it.
- `U.msb` (soot blower steam): anSbAph returns the air heater blower flow; anSbStep adds it.
- `U.tgF`: anHxRun reads it (the bed balance of anUnitStep0 writes it); its "set if missing" line became a local value.
- Start and init functions named as such (the check leaves start functions out): anUnitLive -> anUnitLiveStart (the "Start at
  150 MW" with the shutdown physics on), tcsFromOil -> tcsInitFromOil (it makes the TCS model, tcsInit), and the creation blocks
  of the oil-only state and of the coal lots moved into tcsOilStateInit and anCoalLotsInit.

## Checks
- Bit-exact: Cold, 150 MW, Warm and Hot starts, 240 scans (2 min) each: the whole unit state equal to main before this change (Warm / Hot: main with the old files and the migration). The Warm / Hot files keep their saved DITL half (kd) as it was; only the analog half (kf) is the migrated one.
- Each display tag of U.tt has one writer: checked at run (Cold and 150 MW, 92 tags, 8 tag steps, no tag with two).
- `node tools/check/no-fit.cjs`, `node tools/check/one-path.cjs`: PASS, baselines updated.
- Full make sweep: see the PR.

## Finding outside this item (for the owner of turbine.js)
- turbine.js `AN_HRW = { rest: 228, ... }`: the 228 comes from HMI snapshot 5.png (Rule 0). Not changed here.
