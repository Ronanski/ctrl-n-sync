/* YUI 2026-12-26 (live Hot start by mouse, try 5): the auto synchronizer could not close 52G. Its SPEED LOWER pulses (TCE178 GOV.LOWER)
   reach TCE196 004 CRT OPE INC/DEC (LME025) at DEC, but the macro was typed with both ASW 013 and ASW 011 switched by pin LSS, so INC /
   DEC did nothing: GOV.SET stayed, the turbine held 3608 rpm (slip 0.14 Hz > ASD 0.1 Hz) and the ATS waited at SYNCH. & INITIAL LOAD.
   Source: the macro export of the HIACS backup, LME025 table (phase5-tcs-macros-17-2026-11-26.md): ASW 013 = MLT 014 / pin X, SW:pin INC;
   ASW 011 = SC 010 / ASW 013, SW:pin DEC (the same wiring as LME026 at TCE205 006). This test reads the macro definition. */
'use strict';
const path = require('path');
global.window = global;
require(path.join(__dirname, '..', '..', 'src/digital/tce-run.js'));
const BKM = global.TCE_RUN.BKM;
let bad = 0;
const want = {
  /* BTR 019 / 021 go to the screen lamps IXH "HSS" / IXL "LSS" (DENSO 3 list of the same export); the first export
     (tcs-macros-2026-11-26-20261126T021104-917e.md) printed pin LSS for all four switches, a read error of that export */
  LME025: { '013': ['MLT 014', 'pin X', 'SW:pin INC'], '011': ['SC 010', 'ASW 013', 'SW:pin DEC'], 'BTR 019': ['pin HSS'], 'BTR 021': ['pin LSS'] },
  LME026: { '013': ['MLT 014', 'pin X', 'SW:pin INC'], '011': ['SC 010', 'ASW 013', 'SW:pin DEC'] }
};
for (const m in want) {
  const d = BKM[m];
  if (!d) { console.log('FAIL', m, 'not defined'); bad++; continue; }
  for (const no in want[m]) {
    const [op, el] = no.includes(' ') ? no.split(' ') : ['ASW', no],
      b = d.b.find(x => x[0] === op && x[1] === el);
    const ok = b && JSON.stringify(b[2]) === JSON.stringify(want[m][no]);
    console.log(ok ? 'PASS' : 'FAIL', m, no.includes(' ') ? no : 'ASW ' + no, JSON.stringify(b && b[2]));
    if (!ok) bad++;
  }
}
console.log(bad ? 'FAIL ' + bad : 'PASS CRT OPE INC/DEC: INC and DEC switch the rate (LME025 / LME026)');
process.exit(bad ? 1 : 0);
