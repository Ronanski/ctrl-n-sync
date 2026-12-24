# EOP faceplate: AUTO / MANUAL (2026-12-25, YUI)

## What the operator saw
The live 100 -> 150 MW run (mouse clicks, KANA save hot-loadup-100mw-2026-12-24) stopped at the on-load line-up:
the DC EMERGENCY OIL PUMP (P-1923) faceplate had only START / STOP, so the operator could not put the EOP in AUTO.
MOP-B and COP-B already had AUTO / MAN.

## Source
- TCE310 EMERGENCY OIL PUMP: the pump is a MOTOR STANDARD (B006) like the MOP / COP sheets; the macro holds the
  PB START / STOP / AUTO / MANUAL / RESET as CRT ports (IBD 310SC90-794 sheet 14, 331DM09784 p.156).
- The engine already took the command (`AN.turbine('oil', { p: 'eop', op: 'auto' | 'man' })`, tcs.js tcsOilCmd)
  and kept the state (`c.eopAu`, tcs-sheets.js). Only the screen path was missing.

## Change
- tcs.js: `U.loEopAu` = the EOP AUTO state, beside `U.loEopR`.
- hmi-mock.js (HX turbine oil page): the EOP faceplate gets the MODE row AUTO / MAN (`au` reads `U.loEopAu`).
- hmi-to.js (036 turbine oil page): EOP `ops: 1`, state shows AUTO / MANUAL.

No logic, tag, alarm or link change (no MOC record): a screen path to an existing command.

## Tested
The live 100 -> 150 MW click run on a station build of this branch (result in the PR).
