# Steam line transmitters with no steam flow: main steam at the turbine and the extraction lines (2026-12-26)

Found by YUI's Cold transmitter audit (PR 994, `cold_ambient` OPEN list). On a Cold plant with no steam, five transmitters read
100 ~ 408 C and held it: TT-MS1007 (main steam at the HP bypass tee) 100.0, TT-TS1014 (extraction II) 407.9, TT-TS1018 (III)
303.4, TT-TS1023 (IV) 178.0, TT-TS1027 (V) 100.0. Not a start value: with no flow the steam tables gave saturation at 1 ata
(`anMsT`) and the turbine stage ports keep the last stage enthalpy (`turbine.js` tbPath), so there was no steam to read.

Form (`unit.js` AN_LNW / anLineWall): the thermowell sits in the pipe, and the pipe wall is a metal store per metre, the same law as
`turbine.js` anPipeWall (steel, the steam inside by Dittus-Boelter, the lagging to the room). The reading is the steam above 5 % of
the line's design flow (the 5 % of anMsT), the wall with no flow, in line between. Per metre, from the piping documents:

- TT-MS1007, MS-1-001 18" SCH120 P91 (line list K1AU3-L1-0-011 R0 p36), loss AN_MSQ: C / UA 62 h, design flow 460 T/H.
- TT-TS1014, TS-1-002 8" S-40 P11, HW5 150 mm: 15.3 h, HP heater No.1 69.347 t/h (K1AU3-D1-0-036 p3).
- TT-TS1018, TS-1-003 12" S-40, HW4 125 mm: 19.2 h, deaerator 26.79 t/h (K1AU3-D1-0-038 p3).
- TT-TS1023, TS-1-004 16" STD, HW2 50 mm: 9.2 h, LP heater No.3 15.246 t/h (K1AU3-D1-0-037 p10).
- TT-TS1027, TS-1-005 18" STD, class HW15: 9.4 h with 50 mm, LP heater No.2 27.516 t/h (D1-0-037 p7). NO-SOURCE: the HW15
  thickness (the class rows read are HW4 ~ HW6); it sets only how fast this line cools after a trip.

Line sizes and classes: ISO list 1-ISO-TS (K1AU3-MM-1303 Rev 1); class thicknesses K1AU3-P1-0-001 p6. The Cold load puts the five
walls at the room (anUnitCold, U.lnW). A save without the state starts each wall at its steam reading (no jump on Hot / Warm).
The ports (what the heaters and the turbine use) are not changed: only what the five transmitters show.

Tested (local, from save points):
- Cold load, nothing started, 600 s (YUI's `cold_ambient` on PR 994 + this change, OPEN list emptied): all 64 temperature
  transmitters within 2 C of the room. ALL PASS.
- 150 MW start (st150): the five readings equal to the steam to 0.1 C (540.3 / 417.6 / 309.6 / 180.4 / 105.3 C); every line is above
  its 5 % flow, so at load nothing changes.
- Hot save (60 min after the 150 MW trip, its walls not in the save): no jump; the lines cool from where they stood at their own
  pipe time, extraction II 407.2 -> 395.1 C, III 302.3 -> 295.2, IV 175.2 -> 167.5 in 30 min; main steam (HP bypass 7 T/H, under
  its 5 %) 440.3 -> 430.0 C.
Not tested: the full lanes (CI).
