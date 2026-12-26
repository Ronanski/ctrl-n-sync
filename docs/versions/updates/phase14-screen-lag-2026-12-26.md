# The screen keeps up with the plant: no more "lost" START (YUI 2026-12-26)

Found in the Cold to sync run by mouse. In 5 of 7 tries one press seemed lost: PA fan START (with the REMOTE lamp unlit after the
REMOTE click), BFWP A START, or air preheater START (the ID fan then refused on SPEED NOT LOW). The coordinator asked to find out if
the app or the test tool was at fault.

Trace (engine in its worker, as the app runs it; Cold, x10, CPU 6x slower with DevTools throttling, which stands in for a slow PC, a
second program or a screen recording):
- the engine took every START / STOP of the air preheater within 2 ~ 5 s of plant time (10 of 10);
- the page showed the plant 22 ~ 35 s of plant time late, at times more (engine time minus page time, once a second). The engine ran on
  while the page was still putting in its last patch. So the START showed on the screen only a minute later, and a permissive read
  on the screen (lube oil pressure, REMOTE) was just as old. The live test waited 30 s of page time and called it lost. An operator on a
  slow PC sees the same thing.

Fix (src/world/eng-host.js): when a patch has not been put in by the page for more than 1 s (PACE_MS), the plant waits for it. So
the screen is never more than about 1 s of wall clock behind the plant, and the speed drops to what the page can show. A page silent
for 10 s (PACE_MAX: a tab in the background, a lost answer) no longer holds the plant.

Test: `tests/regress/screen_lag.js` (regress lane, worker mode, x10, CPU 6x slower). Over 40 s the page is at most 15 s of plant
(1.5 s of wall clock) behind the engine, and 6 START / STOP presses are taken. Old app: FAIL (max 22 s; 35 s in another run).
New app: ALL PASS (max 10 s).

Live tool (tests/scenarios/phase12-cold): it now waits up to 5 s for the EXECUTE bar of a faceplate and logs a late one (it used to
look once at 500 ms). The Cold test operator looks at the REMOTE lamp after the click and logs it if the lamp is not lit (no second
press).
