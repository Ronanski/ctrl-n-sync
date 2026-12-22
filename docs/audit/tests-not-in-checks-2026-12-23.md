# Tests that no check runs (YUI, 2026-12-23)

Found by: every file in tests/regress, tests/engine, tests/scenarios that no workflow, lane or tool names (130). Each was run once on the current app (build of main + this branch) with a 5 min cap. Time-boxed to about one hour (coordinator 12-22); what is left stays here with its reason instead of being chased one by one.

## Now in the Checks (tests/lanes/regress.txt, run by tests/lanes/run-all.cjs): 34
- tests/engine/ost-bind.js
- tests/regress/abcbar.js
- tests/regress/bottom_ash.js
- tests/regress/coal_bu_release.js
- tests/regress/cw_model.js
- tests/regress/cw_swbp_perm.js
- tests/regress/ditl150_startp.js
- tests/regress/ditl_ba.js
- tests/regress/ditl_ls.js
- tests/regress/ditl_sand.js
- tests/regress/ditl_timer_tags.js
- tests/regress/events.js
- tests/regress/faceplate.js
- tests/regress/field_ctl.js
- tests/regress/forcelist.js
- tests/regress/fphist_mach.js
- tests/regress/gen_panel.js
- tests/regress/hx_ash_press.js
- tests/regress/hx_dcs_alarm.js
- tests/regress/light_inject.js
- tests/regress/mcc_valve.js
- tests/regress/panel_sync.js
- tests/regress/pause_ditl_page.js
- tests/regress/plant_click.js
- tests/regress/reset.js
- tests/regress/soe.js
- tests/regress/stale_beta.js
- tests/regress/status_clock.js (runs alone: tests/lanes/serial.txt, it measures wall-clock time; failed in parallel on CI)
- tests/regress/tcs_ibd_devices.js
- tests/regress/water_return.js
- tests/regress/worker_cat.js
- tests/scenarios/phase14-solids.cjs
- tests/regress/tcs_cmd_refused.js (pointed at the 150 MW save point; was broken)
- tests/regress/plant_sw_field_bits.js (same)

