# Phase 14: NO-SOURCE batch 7, mga desisyon ng team (YUI 2026-12-18)

193 -> 169 values. Walang binago sa takbo ng model: mga marka at tala lang, ayon sa desisyon ng team 2026-12-18 (coordinator).

- 11 TRAINER SETTING (pang-instructor na fault, hindi value ng planta), bawat isa may basis sa tabi: APH plugging at APH leak (+1 x bawat 30 min, para makita sa isang training session), condenser air leak (doble bawat 10 min, cap x64), tube leak (butas 10 mm, ~11 T/H sa 150 MW; doble ang area bawat 10 min), wet coal 40 %, grid 59.5 Hz sa 0.1 Hz/s (ilalim ng Grid Code normal band 59.7, ibabaw ng 81U 57.40 Hz).
- 9 TEAM LINE-UP: alin sa magkaparehong makina ang duty sa 150 MW start (PAF LOP, MWP, air compressor / dryer, CCW exchanger, dosing pump, polisher bypass). Ang logic ang nagsisimula ng spare sa AUTO, kaya walang value na nagbabago sa pagpili.
- 4 depinisyon ng salita: naka-quote na ("NO-SOURCE"), hindi binibilang; may sariling bilang ang checker.
- Coal spread 0: walang idinadagdag na spread (TEAM DECISION), hindi hula.
- tools/check/no-source.cjs: bagong bilang ng mga depinisyon at tala tungkol sa TRAINER SETTING / TEAM LINE-UP.

Ang tube wall 6 mm (unit.js AN_TL.tw) ay NO-SOURCE pa rin (value ng planta, FHI P2S5).
