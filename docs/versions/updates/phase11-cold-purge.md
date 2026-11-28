# Phase 11 YUI: Cold start chain to the furnace purge (2026-11-29)

Test: `tests/regress/idf_cold_start.js` (Checks step COLD ID FAN START AND PURGE, about 4 min).

## Line-up as the logic asks (no bug found)
- Instrument air first: IA compressor A at its local panel (DITL-113 row 6; Cold = all compressors in LOCAL). Without air the spring
  valves of the FA blower sit open (fail position) and the line-up looks complete; when the air comes in after the fans, the FA blower
  silencer and outlet SOVs close (their command is 0) and the furnace pressure trips the fans (FURNACE PRESS. H.H.H.).
- FA blower A: TO SILENCE SOV and OUTLET SOV to AUTO (DITL-28C rows 2 / 13). DITL-28A row 5 FAB A FCD READY (M.1033) =
  DITL-28B row 27 FCD DEMAND AT 25 % AND row 28 TO SILENCE SOV OPENED.
- Drum fill: LOP, BFWP A, MV-FW1001 open, start-up valve LICBR1001B 30 %: DRUM LEVEL L.L. clear in 3 min.
- Purge permissive DITL-01 (output 60, DITL-02 row 15 reads it through link 01-60): NO BOILER TRIP COMMAND and TOTAL AIR FLOW >= 25 % MCR
  were the only missing conditions. Air: ID fan inlet damper PICFG108A AUTO (DAMPER CONTROL), PA / SA vanes up 1 % per 15 s to 12 %.
- DITL-02: the burner S.A. dampers FICFA1043A ~ D in MAN do not follow the PURGE POSITION output; the operator sets them to 25 %
  (rows 2 ~ 5, 23 ~ 27 %). Then FURNACE PURGE START P.B. (row 6, M.0500). The press only takes after FURNACE PURGE READY.
- FURNACE PURGE COMPLETED after 310 s; MFT reset; ID / SA / FA / PA running.

## Light-off of start-up burner A (no bug found)
- Atomizing air is plant air: PA compressor A at its local panel (DITL-114 row 6), PSL-PA1043-A1 NOT LOW (DITL-07 row 12).
- Diesel oil pump A (DITL-31, REMOTE then START); unit 1 supply FCV-DO1012 (HICDO1012) 50 %, ring back pressure PICDO1008 AUTO.
- Ignition positions: S.A. damper A 16 % (FICFA1043A, M.3124 14 ~ 18 %), oil FCV A 25 % (FICDO1043A, M.312C 23 ~ 27 %).
- BURNER A SHUTDOWN COMMAND (DITL-14) is held while BURNER A SEC. AIR FLOW < 18.7 % (row 22, M.3128): with the damper at 16 % the
  SA fan vane must come up (FICFA1081 16 %) so the burner air passes the limit.
- BURNER A ON P.B. (DITL-09 row 9): lighting cycle, BURNER A IN SERVICE in 25 s, FLAME DETECTOR ON, no MFT, all fans running.

## Findings for the owners (not changed here)
- Furnace draft (AOI, boiler.js / unit.js anIdDraft): with the ID fan at coupling 13 % and the damper loop in AUTO, the vane ramp gives up
  to +274 mmH2O and the damper loop takes minutes to bring it back (after the purge -30 ~ -40 mmH2O). The closed-vane leakage of the
  PA / SA fans is about 0.2 % of design (0.6 / 0.4 T/H) and the damper loss is Idelchik butterfly with qd NO-SOURCE: the draft is very
  stiff at Cold flows. Opening the ID damper with no air goes to -170 mmH2O (FURNACE PRESSURE L.L.). Physics is consistent with the
  laws used; the gain at Cold is the open point.
- FURNACE PURGE COMPLETED (DITL-02 output 15 / 16) is 1 for less than 45 s, then 0 (netlist behaviour; drawing not read here).
