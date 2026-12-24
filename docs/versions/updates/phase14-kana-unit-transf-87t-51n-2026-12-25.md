# Unit transformer protection 87T / 51N (KANA, 2026-12-25)

## Change
- **Faults** (`src/world/world.js`), in the instructor group "Electrical and generator":
  - `gen.87tu`: unit transformer TR-1A1 internal fault (87T differential operates);
  - `gen.51nu`: unit transformer TR-1A1 6.9 kV earth fault (51N neutral overcurrent operates).
- **Lockout 86AT** (`src/analog/engine/gen-panel.js` `tcsLo86`). Either fault operates 86AT, and 86AT stays until it is hand reset.
  - 86AT gives "UNIT TRANSF./6.6kV SWGR (87T,51N) OPERATED" to 86G-A and 86G-B. Those then open 52G and trip the turbine through IBD TA-9 inputs 17 and 19, the same path that 86T takes.
  - RESET is refused while the fault stands.
- **TCS input** (`src/analog/engine/tcs-tpc.js`): TCPn052 B5 / B6 (UNIT TRANSF. PROTECTION OPERATED GEN. PROTECTION A / B (87T,51N), to TCE084) now read 86AT. Before, they were held at 0.

## Sources
- K1AU3-E1-0-106 (ABB XZS1-11832-A01-I2-S, 6.9 kV incomer):
  - sheet 1, single line: the RET670 on the incomer from TR-1A1, BCT 4000/5 A, the CT of NGR-1A1. Its output trips the generator breaker and GCB2310, goes to RCP2310 and initiates HBT.
  - sheet 23, RET670 terminal diagram: 86 AT2 trip, "87T/51/50N/51N TR1A1 Heavy Fault", "87T Trip" and "51N Trip" to the GCP, GPP and TCS.
- K1AU3-E1-0-105, RCP 2310 schematic (2) A07: "87T/51N TRIP" into the GCB2310 trip circuits.
- GEE-2015-0173 R1, sequence test rows 31 (group A) and 66 (group B): "UNIT TRANSF./6.6kV SWGR (87T,51N) Operated" goes to 86G-A / 86G-B, 52G, 52L, 41 and the TCS.

## Open (not printed in any document read: E1-0-105, E1-0-106, GEE-2015-0173, GSE-2013-0083)
- The RET670 settings: the 87T minimum operate current and slopes, and the 51N pickup and time delay. The fault in the zone operates the relay in the scan it stands; no time delay is modelled.
- The 6.9 kV bus transfer HBT is not modelled. BUS 1AM stays fed, as it would after a good transfer.
- 50BF breaker failure (TCPn054 B5 / B6, rows 30 / 65) is not built. In the model, a turbine trip opens 52G in the same scan (unit.js), so a breaker that stays closed cannot be shown yet.

## Test
`tests/regress/gen_unit_transf_87t.js` (regress lane), from Start at 150 MW. 11 of 11 pass:
- 87T operates 86AT, 86G-A and 86G-B;
- TA-9 PROTECTION A and B are on;
- the turbine trips and 52G opens;
- MW is 0 after 60 s;
- STN101 M.3200 is on, and BU-CMD M.2013 puts the boiler master in MANUAL;
- RESET is refused, then accepted after the fault is cleared;
- 51N does the same.

`tests/regress/gen_panel.js` still passes 14 of 14.

MOC: no controlled item changed (logic sheets, tags, alarm groups and link files are untouched; `node tools/moc/moc.cjs` PASS).
