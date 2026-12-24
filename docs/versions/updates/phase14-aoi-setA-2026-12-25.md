# Set A: air nozzle DP, as-built SH panels, counterflow SH / RH banks (AOI + KANA, 2026-12-25)

Ano ang nakikita ng operator: sa 45 at 90 MW ay umaabot na sa design ang main steam (45 MW 508.7 laban sa 507; 90 MW 539.8 laban sa 541),
mas malapit ang furnace DP sa Fig 9 at ang bed sa band. Sa 150 MW ay mas malaki ang SH spray (17.0 laban sa 12.4).
MAHALAGA: ang gain sa 45 / 90 MW ay nakasandal sa lumang panel anchor (62.5 MW, inayos sa Fig 10 spray, labag sa rule 0);
forward mula sa drawing ay mga 13 MW ang panels sa 45 MW. Hindi ito patunay na nahanap ang sanhi sa 45 MW.

Binago:
- boiler.js: air nozzle DP 550 mmH2O sa MCR PA, square law (FHI K1AU3-D2-0-003 R0 p.2), sa PA fan system.
- unit.js: ang furnace DP taps (windbox, E2-0-102 p.42) ay bumabasa ng bed + nozzles.
- cfb.js: bed reference 1092 + 15 = 1107 mmH2O = 131.9 t (D2-0-003); as-built SH panel geometry (K1AU3-B-0-003 p.7): 973.9 m2,
  lane 577.9 mm, beam 1.04 m, view factor 0.374, fgP 0.473 (CALC). Anchors hindi ginalaw.
- hx.js (KANA): finishing SH F3..F1 at reheater R4..R1 bilang counterflow sections (e-NTU, steam cp sa sariling pressure).

Sinubok: settled judge 150 / 90 / 45 MW laban sa main, parehong operator at simula
(/mnt/project-files/phase14/aoi-setA-judge-2026-12-25.md). Walang trip, hawak ang pressure.
Hindi sinubok: buong Cold run; ang efficiency rows sa steady na bed ay hinuhusgahan pa.
Natitira: panel duty sa 150 / 90 MW (lumang anchor), furnace exit sa 45 MW (ACCEPTANCE, Set A).
