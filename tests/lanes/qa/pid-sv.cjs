/* Phase 14 ACCEPTANCE Part 2 "Control loops" (2026-12-12): REMOTE / LOCAL of the SV at steady 150 MW, for every PID with an SV switch
   (AN.anSvSwitchOf: the T switch on the PID SV whose B leg is the operator SV, COS; leg A = REMOTE, the SV path of the logic).
   From the "At 150 MW" start (tools/trace/world.cjs = the src the Worker runs), each loop as it stands:
   - REMOTE now: SV = the REMOTE leg; the operator presses LOCAL (what CHECK.H.autoSv writes: SV switch leg B, latch LOC): the SV
     does not jump (the operator SV tracks the remote SV while in REMOTE); the operator types SV + 2 %: the SV takes it; REMOTE again:
     the switch is back on leg A and the SV is the REMOTE leg again;
   - LOCAL now: SV = the operator SV (allowing a start transient: settles within 10 min); where the logic does not force LOCAL
     (the switch state fman, e.g. the burner oil flow loops with their burners out) the operator types SV + 2 % and the SV takes it.
   Fails on any loop that does not, or when fewer loops than the floor are reached. Usage: node tests/lanes/qa/pid-sv.cjs */
'use strict';
const { load } = require('../../../tools/trace/world.cjs');
const FLOOR = { all: 25, rem: 11 }; /* first run 2026-12-12: 25 PID with an SV switch, 11 in REMOTE at 150 MW, 4 forced LOCAL */
(async () => {
  const E = load();
  await E.start('150');
  E.step(20);
  const list = E.js(
    `(()=>{const o=[];for(const sh of AN.sheets){const S=sh.S;if(!S||/ABC-000/.test(sh.name))continue;for(const b of S.blk){if(b.k!=='PID')continue;` +
      `const sw=AN.anSvSwitchOf(S,b);if(!sw)continue;const q=AN.anPins(S,b);o.push({sh:sh.name,tag:(b.txt||[])[1],sw:sw.id,a:sw.a,bn:sw.b,ag:sw.ag,bg:sw.bg,sv:q.sv,ext:S.ext.includes(sw.b)})}}return o})()`
  );
  const near = (x, y) => Math.abs(x - y) <= Math.max(0.02, Math.abs(y) * 0.01);
  const res = [];
  for (const L of list) {
    const G = `AN.sheets.find(s=>s.name===${JSON.stringify(L.sh)}).S`;
    const rd = () => E.js(`(()=>{const S=${G},st=S.rt.st[${L.sw}];return {pk:st.pk,fman:st.fman,sv:+S.rt.v[${L.sv}],a:+S.rt.v[${L.a}],b:+S.rt.v[${L.bn}]}})()`);
    const ga = L.ag ?? 1,
      gb = L.bg ?? 1;
    const g = rd();
    const r = { sh: L.sh, tag: L.tag, start: g.pk === 'A' ? 'REMOTE' : 'LOCAL', forcedLocal: !!g.fman };
    if (g.pk === 'A') {
      r.okRem = near(g.sv, g.a * ga);
      E.js(`(()=>{const st=${G}.rt.st[${L.sw}];st.al='A';st.fm='B';AN.latchMode(${JSON.stringify(L.tag)},'LOC')})()`);
      E.step(2);
      let h = rd();
      r.bumpless = h.pk === 'B' && near(h.sv, g.sv);
      const X = g.sv + (Math.abs(g.sv) * 0.02 || 1);
      E.js(`(()=>{${G}.rt.ext[${L.bn}]=${X}})()`);
      E.step(4);
      h = rd();
      r.okLoc = near(h.sv, X * gb);
      E.js(`(()=>{const st=${G}.rt.st[${L.sw}];st.al='A';st.fm='A';AN.latchMode(${JSON.stringify(L.tag)},'REM')})()`);
      E.step(4);
      h = rd();
      r.okBack = h.pk === 'A' && near(h.sv, h.a * ga);
      r.ok = r.okRem && r.bumpless && r.okLoc && r.okBack;
    } else {
      let cur = g,
        n = 0;
      while (n < 60 && !near(cur.sv, cur.b * gb)) E.step(20), n++, (cur = rd());
      r.okLoc = near(cur.sv, cur.b * gb);
      if (!g.fman && L.ext) {
        const X = cur.sv + (Math.abs(cur.sv) * 0.02 || 1);
        E.js(`(()=>{${G}.rt.ext[${L.bn}]=${X}})()`);
        E.step(4);
        r.okType = near(rd().sv, X * gb);
        E.js(`(()=>{${G}.rt.ext[${L.bn}]=${cur.b}})()`);
        E.step(4);
      }
      r.ok = r.okLoc && r.okType !== false;
    }
    res.push(r);
  }
  const bad = res.filter(r => !r.ok);
  bad.forEach(r => console.log('FAIL', JSON.stringify(r)));
  const nRem = res.filter(r => r.start === 'REMOTE').length,
    nForced = res.filter(r => r.forcedLocal).length;
  const ok = !bad.length && res.length >= FLOOR.all && nRem >= FLOOR.rem;
  console.log(
    (ok ? 'PASS' : 'FAIL') +
      ' PID SV REMOTE / LOCAL at 150 MW: ' +
      res.length +
      ' PID with an SV switch, ' +
      nRem +
      ' REMOTE (REMOTE -> LOCAL bumpless -> typed SV -> REMOTE), ' +
      (res.length - nRem) +
      ' LOCAL (' +
      nForced +
      ' forced LOCAL by the logic), ' +
      bad.length +
      ' fail (floor ' +
      FLOOR.all +
      ' / ' +
      FLOOR.rem +
      ' REMOTE)'
  );
  process.exit(ok ? 0 : 1);
})();
