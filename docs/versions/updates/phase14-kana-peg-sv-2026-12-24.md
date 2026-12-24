# Deaerator pegging set point 1.0 kg/cm2 g, DERIVED (KANA, 2026-12-24)

- PICCD1104 (ABC-056, PCV-AS1030) SV in the shared test operator is now `PEG_SV` 1.0 kg/cm2 g (tools/model/operator-values.cjs, new kind DERIVED). It replaces 1.5 in the saves, which was a screen value.
- Why there is no printed value:
  - ABC-056 takes the SV from the operator (COS diamond).
  - The only printed SV is 3.5 on M.0124 (turbine trip / 52G1 open / house operation, the T switch to 100 %). That is left as drawn.
  - The FHI deaerator O&M calls the aux steam a backup for a sudden depressurization. Its "1.5 bar abs" is the lay-up value of a shutdown under 8 days.
  - Source: SUZU PC read 2026-11-28 (ABC-056 sheet 53, PD-014 R2, line list L1-0-011, HB PPE-14-0725 R1 case 7, DA O&M).
- Derivation: HB case 7 (45 MW, minimum continuous load) runs the deaerator on extraction alone at 2.064 ata = 1.03 kg/cm2 g, with no aux steam. The SV must sit below that, so 1.0. One value for every load.
- Where the operator types it:
  - Cold stage 2, together with the aux steam header (pegging is the only heating steam before the extraction exists).
  - The on-load line-up (lineup150.cjs `abcSv`, base.cjs) for Cold, Warm, Hot and the live driver.
  - A Warm / Hot start comes to the sync with the trip SV 3.5 of M.0124 still in it, as drawn.
- Checks (short pieces from saves):
  - Before sync (phase12/cold-3600rpm-before-sync-2026-12-04, 20 min): pegging 24 T/H, deaerator water 52.5 -> 82.1 C, vented below 100 C (water below its boiling point at the feed pump suction).
  - Light-off (phase12/cold-two-burners-22ksc-2026-12-01, 20 min): the aux header has no steam yet (0 T/H at 100 % valve), deaerator 86 -> 91 C from the condensate.
  - 45 MW (phase14/app-now-45mw-lineup-fixed-2026-12-24, AOI PR 918 build, 40 min): the valve closes by minute 10 and stays at 0 % (largest 30 s move 1.3 %, only while closing). Deaerator 1.15 kg/cm2 g, 122.4 C, on extraction 5.8 T/H (HB case 7: 5,793 kg/h from extraction).
