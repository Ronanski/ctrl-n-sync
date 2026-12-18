# 45 MW mahabang takbo, 3 h settle (2026-12-18)

- Save point: 150 MW start ng app (st150). `FULL_RUN=1 START=press45 node tools/accept/part1.cjs <html> 180 30`: 150 -> 45 MW sa TCS, PIC-COBM SV sa HB sliding line, 180 min settle, 30 min sukat. Walang trip.
- Resulta: `tools/accept/results/part1-45mw-2026-12-18.md`. Pasado: MS flow / pressure / temperature sa turbine, CRH, HRH flow / pressure, final FW, heat rate, coal, furnace gas out, total air.
- Bukas sa 45 MW: SH outlet pressure 97.90 vs FHI 100 (SV = HB 98.9 ata), hot reheat / RH outlet 497.0 vs DCS 488, economizer outlet 294.2 vs 299, bed 782.8 vs 720 ~ 770, efficiency 90.84 vs 88.5. ACCEPTANCE: Part 1 18 / 24, kabuuan 42 / 57.
- Tool: `START=<stage>` (diretso sa stage mula sa 150 MW start) at muling pagbukas ng HIC-ULD faceplate sa leg mula sa save (`FROM`), dahil nawawala ang faceplate kapag nag-load ng save.
- Hindi magamit: ang Cold start-up save sa 45 MW (2026-12-13) ay start-up pa ang ayos (HP heaters wala pa, limestone 0, presyon 128), kaya hindi ito batayan ng 45 MW na steady.
- Rule 9 sa 45 MW (team, 2026-12-18): target ng SH outlet pressure = HB case 7 98.9 ata - 1.0332 + main steam line drop 0.21 (AN_MSLN law sa 149.95 T/H) = 98.08 kg/cm²g; model 97.90, pasado. Ang test operator ay nagdadagdag na rin ng line drop sa SV ng PIC-COBM (gaya ng 126.58 sa 150 MW). ACCEPTANCE 43 / 57.
- Efficiency sa 45 MW (team, 2026-12-18): target kinuwenta ulit, `tools/accept/derive/eff-partload.py` (loss method mula sa FHI Tab 3, hangin at limestone ng DCS): 89.0 (dati 88.5, nawala ang kuwenta). Ang `part1.cjs` ay humuhusga na sa steady efficiency: steam / (fuel + stored heat na inilalabas sa window); sa 45 MW 1.76 MW pa matapos ang 4.5 h. 45 MW 89.7, pasado. ACCEPTANCE 44 / 57.
- Bed temperature sa 45 MW: hindi makukuwenta ulit mula sa docs (walang circulation rate / char split sa FHI docs ng repo); nananatiling bukas.
- Economizer outlet sa 45 / 90 MW: ang kuwenta ng target (`tools/accept/derive/eco-partload.py`) ay hindi nagsama ng continuous blowdown 15 T/H (MB-019) na dumadaan sa economizer; ngayon 295 / 288 (dati 299 / 290). Model 294.2 / 290.3, pasado. ACCEPTANCE 45 / 57.
- Reheat sa 45 MW: walang mali sa physics form (model RH mas mababa sa HB 505); ang 497 vs DCS 488 ay galing sa minimum ng RH damper (TICHR1002A MV low limit 50) at sa DCS SV na mas mababa sa design. Bukas pa.
