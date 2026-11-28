# Phase 11 AOI: the cold furnace pressure from the fan physics (Rule 0, item 6 of batch 2)

What changed (unit.js):
- The start-up procedure's cold furnace law is deleted. It was fp = -A x speed^2 + Kq x (air / 406)^2, fitted to the PR-OPE-5002 IDF / PAF start-up (13 % / 16 %, -15 mmH2O).
- The new function anIdDraft computes the furnace pressure the ID fan holds (anIdPf, D2-003 losses and the p157 fan curve), including the air the draft itself draws in:
  - With the SAF stopped, air comes in through the open SA path (D2-003 SA system loss, 521 mmH2O at 236.95 T/H, square law). The DITL-25A IDF start line-up has row 5 M.3113 SAF VANE OPENED.
  - The PA path opens only once the suction exceeds the bed weight.
  - FA path and casing inleakage: NO-SOURCE, left out.
- The furnace pressure is the point where the ID fan flow equals that air.
- At 150 MW nothing changes, because the SAF is running.
- Tburn0 / Tburn1 are tagged SOP-SOURCED (held: no char kinetics for this coal in the docs).

Results at a cold bed (100 t), IDF alone at coupling 13 %:
- Inlet vane closed (DITL-25A row 6 M.3117, the start line-up): -0.9 mmH2O.
- Inlet vane 100 %: -226 mmH2O. The pressure switch L.L. is at -267 (alarm list PSLL-FG1085).
- Vane 100 % and MV 20 % with the SAF still stopped: -303, which trips. That is the operator's or the PICFG108A loop's doing, not the law's.

Test: tests/lanes/boiler/furnace-draft.cjs (the three points above, plus the SAF-running check against anIdPf).

Not tested: a full cold start through the DITL. The IDF cannot be started from the app's Cold load, because the PICFG108A MV stays at 92.9 % in MANUAL through the FF and I.0042 is 0. Details: /mnt/project-files/phase11/aoi-cold-idf-lineup-finding-2026-11-28.md (for the boiler DCS links owner).
