# Bounds for the three start-up set points with no document (KANA, 2026-12-24)

The values do not change. They stay NO-SOURCE, and each one now names the limits the logic and design data do give.

- LP_BYP_SV (PICHR1003 LOCAL before the sync, 7.6):
  - Floor, from the logic: TCS criterion 1.5 REHEAT STEAM PRESS. NOT LOW, TCA532 CPL A003 HL / LL 7.0 barg = 7.14 kg/cm2 g, the same for every start type. The roll waits on it.
  - After the sync the drawing sets the SV itself: S2-LN12(first stage) + 5.1, ABC-052.
  - The 0.46 margin above 7.14 has no source.
- AUX_STEAM_SV (PICAS1004, main steam supply, 10):
  - Band 7.0 to 11 kg/cm2 g. 7.0 is the MHPS minimum for HP prewarming and gland seal. 11 is the header operating pressure on the line list, which is the cold reheat supply.
  - The split between the two supplies is still missing.
- RH_BLOWOFF_SV (PICHR1391 AUTO at load, 35.5):
  - The PV is the hot reheat pressure SI0180.
  - Floor: the FHI RH outlet 35.1 kg/cm2 at MCR, so the valve stays shut at every load. The app holds 33.9 at 150 MW.
  - Ceiling: the reheater safety valve set pressure, which is not in the docs.
- Still needed: the Hitachi / MHPS start-up reheat curve, the PCV-AS1010 sizing sheet, and the RH safety valve set pressures.
- PC filename search (2026-12-24):
  - The PCV-AS1010 sizing sheet (Copes-Vulcan) sizes the main steam supply to hold the header at 11.0 ~ 11.4 kg/cm2 g. That is the same header pressure as the cold reheat supply, so no split is printed and AUX_STEAM_SV stays NO-SOURCE. A value of 11 would let the main steam supply open at load, where the header sits near 10.2.
  - The section I safety valve manual (GE Consolidated 1700) is the generic maker manual, with no set pressures. The RH safety valve set pressure is still open.
