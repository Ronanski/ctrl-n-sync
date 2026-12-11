/* init for tools/steady150/settle.cjs (Phase 14 YUI, 2026-12-11, user "Ibalik ang 15 T/H (MB-019)"): the continuous blowdown back in
   service in the 150 MW start. Mass balance K1AU3-A2-0-001 sheet K1AU3-MB-019 item 22: CBD line drum -> flash tank 15 T/H at 150 MW.
   The field blowdown setting of the drum level model (LICBR1001 pr.integLoss / integLoss0) to the design flow (plant.js AN_CBD_DESIGN, AN.cbdDesign())
   and the continuous blowdown MOV MV-BD1002 (DITL-38 #MV-BD1002) 100 % open, as the 150 MW line-up of src/world/ditl150.js. The settle
   minutes then bring the feedwater (MS + CBD) and the drum chemistry to the new line-up. Run once per state. */
(() => {
  for (const sh of AN.sheets)
    if (sh.S)
      for (const b of sh.S.procs || []) if (b.proc && (b.txt || [])[1] === 'LICBR1001') b.proc.integLoss = b.proc.integLoss0 = AN.cbdDesign();
  const s = ((window.WORLD && WORLD.inst) || []).concat(S.sheets).find(x => /DITL-38 #MV-BD1002$/.test(x.name));
  if (!s) throw new Error('cbd-open: no DITL-38 #MV-BD1002');
  const r = mvRT(s);
  r[0].pos = 100;
  r[0].run = 0;
  /* the water chemistry of the drum (unit.js anChemStep): with no blowdown from 2026-11-28 the phosphate of st150 rose to 5.09 ppm and the
     amine above its target; the boiler holds 252 t, so at 15 T/H it takes ~17 h a time constant to come back. The model's own start state
     (unit.js: chC = 1, chP = AN_CHEM.P0 = 2 ppm, the dose balance at the design CBD 15 T/H) is put back: deleted, the next step sets it */
  delete AN.unit.chC;
  delete AN.unit.chP;
})();
