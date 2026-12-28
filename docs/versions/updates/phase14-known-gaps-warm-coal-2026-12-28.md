# Known gaps list; Warm coal rule after sync (YUI, 2026-12-28)
- docs/KNOWN_GAPS.md: what works, what is not checked, where Cold and Warm resume, small screen items, the value register.
- tests/scenarios/phase12-cold/3-roll-sync-load.cjs: KANA's fix of 12-27 (stage3-coal-after-sync.patch): after the 52G close the coal
  follows the pressure only (the pre-sync +2 T/H a minute rule ran on top of it: coal 16.7 -> 36.9 T/H in 10 min, RH outlet > 568 C trip
  at 34 MW). Checked headless from warm-to-sync-2026-12-27/p3/c-D.json to 27 MW, no trip; not run to 45 MW. Test operator only.
