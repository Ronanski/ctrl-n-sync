# Phase 14 row 78: ATS move, part 1 = the load on the grid runs on the TCS sheets (2026-12-12)

What the operator sees: on the grid the turbine valves now follow the TCS logic sheets themselves. The FLOW DEMAND, GOV SET and LLM SET on
the TCS pages are the values that move the CVs and ICVs (one path). Before, the plant model ran its own copy of the governor (a PI on
TARGET MW - GEN MW, an LLM follow and the CV split) next to the sheets.

Changed:
- `turbine.js` anTbFlow: reads TCE206 ADD 010 FLOW DEMAND, TCE214 MT 003 / 013 ICV demands, TCE196 I 005 GOV SET, TCE205 I A007 LLM SET,
  TCE206 A 044 LOAD LIMITING and TCE207 CMP C004 (ICV TO CV TRANSFER). The CV share = (flow demand - CV OPENING BIAS) / (1 - bias), so each
  CV lift is the TCE212 FG of the sheet. The old model loop (AN_TCE195) and its comments are deleted.
- `tcs.js`: tcsGovLlm deleted. The CRT GOV SET / LLM SET commands (raise, lower, set, man, auto) now go into the sheets' CRT OPE INC/DEC
  macros (TCE196 004 LME025, TCE205 006 LME026): manual = SYNCHRO held with the set value SV-C (`tcs-sheets.js` tcsShSv).
- `tcs-dcs.js` tcsGovSeed / tcsGovStale and `tcs-sheets.js` tcsShBind: a plant on load whose sheet memory never ran the governor
  (the 150 MW start, older saves) has the governor memories set from the plant (GOV SET = flow demand, LLM 102 %, DCS CONTROL MODE,
  L-RATE = the ATS rate, IP->HP transfer done) and settled 48 slow scans, so the sheets take over without a bump.

Tested (headless and browser, 150 MW start):
- 150 -> 135 MW through CCS: plant flow demand = sheet FLOW DEMAND at every sample (96.38 -> 90.42), MW followed the target 151 -> 135,
  CV(A) lift 73.8 -> 47.5 %.
- GOV SET 80 % from the CRT: sheet GOV SET 80, MANU 1, MW 151 -> 129.4; LLM SET 70 %: flow demand 70 (low select), MW -> 106; AUTO on both
  releases the macros.
- Static checks: no-fit, one-path, u-const, no-snapshot (250 -> 249), no-source (241 -> 240), TCE tests.

Not yet (next parts of row 78): roll speed and house load / PLU on the sheets, the ATS step program, the DCS CONTROL MODE emulation in
`unit.js` (tb.perm).
