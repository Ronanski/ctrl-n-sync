# Tablet and PC screen fixes, second batch (YUI, 2026-12-28)

What the UI check found and fixed (1180 x 820 and 820 x 1180 touch, 1366 x 768 and 1600 x 900 mouse; every page, four faceplates,
Speed menu, Alarm list). The detail of each item, with its check, is in phase14-generator-answers-topbar-2026-12-28.md ("Second batch").
- Top bar: every button on screen at 1180, 1366 and 820 px, page list open or shut (drum level and furnace pressure leave the bar below
  1400 px, all numbers below 1000 px).
- Alarm list: never above the top of the screen; the list scrolls inside.
- Touch: faceplate buttons 32 px; small press tags of a fitted page get a finger area 8 drawing units above and below.
- Tablet upright: the drawing scrolls under the finger (it could not: touch-action none on every svg).
- Words over words on a tablet: three large ones fixed (Coal, Reheat, Control system); the rest are in the known gaps.
UI only: no logic, tag, alarm or link change (no MOC record).
