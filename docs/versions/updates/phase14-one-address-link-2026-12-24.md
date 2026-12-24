# One memory address = one signal on every sheet; A / M on the flue gas bias damper stations (2026-12-24, YUI)

## One address, one signal (coordinator order 2026-12-24)
The same memory or input address (I. / M. / B.) is drawn as an input on more than one DITL sheet. In the DCS it is ONE signal
(CLAUDE.md rule 1). The app linked such rows only when the drawing wrote a FROM; a row with no FROM kept its own bit, so a press or a
field change at one sheet did not reach the other sheets.

- New QA check (`tools/trace/share.cjs`, run by `tools/trace/trace.cjs`, line `SHARED ADDRESSES`): every input address on 2+ sheets of
  the same station is set at each free row in turn and must be seen at every other free row. Count `share.notReached` is in the zero list
  of `tools/trace/baseline.json` (trace gate fails on any new one).
- Before (150 MW start, 2 min): 419 groups, 11 not reached: S2 I.040B / I.040C (turbine gland drain, DITL-52 / 53 / 116), S3 M.3209
  (condenser L.L., DITL-61A and its copy), S4 I.0171 / I.016A / M.1846 / I.0169 / I.0173 (limestone LS10 / LS20 / LS110 / LS212 / LS214 /
  LS230), S3 M.0882 / I.0570 / I.0571 (sand DITL-774 / 776 / 777). After: 419 groups, 0 not reached; the 150 MW run holds.
- The linker fix, once, in `src/world/world.js` build (no per-sheet patch):
  - the station of a sheet = its title block "STATION 10x" (sand 771 ~ 777 = 103, sootblowers 80x = 102, else the I/O list station of
    most of its tags). The same number in two stations is two signals (S4 M.0550 drum L.L. bypass is not DITL-72 M.0550 drain).
  - the rows of one address with no source of their own get one shared source `s`: a write at any of them is seen at all of them.
  - an outside source (an ABC output, another drawing's output) is copied to those rows only when every linked row reads the same source;
    a source from a sheet of the group itself (its own output fed back) is never copied (loop).
  - the drawing's FROM wins: a row that has a FROM keeps it and is not tied to the others. Lesson: the first version OR-ed the shared bit
    onto rows with a FROM; the air preheater rows DITL-25B 27 ~ 29 / DITL-44 (FROM 43-5x) then saw a stale bit and the sand test failed.
- Regress: sand, bottom_ash, ditl_sand, plant_sw_field_bits pass; limestone keeps its 2 old fails (PT-LM1811 / 1812 at rest, same as
  before the fix).

## HICHR1002A / B: A and M on the faceplate
- ABC-020 draws the R/H and S/H flue gas bias damper MAN stations (HICHR1002A S2-MDL031, HICHR1002B S2-MDL032) with "A/M" and an
  "AUTO-MV" leg, and the status addresses HICHR1002A.MAN / HICHR1002B.MAN. The faceplate had one MAN toggle and no AUTO, so the live
  line-up could not put them in AUTO (OPERATOR_GUIDE 5.12: HICHR1002A AUTO above 90 MW).
- `src/ui/hmi/hmi.js` MAN station: A (TAG.MAN = 0) and M (TAG.MAN = 1) on the same addresses as before; a station with no .MAN on the
  sheets shows neither.
- What the drawing does with them (ABC-020): HICHR1002A.MAN is the switch of the TICHR1002A A/M (AMT 36): HICHR1002A in MAN puts
  TICHR1002A in MAN. HICHR1002B.MAN goes through OR 110 (M.0179) to the AUTO input of HICHR1002A (AMT 40): B in MAN puts A in MAN too.
  The operator then presses A on each, in the order B, A, TICHR1002A (rule 10: back to AUTO only by the operator).
- Live test by clicks, 90 MW save `phase14/hot-down-90mw-2026-12-21.json`: HICHR1002A M then A, TICHR1002A A, then SV LOGIC (REMOTE):
  all took; HICHR1002B M put A and TICHR1002A in MAN, then A on B, A, TICHR1002A and SV LOGIC brought all back. Pictures before and after
  each press: `phase14/live-rehearsal-2026-12-23/hichr1002-auto-90mw/`.

## Live tool: the TCS CRT push buttons
- `tests/scenarios/phase12-cold/live.cjs` tcs: a CRT port (stage 3 ANN RESET `CRT:TCE050.TCE050_1_IKR` / `_IYS`) is pressed on the page
  Turbine operation of the Turbine station list (`src/station/station.js` TCS_GROUPS, card "Turbine alarm reset"). The tool still said
  the page was not in the list and the live roll stopped there (2026-12-24, save at roll pressure 60 kg/cm2).
