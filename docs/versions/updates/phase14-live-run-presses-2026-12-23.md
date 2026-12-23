# Live run: faceplate presses no longer taken back; the test operator by mouse clicks (2026-12-23, YUI)

- APP BUG (Worker mode, every browser): a patch the engine had made BEFORE it took an operator write still carried the old output, and the
  page put it over the press. Seen in the live run rehearsal (hot pre-sync save, drum level LICBR1001A in MANUAL): after ▲ / ▼ on the
  faceplate the MV went back one step a few seconds later; a press in that moment stepped from the old value, and page and engine
  drifted apart (about one press in three lost). The drum went to L.L. and the boiler tripped.
  Fix `src/world/eng.js`: each op from the page carries a number, each patch of the engine the number of the last op it had taken. The
  page keeps the slots of each op (the writes, and what the action changed on the page: the controller's block state and values) until
  a patch has seen that op; an older patch does not go over them. A patch cut so asks once for the whole state when no op is on the way
  (the rest of what it carried in those slots). A first try that dropped the whole older patch froze the page while a faceplate wrote at
  each flush, so it was not kept. New test `tests/regress/eng_radio_late.js` (node, two engines over the radio): FAILS on the old code
  (3 of 3 presses taken back on the page), PASSES with the fix. Added to `tests/lanes/regress.txt`.
  Checked on a station build with the fix, from save point phase14/hot-presync-2026-12-19.json, presses by the mouse: 4 of 4 MV changes
  held (before: 2 of 4 taken back). `tests/regress/worker_cat.js` passes.
- Live run driver `tests/scenarios/phase12-cold/live.cjs` (new): the real Operator Station, visible mouse moves and clicks (a yellow
  cursor dot), JS only to read. Save point through Plant menu > Open file > Load, speed and Run by their buttons; loop faceplates M / A / R
  and the ▲▲ ▲ ▼ ▼▼ arrows (step from the faceplate's own title); machine and valve faceplates found by the DITL sheet they drive
  (HXREG binding; two machines on one sheet by the push-button row, debris filters S-1502 / S-1504); turbine start buttons and the CRT
  buttons of the Turbine operation page; Generator panel "Reset lockout relays". What has no button on any page is logged as NO HMI
  PATH, not done another way.
- `base.cjs` LIVE=1: the stage scripts run the same operator through that driver (T / press / tcs are clicks, run = the app's own clock
  at LIVE_SPEED); without LIVE nothing changes. Stage 3: the TCS pushes and the field writes go through `H.tcs` / `H.press`; in LIVE the
  feedwater by hand moves LICBR1001A only (with it in MANUAL the FICFW1007 output follows it, OPERATOR_GUIDE 7.4). LOAD UP: the driver
  types the target load and the rate in the app's question box, so the load down of AOI (PR 900, 0.6 MW a minute) is a LOAD UP press
  with a lower target each minute.
