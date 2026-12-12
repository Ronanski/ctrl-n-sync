# Phase 14: values with no source, batch 1 (251 -> 245, 2026-12-12)

- `src/analog/engine/unit.js` AN_AS: gland desuperheater spray TCV-CD1126 full open 300 -> 8,000 kg/h = its design flow, condensate MB-016 item 18 (8 T/H), the same basis as MV-MU1001 = MB-016 item 20.
- `src/analog/engine/unit.js` AN_AS: TT-AS1001 pipe node = line AS-1-002 12" S40, 8.222 m (isometric K1AU3-MM-2304 p11, TE-AS2001 on it): Mc1 300 -> 321 kJ/K (655 kg steel), UA1 0.05 -> 0.0074 kW/K (0.895 W/m K of the 12" lines x 8.222 m). The header node no longer counts that line twice: Mc3 2818 -> 2497 kJ/K, UA3 0.106 -> 0.0985 kW/K.
- `src/world/ditl150.js`: XVCD1125 (condensate to the gland steam desuperheater) shut at 150 MW, source = Hitachi HB case 1: the unit self-seals, no aux steam feeds the gland header, so the desuperheater has no steam to spray.
- `src/analog/engine/unit.js`: a comment of a removed back-pressure law (0.85 LP efficiency NO-SOURCE) is gone; the LP end is the turbine.js steam path (lp4 group from the HB).
- `src/analog/engine/model/cooling.js` AN_BAC: bottom ash cooler ash cp 0.84 (room value) -> 1.144 kJ/kg K = the bed solids of cfb.js (anBedCp, quartz, NIST Shomate), mean over the Rauma spec range 250 ~ 920 C; UA re-derived from the same spec max case: 1.34 -> 1.82 kW/K (normal case check: ash out 88 C < 150).
- Still NO-SOURCE here: TCV-CD1124 spray capacity, G17 (TT-AS1017 position not in any drawing).
- `tools/check/no-source-baseline.json` moved down.
