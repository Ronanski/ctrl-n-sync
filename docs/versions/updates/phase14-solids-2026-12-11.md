# Phase 14 Part 2: coal, limestone, sand, bottom ash, fly ash (2026-12-11)

- New `tests/scenarios/phase14-solids.cjs` (headless): at 150 MW the coal feeders, limestone rotofeed, screw coolers and sand system stand as their DITL sheets say, and an MFT stops the coal feeders (1.5 s, coal 0 at 4 s), the rotofeed (limestone 0 at 2 s) and gives the sand MFT BOILER STOP, the coolers keep their AUTO SEQUENCE. 10 / 10 PASS.
- ACCEPTANCE row "Coal, limestone, sand, bottom ash, fly ash" = TAMA (with ditl_ba, ditl_sand, hx_ash_press, pkg-modbus). The ash cooler outlet ~31 C at 150 MW is the physics of the cooler at 0.6 rpm (low ash flow, NTU 12), not a bug.
