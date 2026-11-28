# Phase 11 KANA: drum pressure storage counts the steam in the risers (2026-11-29)

From the storage inventory (/mnt/project-files/phase11/kana-storage-inventory-2026-11-29.md).
- `src/analog/engine/unit.js` AN_STORE.cs: the steam in the riser / wall voids was left out of the steam-space storage. Volume 69.9 m3
  (AN_RISER, FHI P2S7 Tab 1) x void 0.23 at the 150 MW point (the same basis as Cw) = 16.1 m3 of saturated steam. d rho_g/dP is 0.887
  kg/m3 per kg/cm2 (IF97 at 139.6 kg/cm2 g), so 14.2 kg. cs goes 186 -> 237 T/H s per kg/cm2. The pressure storage at 150 MW goes
  375 -> 394 MJ per kg/cm2 (+5 %).
- Tested: 150 MW 20-min hold, headless built page. Steady: MST 541.1, RHT 538.5, spray 18.4, AH gas in 323.5.
- Not tested: a pressure transient. AOI runs the loop margin. This is a model change, so remake the save points.
