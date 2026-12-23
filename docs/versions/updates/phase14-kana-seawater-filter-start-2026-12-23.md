# Phase 14 KANA: seawater debris filters put in operation at Warm / Hot / Cold (2026-12-23)

## Finding
The Warm and Hot start states (src/data/stwarm.txt, sthot.txt) have both debris filter panels of DITL-39 NOT IN OPERATION (output
rows 3 / 14 = 0, 03b-sim.js FD state pos 0), with two seawater pumps running. The panel PLC flushes only while in operation (cooling.js:
DP high 30 s or the 4 h cycle timer, O&M L18-4 p36 7.4), so the filters had never backwashed:
- Warm: S-1502 dirt 3.52, DP 2138 mmH2O; S-1504 dirt 5.36, DP 4078.
- Hot: S-1502 dirt 1.43, DP 1190; S-1504 dirt 2.16, DP 2045.
- st150: both in operation (tools/steady150/df-on.cjs, beta.314), S-1502 dirt 0.56, DP 725.
Cause: after a Cold start the panels start NOT IN OPERATION, and they drop out with no seawater pump running (row 1 ANY SEAWATER PUMP
RUNNING). The Cold chain that made the Warm / Hot saves never pressed REMOTE AUTO START. The dirty S-1502 took the outlet water box
pressure under its LOW 0.3 even at the 35 % outlet line-up (Warm 0.295).

## Operator step (no model change)
- tests/scenarios/phase12-cold/w1-warm-hot-light-off.cjs: right after the start, REMOTE AUTO START P.B. DITL-39 row 8 (M.0790) and
  row 19 (M.0792); wait while S-1502 is at or over 800 mmH2O or flushing (at most 30 min); then the outlet valves to the line-up (35 %).
- tests/scenarios/phase12-cold/base.cjs: dfGuard in the guard loop: with a seawater pump running and a panel not in operation, the
  same START (agreed with AOI, 2026-12-23).

## Check (headless, tools/trace/world.cjs, save points stwarm / sthot, no other change)
- Hot: flush starts 30 s after START (DP lead timer). S-1502 625 / S-1504 719 mmH2O at 12 min, dirt 0.24 / 0.36. Outlet valves 35 %:
  outlet taps 0.324 kg/cm2 (LOW 0.3 clear), inlet 0.765, flow 36,535 m3/h.
- Warm: S-1502 under 800 at 18 min (dirt 0.52); S-1504 still flushing at 24 min (dirt 1.27, DP 1229, going down). Outlet valves 35 %:
  outlet taps 0.321 kg/cm2 (LOW 0.3 clear), inlet 0.759, flow 36,435 m3/h.
- Not run: the full w1 light-off scenario and a Cold chain (CI runs the lanes; Cold needs the user).
