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
