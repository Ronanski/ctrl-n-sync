# ID fan inlet damper: velocity pressure from the fan drawing (YUI, 2026-12-26)

**What changed (plant model, boiler.js AN_FD.ga.qd):** the velocity pressure of the flue gas at the ID fan inlet damper is now
30.0 mmH2O at the MCR gas flow (was 17.5 mmH2O, NO-SOURCE: an assumed 20 m/s duct).

**Source:** Cheng Chen I.D. FAN ASS'Y A-RF2-0582-01 Rev 0 (Fan Instruction Manual PDF p30): double inlet fan, inlet damper at each of
the two inlet boxes, inlet flange 4600 x 1000 mm clear = 9.2 m2. MCR gas 732.73 T/H at the spec-sheet density 0.8317 kg/m3 (879,300
kg/h / 17,621 ACMM at 150 C) = 26.6 m/s; 0.5 rho v^2 / 9.80665 = 30.0 mmH2O (calculation).

**Effect:** the damper stays near fully open at all loads (the fan speed controls the draft), so its loss stays small. The change was
held until the combined plant run of the air and gas path (AOI, run C3) judged it: C3 passed with this change in it.

**Checks:** no-source marks 83 -> 82 (baseline lowered). No logic, tag, alarm or link change (no MOC record).
