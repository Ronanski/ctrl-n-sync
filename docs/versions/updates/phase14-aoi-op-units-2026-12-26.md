# Phase 14 AOI 2026-12-26: the hand-firing test operator reads the PIC-COBM PV

What changed (`tools/accept/part1.cjs`, test tool only, no app change):
- Below 220 T/H main steam both masters are MANUAL by the drawing (ABC-001C BU-CMD M.2013 / M.2016), and the test operator fires
  HIC-BM by hand. It read the turbine-inlet Pms in ata against the PIC-COBM set point in kg/cm2g (about 0.8 apart at 45 MW), so
  the firing aimed that much high. It now reads the PIC-COBM PV (SH outlet, kg/cm2g), as the judge guard does (PR 972).
- Gains, trend term and press steps unchanged.
Effect: changes the 45 MW results of the judge; merged after KANA's PR 970 legs (run with the old operator), then the app-now 45 MW
window is repeated once with the guard on.
