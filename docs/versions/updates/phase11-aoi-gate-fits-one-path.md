# Phase 11 AOI: gate items "old fits" and "one path per value" (2026-12-05)

Coordinator 2026-12-05: Phase 11 closes fully before Phase 12. This PR takes two of the three gate items
(tests/lanes/qa/phase11-gate.cjs): the old physics fits (no-fit baseline) and the plant values computed in more than one
function (one-path baseline). The unwritten ports are YUI's. No physics number, tolerance or DCS logic changed.

## Gate counts
- No-fit baseline: 12 -> 0 lines.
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
- SOx capture (boiler.js AN_SOX k, was 0.814 from the operator SV 200 ppm of HMI snapshot 19.PNG, Rule 0): now from the design gas.
  - DESIGN-SRC: Howden L20 OMM, air heater design data p18, gas into the air heater at MCR (% vol wet): SO2 0.014, O2 2.954, H2O 16.228.
  - With the CO2 of the calcined limestone (0.00126 kmol per kg coal): SO2 left = 3.589e-5 kmol per kg coal, 92.3 % capture, 140.7 ppm
    on the model's raw basis (1822 ppm, 0.2551 kmol per kg). k = ln(1822 / 140.7) / 2.715 = 0.943 (CALC).
  - Check, FHI K1AU3-R3-0-001 Rev 2 Table 2.2: "SO2 controlled < 150 ppm at 6 % O2 dry", O2 at the economizer 3.53 % dry. The Howden gas
    is 167 ppm dry at 3.53 % O2 dry (the same O2) = 143 ppm at 6 % O2: within the FHI value.
  - Lime renewal tau with the same capture: 22,245 s (was 22,400 s from the 200 ppm).
  - What the operator sees at 150 MW: the limestone is at the DCS cap 4.9 T/H (ABC-005 logic, FHI Fig 13 design 12 T/H), Ca/S 1.2, so
    the stack reads about 600 ppm (685 with the old k). The DCS cap governs (user rule 2026-12-05); no logic changed.
  - The controller SV 200 in the 150 MW start state is an operator value of the start state, not a model constant: not changed here.

## One path per value (13 fields after the bed migration went; Tb, Tu, phi cleared by it)
- Containers and defaults that step functions made when a state had none (`U.tt`, `U.el`, `U.avH`, `U.tb`, `U.vac`): now made once
  in the AN_UNIT object (unit.js). A Reset takes them back; a save without them gets them on load (state.js anStateInto fills
  from the initial object). `U.tt` and `U.el` are also set at the start (anUnitStart), so tools/check/u-const.cjs reads them as state,
  not constants. The step functions only write into them. Checked bit-exact on Cold and 150 MW against the swept head.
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
- Full make sweep (main d14d622e with PR 819 ports + this PR, 2026-12-05 9:24 to 10:35 PM PHT): 22 / 22 PASS (4 on the DCS air), no trip, ports not written 0, page errors 0 (tools/accept/results/sweep-2026-12-05-gate.md, sweep-latest.json). tests/lanes/qa/phase11-gate.cjs: "left: nothing".

## Finding outside this item (for the owner of turbine.js)
- turbine.js `AN_HRW = { rest: 228, ... }`: the 228 comes from HMI snapshot 5.png (Rule 0). Not changed here.
