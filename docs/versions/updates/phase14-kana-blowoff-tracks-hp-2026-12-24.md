# Load-up test operator: the MS blow-off SV stays at the HP bypass SV + 5 (KANA, 2026-12-24)

## What was wrong
The Warm load-up (stage 5) stalled at 81.5 MW with these stations back in MANUAL:
- PIC-COBM
- HIC-BM
- EIC-TM
- HIC-ULD

The cause traced on the save:
- M.2013 = 1 (BU-CMD, ABC-001C).
- It is linked from M.0255 (ABC-013 HIGH MONITOR): the MS blow-off PICMS1002 / PCV-MS1001 MV was 25.2 %, over its limit of 5 %.
- The blow-off was in AUTO at SV 125.0, a value left from the Warm light-off. The HP bypass, now on REMOTE, had its SV following the pressure at 127.
- So the blow-off vented at MSP 125, and the BU-CMD kept the masters in MANUAL.

OPERATOR_GUIDE 3.1 / 3.3 sets the blow-off SV at HP bypass SV + 5. The stages set that pair only while the HP bypass is in AUTO (stage 2). Nothing kept the pair once the HP bypass went to REMOTE.

## Change
tests/scenarios/phase12-cold/5-load-to-150mw.cjs: each minute, a blow-off in AUTO whose SV is under the HP bypass SV + 5 is raised to that value. It is never lowered. No plant model change, no limit or expected result changed.

## Tested
Warm piece run from the stalled save (b923 build: main + PRs 919, 920, 923). Results are in the thread report.

## Also: base.cjs requires by relative path
AOI found this. tests/scenarios/phase12-cold/base.cjs required lib.js, msp-sv.cjs and operator-values.cjs by absolute /home/user/ctrl-n-sync paths, since PR 920. From another checkout (a worktree, or the CI runner path), that loads the wrong copy or fails. They are now relative to the file. Checked with `node -e "require('./tests/scenarios/phase12-cold/base.cjs')"`.
