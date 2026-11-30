/* init for tools/steady150/settle.cjs (KANA, Phase 12, 2026-11-29): the HP / LP bypass spray block valves in AUTO on the start state.
   - XV-FW1061 HP bypass spray block (DITL-79) and XV-CD1114 LP bypass spray block (DITL-66): P&ID R5 PD-017 / PD-016 draw them NORMAL
     OPEN (SUZU lineup read 2026-11-28, PD-010 legend: open symbol = normal open). Their DITL opens them in AUTO on the spray valve demand
     (DITL-79 / 66 row 6, TICMS1022 / TICHR1012 MV > 2 %). On load the bypass is shut and the TIC is held at MV 0, so the block valve stays
     shut in AUTO too.
   - The start carried both in MANUAL and shut: after a 52G trip to house load the HP bypass opened with no spray (U.whps 0), the cold
     reheat / HP exhaust (TCS TA-20 TE-ST1003) rose 372 -> 420 C and tripped the turbine at 198 s, and the TURBINE TRIP gave the MFT
     (tests/scenarios/phase12-trips.cjs gen --plant).
   - The AUTO selection is a maintained CRT memory (M.0582 / M.0522): DITL-79 row 1 AUTO PB and row 5 AUTO MODE SELECTED are the one
     address M.0582; DITL-66 row 5 AUTO MODE SELECTED / row 26 AUTO PB are M.0522. Set as src/world/dock-eng.js WORLD.dset does
     (s.sig[row index + ':S']), DITL-79 row index 0, DITL-66 row index 4. Run once on the state. */
(() => {
  const sel = [
    ['DITL-79', 0],
    ['DITL-66', 4]
  ];
  for (const [n, r] of sel) {
    const s = DITL.S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(')' + n));
    if (!s || !s.sig) throw new Error('no ' + n);
    s.sig[r + ':S'] = true;
  }
})();
