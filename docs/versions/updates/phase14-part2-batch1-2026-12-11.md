# Phase 14 prep: ACCEPTANCE Part 2 batch 1 (2026-12-11, YUI)

Ang Estado ng Part 2 ay galing pa sa 2026-11-24. Binasa ulit sa main gamit ang mga gate at isang bagong sukat; walang binagong "Pasado kapag" o tolerance.

| Row | Dati (11-24) | Ngayon (12-11) | Basehan |
|---|---|---|---|
| HMI pages at faceplates | MAY, kulang ang approval bawat page | TAMA: 33 / 33 aprubado ng user (11-27 "Approve lahat") | phase9-gate, PHASES row 9 |
| Starting points | MAY, HP metal hindi pa sinusukat | TAMA: 4 na simula; Cold / Warm / Hot umikot sa ATS hanggang 150 -> 90 -> 45 MW | instructor gate, Phase 12 PR 825 / 826 |
| I/O tags | KULANG 476 walang kabit | MAY: UNLINKED 0; 129 nasa drawing pero wala sa row, 15 walang source, 8 hindi tiyak ang station | trace 150 MW 2 min |
| Equipment | KULANG, hindi pa nabibilang | MAY: 341 / 349; 8 wala sa anumang flow diagram | phase9-gate |
| Alarms | KULANG 116 tag | MAY: 717 / 717 nakatala; 25 nakatayo sa 150 MW | phase10-gate, bagong `tools/accept/standing-150.cjs` |
| TCS logic | KULANG tcs.js pa | MAY: 419 / 419 sheet; ATS sequence nasa tcs.js pa | tce-complete |
| Control loops | KULANG | MAY: PID A / M 56 / 66, force manual 68 / 68 | pid-am, force-manual |
| Values na walang source | 217 / 24 | KULANG: 284 marka, snapshot lines 250 | grep, no-snapshot |

Bilang: Part 2 TAMA 13 -> 15; kabuuan 29 -> 31 pasado, 26 natitira.

Bago: `tools/accept/standing-150.cjs [MIN] [out.json]` = listahan ng alarm line na nakatayo sa steady 150 MW (AN.laneAlm), bawat 10 min.
