# Plant view clock stood on a slow PC (status_clock), 2026-12-24

KANA. The status bar clock test failed on CI on PRs 899, 903 and 904 ("t = 0:13 -> t = 0:13"), none of which touch the clock.

## Cause (app, not the test)

- `src/analog/engine/sched.js` group 1: the plant time of a tick is the real time since the last tick x the speed (up to 2 s x speed), and a step is never longer than `AN_STEP_MAX` = 1 s. So a tick at x10 is 20 s of plant = at least 20 steps, whatever the PC can give.
- Where a step costs 300 ~ 600 ms (CI runner, a slow PC, the 150 MW start), one tick held the page 8 ~ 17 s. The clock (setInterval 500 ms), the buttons and the faceplates stood that long.
- Measured with the CPU slowed 2x (Chrome DevTools throttling), 150 MW start, x10, Plant view: plant 20 s a tick, the clock text changed once every ~17 s real.
- The Web Worker engine (`src/world/eng-host.js`) has the same rule: the mirrored clock stood at "t = 0:01 -> t = 0:01" (the worker check passed only because the "real xN" part of the text changed).
- Not from the engine patch fix in `src/world/eng.js` (main, df4e514a / ecebada1) nor PR 905 (not merged): the failing runs were on main without 905, and the rule above is older.

## Fix

- `anCap(dt)`: the plant time of a tick is at most what fits in `AN_TICK_MS` = 250 ms of steps of at most 1 s. Above it the real speed is lower (the speed button already says "real xN"), which is what the comment of `AN_STEP_MAX` meant. The step length rule is unchanged.
- The same cap in the worker tick.
- A fast PC is not affected: x300 needs 30 s of plant a tick at 10 ticks a second; with a step of 3 ms the cap is 83 s.

## Tests

- status_clock (local build, CPU shared with a long run): local "t = 0:01 -> t = 0:10", worker "t = 0:01 -> t = 0:13". PASS. Before: worker "t = 0:01 -> t = 0:01".
- With the CPU slowed 2x: the clock now moves every 1 ~ 1.5 s (was every ~17 s); the plant still goes about 1.4 s a second (was about 1.2).
- speed_x300: not judged here, the machine was shared with a long run (main without the fix also gave x4 here). CI judges it.
- The test and its limit are not changed.
