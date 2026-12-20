# Phase 14: the TCS load target goes through the sheets only (2026-12-20)

- The operator's target MW (TCS panel) enters only as the CRT entry of TCE194 TARGET LOAD (tcs-sheets.js tcsShSv). The sheet's own
  permissive A015 blocks it in DCS control mode and on a LOAD HOLD.
- Deleted the model's own load ramp tb.tgt (rateUp ramp beside the sheet) and its clamp of the target during a HOLD (tcs.js step 6),
  a second path. The TCS target U.tcsT with DCS control OFF = the sheet output TCE970-1 (TARGET MW SET POINT FEED BACK); tce-io.js
  TCE970-1 reads it.
- Test from save point phase14/cold-45mw-2026-12-13.json (browser, 14 min): target 45 -> 60, TCE194 TARGET LOAD 60 at m2, TCS target
  60, MW the same as before the change (44.6 -> 46.8, the sheet load rate of TCE195 LMS 027 / TCE185), no trip.
- tests/regress/elec_desk.js: its tb.tgt check removed (the script stops on an older error, "e.l52" undefined, the same before).
- CV FULL CLOSE TEST of the model deleted: the TCS has none (TCE222 CV TEST is PARTIAL only, 331DM09784 p.149). The command now
  answers "no CV FULL CLOSE TEST on the TCS: use the MSV full close test", and the station panel does not offer it (perm list).
  The CVs still close fully inside the MSV FULL CLOSE TEST (TCE220). Headless st150: CV(A) close refused, CV(A) partial accepted and
  finished in 240 s.
