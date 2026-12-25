# Phase 14 AOI 2026-12-26: the 8 h hold at 150 MW in legs (save point rule)

What changed (`tools/accept/steady-150.cjs`, test tool only):
- `LEG_MIN=<plant min, at most 120> STATE=<file>` runs one leg and writes the app's own save (AN.engState.capture + ditlCapture) plus
  the check's start values, min / max, trip flag and minute. The next call with the same STATE continues from that save, so four
  legs of 120 min are one continuous 480 min plant state, each process under the 2 h rule. The verdict prints after the last leg.
- Without LEG_MIN it runs as before (one 480 min process: needs FULL_RUN=1 or CI).
Checked: two 2-min legs from the 150 MW start: the second leg reads the first leg's state (minute 2 -> 4), start values carried.
