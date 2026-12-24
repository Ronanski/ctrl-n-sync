# Judge set points: no screen value in the judge (AOI 2026-12-25)

Found by the 150 MW spray trace (Set C): the 1st spray held the SH panel #2 outlet (TICBR1140) at 462 C, a control-room screen value
(03.png) that the 150 MW saves and the "At 150 MW" start still carry. The Cold chain operator types the design-derived 489
(operator-values SH_PANEL2_OUT_SV). At 462 the 1st spray takes all the panel heat above 462 and the main steam stays near 533 C.

Every station that runs on its own (LOCAL) set point was read in the judge saves (150 / 90 / 45 MW, main and Set A) and in the 150 MW
start, and compared with the operator values and the logic. The sources were already read by YUA on 2026-11-28
(mei-sv-design-reads-2026-11-28.md, tools/steady150/init/sv-design.js, blowoff-sv.js) but never applied.

Differences (save value -> sourced value):
- TICBR1140 SH panel #2 outlet 462 -> 489 (150 MW saves and the start; the 90 / 45 MW saves had 489 already)
- PICFG108 furnace pressure -16 -> -15 mmH2O (Performance Test Procedure Tab 2.2, furnace top)
- PICMS1002 blow-off 128 (screen) -> 130 (ABC-013 SI0361 preset)
- FICFA1055A FA blower 27.04 -> 26 T/H (ABC-014 design base)
- PICAS1005 aux steam from cold reheat 10.2 (screen) -> 11 (line list AS-1-005)
- PICAS1004 aux steam header 9.4 (start only, screen) -> 10 (operator value, NO-SOURCE as before)
- PICCD1104 deaerator pegging 1.5 (saves) / 0.2 (start) -> 1.0 (DERIVED, KANA 12-24)
- LICCD1104 deaerator level 65.33 -> 0; heater drain levels LICHD11011 ~ 11062 -3 / -6 / -0.5 -> 0 (design normal level, D1-037)
- FICCD1120 condensate recirculation 100 (saves) / 0 (start) -> 99 T/H (KSB data sheet row 15)
- LICCD1110A hotwell make-up 3 -> 0 (O&M K2MC3A); LICCD1110B hotwell dump 0 (judge saves) -> 150 (as the start)
Unchanged and pinned, no document number found (NO-SOURCE): AICFG10571 200, TICAS1017 259, PICDO0005 12.8, PICDO1008 11, LICCD1110B 150.
Already right: TICMS1004 541, TICHR1002 541, TICLO1002 46, LICBR1001 / A 0, PICHR1391 35.5, HICBR1391 0, TICAS1001 350.
On logic or the judge: TICBR1130 / TICBR1150 (cascade inner, REMOTE), TICHR1002A and AICFG112 (REMOTE at every leg start), PIC-COBM
(HB sliding line + line drop), DPICFG108 (FHI Fig 9).

Changed:
- tools/model/station-sv.cjs (new): the list, apply() and diff().
- tools/model/operator-values.cjs: BLOWOFF_SV, FA_FLOW_SV, AUX_CRH_SV, AUX_TEMP_SV, CEP_RECIRC_SV, VESSEL_NWL_SV, HOTWELL_SV with sources.
- tools/accept/part1.cjs: at every leg start the operator types the sourced value on each AUTO station; every save point and the
  end save fail when a station differs from the list or an AUTO station is not on the list.

Tested: apply + diff on the 150 / 90 / 45 MW judge saves and the 150 MW start: 18 ~ 20 stations typed, no difference left after
1 plant minute. operator-numbers PASS. Not tested here: the settled judge on these set points (next, main and Set C, same set points).
The 150 MW start (src/data/st150.txt) still carries the screen values; they go to the sourced list when the start is remade.
