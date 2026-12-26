# Cold load: every store starts at the room (YUI 2026-12-26)

Found in the Cold to sync run by mouse (piece 1): with no fire, fans, oil or coal the bed of a Cold plant rose from 30 C to 123 C in
20 plant minutes, and read 177 C when the fans were started. The coordinator asked to close the whole class: every temperature,
pressure, level and stored heat left from 150 MW in the Cold load.

Cause: the Cold load starts from the 150 MW anchors and `anUnitCold` (unit.js) puts the plant cold; each store it missed kept its
150 MW value. Found by a drift audit (Cold load, Run, nothing started, 30 plant minutes: what moves or stays hot):

- cyclone lining hot face / back `Tcy` / `TcyB` 844 / 855 C, the gas leaving it `tgB` 316 C, the outlet thermocouples `tcCy` / `gCy`
  824 C. Since the doorway exchange of cfb.js (PR 970) this lining heat went into the bed.
- deaerator water `U.da.T` 158.9 C (TT-CD1104, TT-FW1010; the feedwater for the drum fill).
- HP heater shells and outlets `U.hpS[].T`, `hpT1` / `hpT2` / `hpD1` / `hpD2` 195 / 245 C.
- condenser `cdTs`: set to NaN ("start at the steady value"), which the first scan took from the 150 MW exhaust still in the turbine
  path: 100 C, held with no seawater, and passed to the LP heaters, the hotwell and the condensate (TT-CD1101 ~ 1122 at 100 C).
- LP heater tubes and shells `lpT` / `lpSh` (undefined, solved from the 150 MW extraction with no store: No.2 shell 95.9 C, No.3
  drain TT-HD1103 -101 C).
- bed ash cooler ash / water lags `bhX1` / `bhX2` / `bwX1` / `bwX2` (TT-BH1060-D1 817 C), generator `genT` (stator 90 C), aux
  cooling water `acT*`, seawater outlets `swToA` / `B`, turbine bearing metal `loM*`, `loThF` / `R`.
- the process temperature of ports no writer refreshes while nothing flows (`U.pt` dea, fw.eco_in, fw.spray_src).

Fix: the Cold load puts all of these at the ambient, like the bed and the seal pot. Warm and Hot restarts load their own saves on top
(made from a real 150 MW trip), so they keep their hot values.

Still OPEN (not a start value, so not fixed by the Cold load): the turbine steam temperatures read from the steam tables when no steam
flows: TT-MS1007 (anMsT, 100 C = saturation at 1 ata) and the extraction lines TT-TS1014 / 1018 / 1023 / 1027 (tbPath keeps the stage
enthalpies with no flow: 408 / 303 / 178 / 100 C). They come back after any shutdown too: a form change in the turbine path.

Test: `tests/regress/cold_ambient.js` (regress lane): the named stores at the ambient after the Cold load, EVERY temperature
transmitter of the field (64) within 2 C of the ambient after 600 s with nothing started (so a store added later that reaches a
transmitter is caught), the bed at the ambient. The OPEN five are printed on their own line. Before: 9 FAIL (22 transmitters off, bed
86.6 C after 600 s). After: ALL PASS.

## Live tool: a greyed START is not "already running"

Cold by mouse, piece 1 try 4 (with the fix above): BFWP A did not start, so the drum never filled. The faceplate showed START greyed,
because the start is blocked until the aux LOP has built the lube oil pressure (DITL-23A row 2, I.0090 LUB. OIL PRESS. LOW < 1.5
kg/cm2). The live tool (tests/scenarios/phase12-cold/live.cjs) read a greyed command as "already in that state". Now it counts it as
done only when the faceplate also offers the other command (START greyed with STOP to press = it runs). Otherwise it logs REFUSED with
the buttons it saw. The test operator (w1-warm-hot-light-off.cjs) now looks at the oil pressure and waits for it (read only, up to 120 s)
before it presses BFWP A START, as an operator does. In the earlier tries the click simply came late enough. A diagnostic run on the
same build started the pump (BFWP A 1).
