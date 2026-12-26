# The EXECUTE button stays still: a confirmed START is never lost under the mouse (YUI 2026-12-26)

Found in the Cold to sync run by mouse (piece 1, about one run in two). A START or REMOTE seemed to do nothing: air preheater START
(the ID fan then missed AIR PREHEATER SPEED NOT LOW), PA fan REMOTE, BFWP A lube oil pump START.

How it was traced (logs of every command the screen sent to the plant, then of every faceplate command call):
- every command the faceplate called reached the plant and was taken;
- in the failing runs the faceplate command was never called: the click on START (or REMOTE) and on EXECUTE were made, but the
  EXECUTE bar was still up after the click;
- the EXECUTE button was found at y 1010 and was at y 987 a moment later. A faceplate near the bottom of the view grows when its
  EXECUTE bar shows, and it was put back inside the view a frame later, 23 ~ 46 px higher. A click aimed at the first frame landed
  under the button. An operator can miss the same way.

Fix (src/ui/plant/fp-pop.js, every faceplate: they all open through frame()): the faceplate is put inside the view in the same moment
its EXECUTE bar shows (before it is drawn), and it is not moved again while the bar waits; a move owed meanwhile is made when the bar
closes. No press is repeated anywhere.

Test: `tests/regress/fp_execute_still.js` (regress lane). Air preheater faceplate at the bottom of the view, START, EXECUTE recorded in
every frame: old app FAIL (drawn at 1019, then 973), new app ALL PASS (973 from its first frame); a window resize while the bar waits
does not move it; the click where it first showed starts the air preheater.

Test tool (tests/scenarios/phase12-cold): after EXECUTE it checks that the bar closed and logs "EXECUTE CLICK NOT TAKEN" if not (no
second click). A START shown greyed is watched with the faceplate open for up to 120 s of plant time (a valve on its travel, a pressure
rising) and what the logic still missed is logged. The Cold test operator logs what a BFWP START still misses.

Checked and not a cause: a REMOTE / LOCAL turn made while the screen takes a large update (6 of 6 taken, old and new app); the page's
WORLD.live (false only in the first second after RUN).
