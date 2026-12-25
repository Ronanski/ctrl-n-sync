/* init for tools/steady150/settle.cjs (KANA 2026-12-25, put in by AOI): the LP bypass outlet TT-HR1012 (ABC-052 TICHR1012) is the
   energy balance of unit.js ("THE LP BYPASS OUTLET TT-HR1012 ... IS AN ENERGY BALANCE"): with no steam the line HR-1-008 cools to
   the room at C / UA = 9.8 h (turbine.js AN_PIPE). The steady state of the shut line with no warming steam is the room temperature
   (DERIVED, physics). The 150 MW start carried ~497 C from an old save (HIGH 300 alarm standing). Only when PCV-HR1010 is shut
   (U.qlp ~ 0) and there is no warming steam (U.hrWw ~ 0): with steam the pipe is really hot. */
(() => {
  const U = AN.unit, X = U.xt;
  if (X && X.T && (+U.qlp || 0) < 0.05 && !((+U.hrWw || 0) > 0.05) && isFinite(U.Tamb)) X.T.lpb = U.Tamb;
})();
