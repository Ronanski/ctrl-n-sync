# Load-up test operator: a resumed run keeps the steps already done (KANA, 2026-12-24)

## What was wrong
The Warm load-up was resumed from a save at 133 MW. In that save PIC-COBM, HIC-BM and EIC-TM were already on AUTO, and HIC-ULD was at 150. On the reload, the drum swung from -131 to +236 mm. The H.H. trip is at 254 mm.

Cause, checked on the reload of the same save:
- The save keeps the modes. A probe read the masters back on AUTO right after the load, so a user who loads a save does not get the swing.
- The stage script restarted its steps from the 45 MW hand-over. At minute 2 it typed HS-COAL MAN and FIC-CF AUTO again. That took the masters out of AUTO, and the operator then handed over a second time.

## Change
tests/scenarios/phase12-cold/5-load-to-150mw.cjs: at the start of a run, the modes are read from the plant. The steps already done are marked done:
- If PIC-COBM and HIC-BM are on AUTO and FIC-CM is on REMOTE: coal, tadbs, air, cf, cm and bm.
- If EIC-TM is on AUTO: tm.
- If HIC-ULD is already at 150: uld.

A run that starts at 45 MW is not changed. No plant model change, and no limit or expected result changed.

## Tested
Build: main with PRs 919, 920 and 923. Warm resumed from the 133 MW save, the same save that gave the swing:
- No second hand-over. 150 MW was reached at minute 12.
- 150 MW was held for 30 min with no trip:
  - main steam pressure 126.4 ~ 126.6;
  - drum -24 ~ +11 mm;
  - main steam 538 ~ 539 °C, reheat 536 ~ 538 °C.
- All masters stayed on AUTO.

Hot to 150 MW: PASS earlier in the same chain: 30 min hold, pressure 125.2 ~ 126.8, drum within ±31 mm.
