# NO-SOURCE 137 -> 130: public sources and the PC read (YUI, 2026-12-23)

Source types: PLANT DOC, TCS SHEET, SISTER UNIT SETTING, MAKER DEFAULT, TEXTBOOK TYPICAL, DERIVED.

- cfb.js AN_FUEL: diesel C 86.4 / H 12.7 % (TEXTBOOK TYPICAL: Penn State FSC 430 "Typical Analyses and Properties of Fuel Oils",
  No. 2 column, https://personal.ems.psu.edu/~pisupati/fsc430/Combustion/FuelOil.html). Check, not a fit: HHV 141,000 Btu/gal at
  7.206 lb/gal = 10,870 kcal/kg, LHV 10,204 vs plant burner O&M 10,221 kcal/kg. Oil air 14.4 -> 14.3 kg/kg.
- unit.js AN_AS: gland PIs = TCS sheets TCA740 / TCA741 (331DM09788 p178 / 179, the Aug 2017 file; AOI PC check Y3): feed PV-GS1031
  set 0.28, unloading PV-GS1034 set 0.31 kg/cm2 G, 33.334 %/(kg/cm2), G 1.0, TI 20 s, limits 105 / -5 %. Was one split PI 60 / 15 s.
  Old saves: the unloading share of the old integral moves to the TCA741 integral.
- tcs-gen.js te 0.94 s (SISTER UNIT SETTING: Unit 3 DBE-19-0168 R1 p.34, "Exciter time constant (UN6080)", same UNITROL 6080
  cubicle; was 0.4).
- cfb.js AN_SP: hot face cp 1.21 kJ/kg K at 850 C (DERIVED: CAST 50 A Al2O3 51.2 / SiO2 44.5 / CaO 1.5 %, Calderys TDS in FHI L05
  p50, with NIST WebBook Shomate cp). Back (CAST XL 110 T) stays NO-SOURCE. Dynamics only (hot face lag 4.8 -> 5.8 h).
- unit.js AN_AIR: PA soft start 400 % FLA for 10 s (MAKER DEFAULT, HRVS-DN manual p.62-63; plant setting not found; was 300 %).
- plantsw.js: vibrating screen contact = no delay (BA-63 logic 130225C-BA63 Rev 1); contactor pick-up MODEL SCOPE (relabel).

Not found on the PC or public sites (stay NO-SOURCE): coal ash oxides, CAST XL 110 T data, M-3425A 24 dropout, ASD speed pulse
interval, AVR set point ramp. Blocked hosts: hubbell.com / hubbellcdn.com (Beckwith, 403), manualslib.com (403).

Tested (headless, start = #st150 save point, 12 plant min): gland header 0.277 -> settles at 0.310 kg/cm2 G (TCA741 set) in 3 min,
PV-GS1034 66 -> 64.9 %, no swing; TT-AS1017 and the seal pot temperature unchanged to 0.01 C.
