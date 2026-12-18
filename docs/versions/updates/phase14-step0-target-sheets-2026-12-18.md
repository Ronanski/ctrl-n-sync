# Phase 14: step 0 (HP warming) at target MW sa TCS sheets (YUI 2026-12-18)

- tcs.js: ang tapos ng step 0 HP TURBINE WARMING at ang laktaw nito (ATS AUTO, turbine.js 'roll') ay ang sheet TCA634 OR 003 HP TURBINE WARMING COMPLETE (331DM09788 p.159: TE-STn001-1 CMP A001 HL 150 / LL 145 C, o tapos na ang holding time ng FFS 006), ang parehong signal na binabasa ng TCA511 para sa STEP0 OUT CONDITION. Dati: ang sariling metal > 150 C ng model.
- unit.js / tcs-dcs.js: ang DCS AI0420 TARGET MW SET POINT FEED BACK (TCS-AI1001) = ang TCS output TCE970-1 (EHG AO TABLE(1) CH 0). Dati: ang sariling target ramp ng model (U.tcsT). TCE970-1 / -2 ay nasa TCS_HW na (tcs-dcs lane: 27 linked, 16 waiting). Ang TCE970-2 (MAX LOAD UP RATE, STN101 AI0421) ay walang AI block sa sheet ng station 1.

Sinubok: hot pre-roll save point (us/preroll.json, start-up probe st3s, 50 min): step 0 nilaktawan (mainit ang metal, sheet OR 003 = 1), step 1 m2, step 2 m25, sync m44 (gaya dati), 21 MW sa m50, walang trip. Headless 150 MW: AI0420 151 MW = MW. tcs-dcs lane PASS. Hindi sinubok: Cold start (step 0 na talagang nagpapainit): kailangan ng buong Cold run.
