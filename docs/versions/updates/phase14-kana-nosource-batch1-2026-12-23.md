# KANA 2026-12-23: values with no document, batch 1 (my half of the KANA / YUI split)

Split (with YUI, /mnt/project-files/phase14/no-source-split-kana-yui-2026-12-23.md): KANA 75 lines (pipes, volumes, masses, vessels,
pumps, heat exchangers, bearing / motor running values, line losses), YUI 62. Count (tools/check/no-source.cjs): 137 -> 127.
Every value keeps its number; only its source is now written. Plant model behaviour unchanged (comments and labels only).

Closed, by source type:
- STANDARD / TEXTBOOK (typical, not plant data):
  - model/cooling.js AN_BAS rho 1,000 kg/m3: bottom ash dry unit weight 720 ~ 1,600 kg/m3, US FHWA-RD-97-148 (Coal Bottom Ash).
  - unit.js motor fixed-loss share 0.36: efficiency peak near 75 % load, US DOE fact sheet DOE/GO-10097-517
    "Determining Electric Motor Load and Efficiency".
  - unit.js motor no-load current 0.30 pu: EASA "No-load current basics" (about one third of rated current).
- DERIVED (first principles): model/cooling.js make-up header friction on recirculation = none (each pump recirculates from its own
  discharge, no flow along the header); unit.js bed thermocouples read one well-mixed bed (no spread applied).
- TRAINER SETTING (not plant values): unit.js coal lot sizes and loop times (they move nothing while both spreads are 0); hx.js the
  economizer bank of the instructor's tube leak fault.
- One mark per value (the same value was marked on two lines): unit.js G17 (the RO orifice bore, kept at the constant), unit.js PAF /
  SAF / FA blower running values (kept on the IDF lines), model/cooling.js priming (kept at etPrime / etPrimeT).

Waiting on the PC (one batched read by AOI, list /mnt/project-files/phase14/kana-nosource-pc-request-2026-12-23.md): tube wall,
condenser and air ejector size, expansion tank, seawater line elevations, furnace tap elevations, heater tubes, ash cooler, motor
data sheets, drum cyclones, sootblower lance, fly ash tanks, bypass line sizes, booster pump starter.
Left alone on purpose: boiler.js and cfb.js (AOI's load legs running).

Tested: build; tools/check/no-source.cjs PASS (127, baseline updated). No physics change, so no load run.

## Batch 2 (same PR): 127 -> 120, from the PC read of 2026-12-23 (AOI, private project file
phase14/kana-nosource-pc-reads-2026-12-23.md; numbers and page cites only here)
- PLANT DOCUMENT: unit.js AN_TL tube wall 5.08 mm furnace wall / 4.2 mm economizer (K1AU3-B-0-001 R2 p.4; was one 6 mm): the
  rupture cap of the instructor's tube leak is now 57 / 48 holes (was 53). unit.js furnace DP tap heights (K1AU3-E2-0-102 p.9 / 11 / 42).
- DERIVED from plant documents: model/cooling.js expansion tank fill rate = 20 T/H (MB-024) over the T-1109 section (ID 1730 mm,
  K1AU3-T-0-101 R4 p.3) = 0.0024 m/s (was 0.003); model/cooling.js bottom ash cooler with no water: tauS = Cm / (h A), casing
  762 mm x 9 m (K1AU3-D1-0-006 R0 p.4), h = free convection (Holman simplified, horizontal cylinder in air) + radiation = 11.2 W/m2 K
  -> 12,600 s (was 1800 s); fw.js HP heater level: no tube row is in the water surface at the normal level (tube layout O&M p.50).
- History: unit.js vacDn (nothing reads it since the condenser became an air mass balance).
- Still open from this read (physics work, not a label): the seawater outlet line to the siphon pit and the header elevations
  (they need the siphon hydraulics of the seawater model), LP heater lag (data for No.1 only; No.2 / No.3 needed), heater bypass
  split (line sizes known, tube-side DP not), motor running temperatures (data sheets give class F limits, not running values).
  Not found on the PC: fly ash filling time / delay t, booster pump Y / delta time.
Tested (save point "Start at 150 MW"): tests/regress/mu_ccw_model.js ALL PASS; tests/scenarios/phase12-faults.cjs tl.ww / tl.eco PASS;
tests/regress/ashcool.js has the same 3 FAIL on main without this change (old test, not in Checks), so not from this batch.
