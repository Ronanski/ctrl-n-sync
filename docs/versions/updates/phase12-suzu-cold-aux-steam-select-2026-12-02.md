# Phase 12 SUZU: aux steam header select at Cold starts from 0 (2026-12-02)

- What: `src/analog/engine/hmi-op.js` anPlantColdG. After the cold step, every average select whose transmitter inputs all read 0 starts from 0. Before, it held its last value from the 150 MW state.
- Why: the ABC-030 select of PT-AS1004 / PT-AS1005 (AI0514 / AI0515) feeds the PICAS1004 PV. A cold header reads 0 on both transmitters, and 0 is a lost signal for the select (user rule v1.20.34), so the select held 10.2 kg/cm2. The PV was above the SV 10 (reverse action), so PCV-AS1010 stayed at 0 %: no aux steam, so no gland, vacuum or bypass (YUI cold start, Phase 12). This is the same class of fix as 2.5.0-beta.3 (the MW select). The zero rule itself is unchanged.
- Check (browser, dist build):
  - Fresh Cold: the select reads AVG, and PICAS1004 in AUTO opens 0 -> 100 % in 4 min.
  - Save cold-coal-permit-40ksc with the same clear: MV-AS1391 field selector at REMOTE, then OPEN. The header fills to 11.9 kg/cm2 and PICAS1004 closes back on its SV.
- Not changed: at Cold every MOV field selector is at LOCAL (retest #68). The operator turns it to REMOTE on the faceplate before OPEN.
