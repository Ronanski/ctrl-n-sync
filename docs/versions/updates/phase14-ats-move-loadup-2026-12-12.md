# Phase 14 row 78: ATS move, part 3 = sync initial load and LOAD UP run on the TCS sheets (2026-12-12)

What the operator sees: after 52G closes, the initial load (7.5 MW hot) and the LOAD UP to the TCS panel target now come from the TCS
logic sheets. LOAD UP on the TCS panel presses CRT LOAD UP START (TCE184): the LOAD UP CONTROL MODE carries the ICV -> CV transfer to the
LOAD UP LOAD DEMAND (TCE190), TRANSFER REGION COMPLETE (IP) sets, and the TARGET LOAD (TCE194) takes the panel target, which the governor
PI (TCE195) reaches at the sheet load rate. This re-applies parts 1 and 2 (PR 851 / 852, reverted in PR 853 because the start-up tripped
at the 52G close and stopped at the initial load) together with the missing pieces.

Changed:
- Parts 1 and 2 again (see `phase14-ats-move-load-2026-12-12.md`, `phase14-ats-move-dcs-mode-2026-12-12.md`).
- `tcs-dcs.js` tcsGovSeed / tcsGovStale: also at the 52G close (tb.st 'sync'), with the flow demand of the valves at that moment, so the
  ICVs do not shut when the sheets take the load (the reverse power trip of PR 851).
- `tcs-sheets.js` tcsSheets: a stale governor memory is seeded and settled 48 slow scans after the bind; tcsShSv: the panel target load
  (tb.aim, MW) goes into the TCE194 CRT INC/DEC macro (SYNCHRO + SV-C) while on load.
- `tcs.js` step 6 LOAD UP: presses CRT LOAD UP START of TCE184 when the step starts.

Tested (save points, no Cold run):
- hot-presync-2026-12-12.json (3600 rpm, before 52G): 52G close -> 7.2 MW at 60 s, no reverse power; LOAD UP 45 -> LOAD UP CONTROL MODE 1,
  ICV 100 %, TRANSFER REGION COMPLETE 1, TARGET LOAD 45, MW 13 -> 19 by 9 min (rest in the report).

Not yet (next parts of row 78): roll speed from the sheets (tcs.js kinematic rpm), house load / PLU, the ATS step program TCA520 ~ 528 in
place of tcs.js c.cur.
