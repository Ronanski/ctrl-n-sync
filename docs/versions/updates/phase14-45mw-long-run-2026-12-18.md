# 45 MW mahabang takbo, 3 h settle (2026-12-18)

- Save point: 150 MW start ng app (st150). `FULL_RUN=1 START=press45 node tools/accept/part1.cjs <html> 180 30`: 150 -> 45 MW sa TCS, PIC-COBM SV sa HB sliding line, 180 min settle, 30 min sukat. Walang trip.
- Resulta: `tools/accept/results/part1-45mw-2026-12-18.md`. Pasado: MS flow / pressure / temperature sa turbine, CRH, HRH flow / pressure, final FW, heat rate, coal, furnace gas out, total air.
- Bukas sa 45 MW: SH outlet pressure 97.90 vs FHI 100 (SV = HB 98.9 ata), hot reheat / RH outlet 497.0 vs DCS 488, economizer outlet 294.2 vs 299, bed 782.8 vs 720 ~ 770, efficiency 90.84 vs 88.5. ACCEPTANCE: Part 1 18 / 24, kabuuan 42 / 57.
- Tool: `START=<stage>` (diretso sa stage mula sa 150 MW start) at muling pagbukas ng HIC-ULD faceplate sa leg mula sa save (`FROM`), dahil nawawala ang faceplate kapag nag-load ng save.
- Hindi magamit: ang Cold start-up save sa 45 MW (2026-12-13) ay start-up pa ang ayos (HP heaters wala pa, limestone 0, presyon 128), kaya hindi ito batayan ng 45 MW na steady.
