# Condensate / hotwell / deaerator level sa load change (Phase 14 Part 2, 2026-12-11)

Takbo: `tests/scenarios/phase12-cold/6-heaters-and-load-down.cjs` (heaters in service, 150 MW → 90 MW 30 min → 45 MW 30 min), na may tala bawat 10 min ng hotwell at deaerator level (`AN_CYC.levels()`) at ng level alarms ng app (alarm list).

Resulta: PASS ang stage (coal 89.7 T/H sa 150 MW, MSP 122.4 ~ 128.3, drum max 32 mm).

- Hotwell: -40 ~ +46 mm
- Deaerator storage tank: 29 ~ 174 mm
- Level alarms (hotwell, deaerator, condenser, storage tank): wala

| min | hotwell mm | DA mm |
|---|---|---|
| 10 | 2 | 104 |
| 20 | 41 | 39 |
| 30 | 43 | 35 |
| 40 | 26 | 69 |
| 50 | 6 | 100 |
| 60 | -4 | 100 |
| 70 | -30 | 170 |
| 80 | 15 | 70 |
| 90 | -8 | 103 |
| 100 | -1 | 98 |
| 110 | 34 | 48 |
| 120 | 24 | 69 |
| 130 | 8 | 74 |
| 140 | -13 | 103 |
| 150 | 15 | 61 |
| 160 | 2 | 80 |
| 170 | -40 | 93 |
| 180 | 4 | 51 |
| 190 | 3 | 73 |
