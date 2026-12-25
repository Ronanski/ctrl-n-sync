# Cold start: the gland steam lines at room temperature; gland header test from the TCS sheet (KANA, 2026-12-25)

- `src/analog/engine/unit.js` Cold start (anPlantCold block "aux steam and gland headers empty"): the aux steam temperatures TT-AS1001 /
  1003 / 1017 were put at the room, but the gland steam desuperheater line (TT-AS1015, AS-1-008) and the gland seal header (TEGS1002) were
  not. A Cold start kept their 150 MW values (TT-AS1015 263 C) and, with no steam, cooled them over the line's own 21,170 s, so the gland
  spray loop TICAS1017 read about 80 C at Cold. Physics: no steam in a cold plant, the metal is at the room (U.Tamb). Now TICAS1017 reads
  30.0 C at Cold with MV 0 and 100 % (`tests/regress/loop_source.js` Cold part: PASS).
- `tests/regress/as_page_values.js`: on load the gland header is spilled, the feed valve PV-GS1031 is shut (self-sealing) and the
  UNLOADING PI PV-GS1034 holds the header at its own set 0.31 kg/cm2 G (TCA741 = 331DM09788 p179, SG A033). The test expected 0.277 G,
  the FEED valve's set (PV-GS1031, TCA740 SG A039), which governs only while the feed valve holds the header. ALL PASS (12 min), into the
  lanes.
- Not changed: TT-AS1015 265 C at 150 MW is right (the aux header steam through the 5 mm warm-up orifice, PD-014).
