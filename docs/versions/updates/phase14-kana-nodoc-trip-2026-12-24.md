# Start-up and trip values with no document, batch 1: oil pressure lag (KANA, 2026-12-24)

- Lube oil header pressure after a pump stops (tcs.js TCS_OIL.tau): was a 1.5 s lag, NO-SOURCE. Now CALC 0.74 s, written beside the value:
  - the oil is stiff, so the header follows the pump head, and a centrifugal head goes as the speed squared;
  - a stopped MOP coasts against its own load torque: the speed falls as 1 / (1 + t / tc) with tc = J w0^2 / P, and the head reaches 1 / e at 0.65 tc;
  - w0 = 377 rad/s (3600 rpm); P = 75 kW, the MOP motor rating (Operation Manual p.31 / lube oil unit); J = 0.6 kg m2 from a maker catalogue for a 75 kW 2 pole IEC 280 frame motor;
  - tc = 1.14 s, tau = 0.74 s. A shaft power below the rating gives up to about 1.3 s; 0.74 s is the short end.
- Tests: TCS oil desk tests and the TCS motor lane pass. tests/regress/plant_utilities.js fails one Cold roll case on the gland steam criterion 1.10; it fails the same way without this change and is not in the Checks.
- Shell expansion (tcs.js c.sexp): was 0.02 mm a C, NO-SOURCE. Now DESIGN (sister unit, same SF-33.5 150 MW design, MHPS maintenance manual 2-1-2 p.65 / p.71): free expansion cold to hot at No.1 bearing 24.0 mm, from the fixed point at the LP centre (5,712.5 mm to No.1 bearing). CALC: linear in the casing outer wall rise from 30 C to the rated main steam 541 C, 0.047 mm a C. Check without the casing grade (not in the docs): 8.2e-6 per C at the first stage metal rise, below a Cr-Mo steel's 12 ~ 13e-6 because the casing mean runs cooler. The ATS 3 mm (after the 1800 rpm soak) is now reached at about 94 C of casing metal; the soak also needs the metal above 170 C, so the soak end does not move.
- Open NO-SOURCE marks 94 -> 92 (baseline lowered).
- Still open in this group:
  - LP hood windage law and spray share (tcs.js): needs a windage estimate of the last stages at no load;
  - reheat warming line (turbine.js AN_HRW): needs the warming line size and pipe insulation; its rest value 228 C is a screen value (Rule 0) and must be replaced too.
