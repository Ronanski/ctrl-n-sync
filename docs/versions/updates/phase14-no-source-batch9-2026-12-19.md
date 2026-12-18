# Phase 14: NO-SOURCE batch 9, cyclone lining gas film (YUI 2026-12-19)

- cfb.js / unit.js: ang init na pumapasok sa refractory ng cyclone mula sa gas ay convection + radiation na, ang parehong batas ng upper furnace walls (anBbUag): h = hcUp + fwUp x eps x sigma x (Tg^4 - Tf^4) / (Tg - Tf), eps = WSGG emissivity ng CO2 + H2O gas (hx.js anHxEps) sa beam length ng cyclone 3.6 V / A = 0.9 x 7.89 m = 7.1 m (P2S4). Dati: fixed na h 0.1 kW/m2 K (hA 120 kW/K), NO-SOURCE.
- Bilang: 166 -> 165.
- Sinubok: 150 MW save point (st150) 6 min headless: furnace gas 858.6 C, lining 858.5 C, gas papunta sa backpass 902.3 C, 151 MW (pareho, babad na ang lining sa steady). Ang epekto ay sa pag-init / paglamig ng lining (start-up, load change); hindi pa sinubok ang mahabang start-up (Cold).