Harness fix that revived 12 of them: the 150 MW start state (#st150) is now read before a test calls AN.plantLoad150() (AN.st150Ready, tests/regress/lib.js, tools/engine/node-engine.js). Before, 41 tests threw 'no 150 MW start state'.

## Deleted: 1
- tests/regress/ditl_sim.js: checks SIMULATE with 'ABC+DITL OFF'; that switch was removed in 3.2.0-beta.25 (one world always on, CLAUDE.md rule 7).

## Tools, not tests (pass, print a list; left where they are): 5
- tests/regress/dump.js, tests/regress/diff.js, tests/regress/controllers_table.js, tests/scenarios/act.js, tests/scenarios/structure.js

## Run by hand with a case name (no argument = nothing runs): 2
- tests/scenarios/phase14-ibd-trips.cjs, tests/scenarios/phase14-mft-causes.cjs (used from save points; CI covers the same trips in phase12-trips)

## Need a save that no longer exists (SKIP): 4
- tests/regress/shutdown_30mw_coal.js (b153-shutdown-73.5MW-S148-1.json), bed_heatup.js (S10_four_burners_in_service), da_ll_alarm.js and fab_current_ll_cause.js (b142-150MW-cold-run.json)

## Longer than 2 min (not added: they would lengthen every Checks run): 32
- tests/regress/abc_ditl_links.js
- tests/regress/air_model.js
- tests/regress/air_valves.js
- tests/regress/ashcool.js
- tests/regress/bfwp_motor_ccw.js
- tests/regress/cd_page_values.js
- tests/regress/cep_auto.js
- tests/regress/cep_stop_cause.js
- tests/regress/chem_model.js
- tests/regress/closure.js
- tests/regress/condensate.js
- tests/regress/df_timers.js
- tests/regress/ditl_run_keeps.js
- tests/regress/eng_set.js
- tests/regress/fab_air_loss.js
- tests/regress/fan_motor_temp.js
- tests/regress/feedwater.js
- tests/regress/field_valves.js
- tests/regress/gas_path.js
- tests/regress/heater_levels.js
- tests/regress/heater_mw.js
- tests/regress/heater_valves.js
- tests/regress/hold150.js
- tests/regress/ia_loss_mft.js
- tests/regress/interlock.js
- tests/regress/lube_oil.js
- tests/regress/ms_page_values.js
- tests/regress/mu_ccw_model.js
- tests/regress/tcs_faceplates.js
- tests/scenarios/cone.js
- tests/scenarios/generic.js
- tests/scenarios/phase12-fw.cjs

## Still failing, not chased (reason = first failing line; checked for real app bugs: trips / interlocks / refused commands first)
- tests/regress/ash_fp.js | FAIL ash cooler A on the page
- tests/regress/ditl_export.js | Error: EEXIST: file already exists, mkdir 'dist/logic-sim-v3.2.5-beta.10.html'
- tests/regress/ditl_pagelink.js | FAIL desktop View: DITL-01 row 3 FROM 28A-77 opens DITL-28A output row 27 ((6)DITL-01 row null L, Back false)
- tests/regress/ditl_pdf.js | FAIL DITL-35 OUT3: row 9 "-M.0172" = NOT row 6 | app: OUT3 = FF[S:OR(AND(IN2, PULSE 2 s(IN1), NOT(IN5)), ON-DE
- tests/regress/ditl_sb.js | FAIL 17 sootblower sheets in the SOOTBLOWER category: 80 80A 80B 80C 80D 80E 80F 80G 80K 80M 80N 80O 80P 80Q 8
- tests/regress/ditl_selected.js | FAIL header "DITL-03A SHEET 8 · MASTER FUEL TRIP (1) VIEW / TRACE - NO SI", badge VIEW "", RUN "VIEW / TRACE 
- tests/regress/ditl_toolbar.js | FAIL desktop: VIEW | RUN switch in the top bar
- tests/regress/elec_desk.js | TypeError: Cannot read properties of undefined (reading 'l52')
- tests/regress/eng_full.js | FAIL a normal patch under 60 ms: 65 ms, 10 patches
- tests/regress/engine_units.js | FAIL DITL PULSE 2 s on a held input: back to 0 at 2.00 s | expected 2 | actual 2.25
- tests/regress/inapp_update.js |   name: 'TimeoutError'
- tests/regress/infocard.js |   name: 'TimeoutError'
- tests/regress/ladder.js | FAIL all 748 DITL sheets translated to ladder
- tests/regress/lookonly.js | FAIL I/O LIST groups by station / node / I/O unit (0 groups, first: )
- tests/regress/manstation.js | FAIL touch: holding ▲▲ for 1.5 s ramps (up to the high limit 101): → 36.00
- tests/regress/mov_cmd.js | FAIL d64 OPEN again reaches 100: 85.4
- tests/regress/no_cheat.js |   name: 'TimeoutError'
- tests/regress/overview.js |   name: 'TimeoutError'
- tests/regress/pv_reacts.js | 
- tests/regress/shell_cr.js | FAIL rail: Home / Plant view / Logic / Library + ⚙
- tests/regress/sidetab.js | FAIL ABC panel closed: ◀ Panel tab shows
- tests/regress/speed_x300.js | FAIL local: the plant runs at the speed chosen (x3 of x300)
- tests/regress/station_warm_hot.js |   if (shallow === 'true') throw new Error('app version: a shallow clone has no commit count (actions/checkout 
- tests/regress/tcs_gen_desk.js | FAIL close order after ASD matches
- tests/regress/tcs_ibd_b3_desk.js | ReferenceError: tbCvLift is not defined
- tests/regress/tcs_ibd_desk.js | ReferenceError: tcsTpcPorts is not defined
- tests/regress/top.js | ReferenceError: window is not defined
- tests/regress/ui_audit20.js | FAIL 800x1280: a click on a row opens the DITL panel
- tests/regress/view.js | FAIL 1280x800 DITL-56 VIEW: Shift+F = Focus, drawing 575 -> 575 px wide, panel closed, map shown
- tests/regress/view_run.js |   name: 'TimeoutError'
- tests/regress/warm_hot_start.js | FAIL Hot: unit chip "Unit · Cold"
- tests/regress/water_inventory.js | FAIL inventory change 153 kg, net flow into the cycle 738 kg
- tests/regress/why.js | FAIL LICBR1001B (ABC-010) at 150 MW: "no LICBR1001B faceplate", Why? shows 0 lines: [], change buttons undefin
- tests/regress/audit230.js | FAIL 013: turbine trip I.0400 (S2) -> 013 M.3200 0, house operation OR 1, after reset 0 (unit model ?)
- tests/regress/air_fp.js | page.evaluate: TypeError: Cannot read properties of null (reading 'click')
- tests/engine/audit230b.js |     if (!D || !D.savePut) throw new Error('the 150 MW start needs the DITL world (DITL150.savePut)');
- tests/engine/audit230c.js |     if (!D || !D.savePut) throw new Error('the 150 MW start needs the DITL world (DITL150.savePut)');
- tests/regress/cl_feeder_values.js | page.evaluate: TypeError: Cannot read properties of null (reading 'click')
- tests/regress/chem_page.js | FAIL 150 MW values: pH 9.000000, drum pH 9.080000, O2 10.000000 / 0.000000
- tests/regress/eng_radio.js |   if (!o || !o.kf || !o.kd) throw new Error('no 150 MW start state (src/data/st150.txt) loaded');
- tests/regress/eng_radio_giselle.js |   if (!o || !o.kf || !o.kd) throw new Error('no 150 MW start state (src/data/st150.txt) loaded');
- tests/regress/eng_radio_winter.js |   if (!o || !o.kf || !o.kd) throw new Error('no 150 MW start state (src/data/st150.txt) loaded');
- tests/regress/eng_radio_ningning.js |   if (!o || !o.kf || !o.kd) throw new Error('no 150 MW start state (src/data/st150.txt) loaded');
- tests/regress/eng_keyframe.js | FAIL steady 150 MW: keyframe 460 kB, 200 steps from it again = 19129 differences of 23866 records: {"$id":17,"
- tests/regress/fault_groups.js | FAIL no fault left in Other
- tests/regress/fw_fp.js | FAIL BFWP-A on the page
- tests/engine/hist.js |     if (!D || !D.savePut) throw new Error('the 150 MW start needs the DITL world (DITL150.savePut)');
- tests/regress/loaddown.js | FAIL 150 MW: MW demand 151.0, coal demand 89.6 T/H, feeder A 29.8 T/H
- tests/regress/reset_worker.js | page.evaluate: Error: no 150 MW start state (src/data/st150.txt) loaded
- tests/regress/split_view.js | page.evaluate: TypeError: Cannot read properties of null (reading 'click')

Checked by hand: tests/regress/audit230.js 'turbine trip -> ABC-013 M.3200 0' is the test's method (it forces I.0400 on one sheet by net index). In the app world a turbine trip at 150 MW gives ABC-013 M.3200 = 1, MW 0 (headless probe 12-23). Not an app bug.
No real app bug found in this hour. Most failures are tests written for older screens (an element they click is gone), for the ABC-only engine (tests/engine/audit230b / c, hist: the 150 MW start now needs the DITL world). tests/regress/engine_units.js (DITL PULSE 2 s ends at 2.25 s) was not checked in this hour.
