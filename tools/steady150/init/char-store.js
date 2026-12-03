/* init for tools/steady150/settle.cjs (AOI, 2026-12-03): the char store U.cbed restarts at its steady value on the new char burnout
   time (cfb.js anCharTau: furnace log-mean O2 and the gas-velocity Sherwood). The start carried 1.87 t, the store of the old still-gas
   time (Sh 2 at the exit O2); on the new time the excess burnt in seconds (696 T/H of coal for a few scans, bed 962 C, MFT).
   The engine's own path for a save without a char store (unit.js anUnitStep0, U.cbV not 1) starts the store at the steady one of the
   fed coal on the first scan, so this init only clears the old store. */
(() => {
  const U = AN.unit;
  U.cbed = 0;
  U.cbV = 0;
})();
