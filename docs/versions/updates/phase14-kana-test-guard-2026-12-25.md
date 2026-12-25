# Tests that no Checks lane ran: guard, 20 tests into the lanes, causes (KANA, 2026-12-25)

Coordinator item 2 and 3 (12-24 21:21Z). Started from YUI's list `docs/audit/tests-not-in-checks-2026-12-23.md` (PR 892).
All runs on today's `main` (2f65593e / 22aaf672), start "At 150 MW" or the test's own start; no full Cold run.

## The guard (item 3)
- `tests/lanes/qa/test-orphans.cjs` (runs in Checks with the qa lane). It walks `tests/` for `.js` / `.cjs` files. A file passes when
  Checks runs it (`tests/tce/*.cjs`, `tests/lanes/<lane>/*.cjs`, a line of `tests/lanes/regress.txt`), when a run file names it
  (path or quoted base name, followed 4 levels), or when it is on `tests/lanes/not-in-lanes.txt` with a reason.
- It fails on: a test file nobody runs that is not on the list; a list line with no reason; a list line whose file is gone or that
  Checks now runs (so the list cannot go stale).
- Now: 296 test files, 148 run by Checks, 33 named by them, 115 on the list.

## 20 tests put in the lanes (all PASS on main, `tests/lanes/regress.txt`)
isolated, ost, ann_rows, condensate_polisher, diesel_oil, fa_standby_150, gcb, heater_hihi_mov, hp_heaters, limestone, lp_heaters, sand,
station_annunciator, sufw_p1, tce_io_page, tce_live, world, hold150, ia_loss_mft, ms_page_values. About 65 min of test time in all,
spread over the 7 parts. The station tests (ann_rows, station_annunciator, tce_io_page, tce_live) fail only in a shallow clone (the app
version needs the commit count); Checks checks out with fetch-depth 0.

## Changed
- `tests/regress/ditl150.js`: the check against the snapshot running bits (`AN.hmiDI`, removed by Rule 0 in PR 752) crashed the test
  at the first line ("reading 'M.3423'"). Taken out; the running state stays checked from the drawing outputs (MFT reset, BFWP A / IDF /
  PAF / SAF / FAB A / feeder A running). The rest runs over 25 min headless, so it stays on the list.
- `tests/regress/water_inventory.js` deleted: `tests/lanes/model/balance.cjs` and `balance-steady.cjs` check the same whole-cycle water
  balance (in - out - change of every store, each plant minute, |res| <= 1 T/H) with the ports of `ports.js`; this older test summed only
  three levels (drum, hotwell, deaerator) and missed the other stores.

## Bug fixed: Reset was not a clean start
- `src/analog/engine/tcs-sheets.js` `tcsShSave`: on a fresh page the TCS program compiles at its first scan; a 150 MW start before that
  holds the TCS memory in `AN_TCE.ld`, but a keyframe (save, Reset compare) took none. So "Reset + Start at 150 MW" on a fresh page and
  after any run differed in 16539 records. Now the waiting memory is the memory. `tests/regress/reset_clean.js`: 0 differences of 23744
  records, ALL PASS; it goes into the lanes. `loop_source.js`: the PICAS1005 BU-CMD check now reads PICAS1005.MV after the drawing's
  T switch (it read the station output before the switch); that check passes.

## Causes of the failures (each on the list with its cause)
- Logic / engine: interlock.js (ABC-004A, ABC-009A: the station refuses AUTO 1 s late, scan order); sop_bawal.js (TCS commands not refused with the ATS text); eng_worker.js (worker mode).
- Physics, other owner: alarm_150.js (LP bypass pipe hot in the 150 MW save, AOI remakes it; burner air LOW = open user item),
  gas_path.js, bed_inv.js, as_page_values.js, loop_source.js part 1 (aux steam, AOI), fab_air_loss.js, fab_curve_current.js part 2.
- Old test (snapshot values, Rule 0, or an old screen layout): fans, fa_old_save, fa_silencer, fab_curve_current, fx_page, band_major,
  layout, shellc, cw1001_fp, loop_source parts 2 and 3; old harness: eng_headless, eng_world and the desk tests.
- Too long for a lane (over 15 ~ 25 min): ditl150, fan_motor_temp, check_panel, hmi_op, load_ramp, unit_load.
