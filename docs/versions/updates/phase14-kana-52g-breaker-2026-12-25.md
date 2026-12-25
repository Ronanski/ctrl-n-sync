# The generator breaker 52G as its own device (KANA, 2026-12-25)

## Change
- **52G is a device** (`src/analog/engine/elec.js` `an52gTrip` / `an52gStep`). A trip of 52G is now a COMMAND, and the contacts part after the breaker's rated interrupting time. The generator current stops only then.
  - The turbine trip (ST TRIP, IBD TA-6) gives the command (`src/analog/engine/unit.js`, trip block). Before, the same scan set the machine off and 52G open.
  - 86G-A / 86G-B give it too: the GMCB trip coils 1 / 2, "C.B. Trip 1 / 2 Command from GPP" (`src/analog/engine/gen-panel.js`).
  - The 75 ms fit inside one 0.5 s scan, so a normal turbine trip opens 52G when it did before.
- **Fault** `gen.52gbf` (`src/world/world.js`, Plant menu group "Electrical and generator"): "Generator breaker 52G fails to open on a trip". The coils are energized and the contacts stay closed.
  - The steam is gone and the shaft power falls below the losses. The generator MOTORS from the grid: MW = shaft power − losses, about −2.9 MW at 150 MW start (`anGenW`, no new number).
  - The existing reverse power relay 32 (GEE-2015-0173 p.16, 2nd step −0.013 pu = −2.3 MW, its 10 s timer d32 on SH-G-5A / 6A) operates 86G-A and 86G-B. Their trip command finds 52G still stuck.
  - The operator clears it by opening 52L1 (Plant menu, Trips). The machine then has no source: 86G has opened the field breaker 41 (GEE-2015-0173). Its current is zero and the turbine coasts down.

## Sources
- Rated interrupting time 75 ms: GMCB nameplate, ALSTOM FKG1N 13.8 kV, K1AU3-E1-0-115 p5 (VS173629NPD01D sheet 2). Source type: DESIGN-SRC, maker nameplate.
- Trip and open commands of the GMCB: control terminal list, K1AU3-E1-0-115 pp70–74 (Trip 1 / 2 from the GPP, Remote Open 1 / 2 from the SYN).
- 52G open by ST TRIP: IBD TA-6 (310SD03-743 sheet 4 E-1), as before.

## Drawing finding: 50BF / 86BF belongs to 52L1, not to 52G
- The 50BF / 86BF of K1AU3-E1-0-105 is in RCP 2310, the panel of GCB2310 = 52L1.
  - Schematic (2) A07: 86BF trips GCB2310 and GCB2320.
  - 50BF is started "FOR 87T 50BF LOGIC" and "FOR 50/51, 50N/51N 50BF LOGIC" (X31-5 / 7).
  - Schematic (4) A09: 86BF2310 goes to the GPP "50BF-86BF OPERATED" for gen. protection A / B (GEE-2015-0173 rows 30 / 65), the GCP, the NGCP trip coils, the HBT12 trip circuit and TCS-5.
- No breaker failure relay for 52G itself is in the papers read. The MHPS GPP drawing 7X7SKB1104 (GA182 / GA193) is not on file.
- So a stuck 52G has no automatic clearing in the model: the operator opens 52L1.
- TCPn054 B5 / B6 (50BF-86BF) stay 0. They are built with the 52L1 breaker failure, after the 6.9 kV bus transfer HBT: opening 52L1 on 86T / 86AT needs the HBT to keep BUS 1AM fed.

## Open
- The 50BF current pickup and time delay: not printed in any document read (E1-0-105, E1-0-106, E1-0-115, GEE-2015-0173, GSE-2013-0083).
- Not modelled: after 52L1 opens on a stuck 52G, the contacts are closed with no current. The model takes the normal open path, so the 52G indication reads open from then on.

## Test
`tests/regress/gen_52g_breaker.js` (regress lane), from Start at 150 MW (`AN.plantLoad150`). 8 of 8 pass:
- a normal turbine trip: 52G open and MW 0 within 2 s, as before, and 86G-A / B are left alone;
- "52G fails to open": 52G stays closed, and the generator motors (−2.1 MW at 2 s, −2.9 MW after);
- the 32 relay operates 86G-A and 86G-B, and 52G stays closed;
- 52L1 open by the operator: current zero, and the turbine coasts down (3587 → 3467 rpm in 20 s).

No change to the existing trips, on the same 150 MW start:
- passed: `gen_panel.js` (86T, generator trip) 14 / 14, `gen_unit_transf_87t.js` 11 / 11, `gcb.js`, `soe.js` and `tcs_cmd_refused.js`;
- `unit_trip.js` (MFT / turbine trip): see the PR.

MOC: no controlled item changed (`node tools/moc/moc.cjs`).
