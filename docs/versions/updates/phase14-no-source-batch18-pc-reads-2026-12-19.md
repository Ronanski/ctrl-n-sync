# Phase 14 NO-SOURCE batch 18: PC reads with no new value (2026-12-19)

NO-SOURCE 150 -> 149.

- source.js (PA / SA fan limit): the old note "the fan curve taken flat, NO-SOURCE for its slope" is history. Phase 11 rank 10
  already replaced it with the vendor fan curve (D1-003) meeting the system curve (anFdCap). The note now says so. No value changed.
- elec.js (generator relays): the 24 1st step alarm delay 2.0 s is in the relay test record GEE-2015-0173 R1 (PDF p.14). The sheet
  does not draw that timer, so the contact stays the pick-up (1:1 with the drawing). The dropout ratio is not in the record: still NO-SOURCE.

- plantsw.js (pressure switches): K1AU3-E2-0-135 RA "Drawing of Pressure Switch" (WIKA list) gives the dead band of each switch.
  Furnace pressure PSLL / PSHH / PSHHH-FG1085 ~ 1087: 1 mmH2O (PDF p3; was 10 mmH2O with no source). PSL-IA1706: 0.2 kg/cm2 (PDF p4,
  tags p8; was marked ASSUMED, same number). The drum / hotwell / deaerator level switches keep 10 mm (NO-SOURCE). Test from the 150 MW
  start (st150): phase14-mft-causes furnace-hh / furnace-ll PASS (MFT at 5.5 s, right first out).

Read on the PC, nothing to close (no number in the document):
- Gland steam condenser O&M LM2-TCE-2016-6607: exhauster 10.6 m3/min at 690 mmAq; no gland clearance, so the LP gland air
  610 kg/h stays NO-SOURCE.
- IK4M sootblower manual N11639: travel 42.3 mm/s at 50 Hz (50.8 at 60 Hz, as the model), helix 101.6 mm. The open item is the air
  heater blowers (Clyde Bergemann), not this one.
- ESP PLC panel spec: panel data only, no watchdog or cycle times.
- Dryer data K1AU3-D1-0-065 (JMEC J2E-1500SN / J2E-400SN): no pressure drop printed.
- Generator data sheet GAE-2013-0136 R2: Xd 1.99 unsat / 1.81 sat and SCR 0.55 only; no saturation curve.
- Folders with "~" in the name (L27 instruments, L28 limit switches / AVR) cannot be opened by the PC link.
