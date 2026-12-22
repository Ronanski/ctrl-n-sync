# Phase 14 AOI: hot reheat temperature at the turbine after the line heat loss (2026-12-23)

## Ano ang binago
- `src/analog/engine/unit.js`: bagong `AN_HRQ` at `anHrT`. Ang IP turbine inlet ay ang reheater outlet steam MINUS ang heat
  loss ng hot reheat line (insulation class HW6, K1AU3-P3-1-002 R7; kapal FHI K1AU3-P1-0-001; haba HRH BOM K1AU3-MM-102 R3;
  loss per metre MHPS TDA-15-046 R2 / JIS A9501, parehong batas ng main steam line `AN_MSQ`): 87 kW sa 538 °C. Throttled sa
  turbine end (PT-HR1003) na may line drop `anHrDrop`. Dati: reheater outlet mismo ang pumapasok sa IP.
- `src/analog/engine/turbine.js` / `ports.js`: ang port `hrh` ay may temperatura na (T sa IP inlet).
- `tools/accept/part1.cjs`: Thr = temperatura ng port `hrh` (dati ang reheater outlet).

## Sinubok (save point: phase14/cold-45mw-hold-rem-2026-12-23, 45 MW normal line-up, 3 min)
- RH outlet 489.9 °C, hot reheat sa turbine 488.7 °C (-1.2 °C sa 138.5 T/H). Sa MCR ~0.35 °C (RIN read).
- Guards: no-fit 0, one-path PASS, u-const PASS, no-snapshot 249.

## Hindi sinubok
- Buong load sweep (susunod, isang takbo para sa lahat ng pagbabago).

## Dagdag: legs mula sa save points (tools/accept/part1.cjs)
- FROM_STAGE: ang save point ng app (walang leg state) ay nagsisimula sa stage na iyon; STOP_STAGE: humihinto ang leg kung saan
  magsisimula ang stage; SAVE_END: tinatabi ang dulo para sa susunod na leg; SETTLE_CRIT=1: humihinto ang settle kapag steady
  (15 min man lang, saka sa huling 10 min: SH / RH outlet < 1 °C, bed < 2 °C, MSP < 0.5 kg/cm2), hanggang SETTLE min. Para manatili
  ang bawat leg sa ilalim ng 2 h na plant time (save-point rule), walang FULL_RUN.
- Sa simula ng bawat leg, REMOTE ang SV ng TICHR1002A (S2-LN6), gaya ng AICFG112.
