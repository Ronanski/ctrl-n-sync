// 3.2.0-beta.14 (plan phase A, user: "since walang steam, dapat walang ma-generate na PV ito kahit anong SV MV mo"): the SOURCE of
// each loop (src/analog/engine/source.js). With the plant model on and a starting state:
//  - Cold: no steam / oil / water / air: the PV stays at 0 (or the ambient) whatever the MV of the loop (MANUAL 0 -> 100 %)
//  - At 150 MW: the loops in AUTO hold PV on SV; the condensate recirculation stays shut (logic, not screen values)
//  - Diesel oil pump (field equipment): stopped = no oil header pressure; started = the header answers its MV
// Usage: node tests/regress/loop_source.js [html]
const fs = require('fs');
const { open } = require('./lib.js');
const html =
  process.argv.find(a => /\.html$/.test(a)) ||
  'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page, errs } = await open(html);
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  /* the loop in MANUAL at mv (the station output, as the operator's MV), step ABC-001C (unit model) and the loop sheet for sec
     seconds, read the PV */
  /* rel: memories of the loop sheet held at 0 while the MV is put (the back-up command of the drawing, below) */
  const pvAt = (shn, tag, mv, sec, rel) =>
    page.evaluate(
      ([shn, tag, mv, sec, rel]) => {
        const sh = AN.sheets.find(s => s.name === shn),
          S = sh.S,
          c = AN.hmiCtrls(S).find(q => q.tag === tag),
          u = AN.sheets.find(s => s.name === 'ABC-001C');
        const relN = (rel || []).map(a => S.lab.findIndex(l => l && String(l.t).trim() === a)).filter(n => n >= 0);
        for (const n of relN) S.rt.force[n] = 0;
        /* MANUAL, as Start cold puts every controller (hmi-op.js anPlantCold) */
        if (c.amt && S.rt.st[c.amt.id]) {
          const st = S.rt.st[c.amt.id];
          st.al = c.autoLeg;
          st.fm = c.autoLeg === 'A' ? 'B' : 'A';
          st.hold = 0;
        }
        const put = () => {
          if (c.manBlk && S.rt.st[c.manBlk.id]) S.rt.st[c.manBlk.id].val = mv;
          else if (c.manNet != null) S.rt.ext[c.manNet] = mv;
        };
        for (let i = 0; i < sec * 2; i++) {
          put();
          AN.stepSet(u, 0.5);
          if (sh !== u) AN.stepSet(sh, 0.5);
        }
        const pr = c.b.proc,
          r = { pv: +S.rt.v[pr.pv], out: +S.rt.v[c.out], msp: AN.unit ? AN.unit.Pms : NaN, rel: relN.length },
          mvN = S.lab.findIndex(l => l && String(l.t).trim() === tag + '.MV');
        /* KANA 2026-12-25: the loop's MV as drawn (the <tag>.MV net, after the T switch of a BU-CMD), where the sheet names it */
        r.mv = mvN >= 0 ? +S.rt.v[mvN] : r.out;
        for (const n of relN) delete S.rt.force[n];
        return r;
      },
      [shn, tag, mv, sec, rel]
    );
  const state = (fn, arg) =>
    page.evaluate(
      ([fn, arg]) => {
        AN.reset();
        AN[fn](arg);
        AN.startState = fn;
        return true;
      },
      [fn, arg]
    );
  /* 1. Cold */
  await state('plantCold');
  /* 3.2.0-beta.22: Cold has the BFWP stopped now (it stayed running from the snapshot); the HP bypass spray TICMS1022 takes its water
     from the BFWP (ABC-050 M.0702 ALL BFWP STOPPED shuts it): start BFWP-A so the MV can open and the "no medium" check means steam */
  await page.evaluate(() => CHECK.H().setx(null, 'M.3343', 1));
  /* 3.2.3 SOHEE: ABC-030 PICAS1005 (cold reheat to aux steam, PCV-AS1020-1 / -2) has a BU-CMD from M.0129 (the FF of TICR1004.PV < 230 /
     > 235 C and PICR1003.PV < 9.5 / > 11.5 kg/cm2, CLAUDE.md item 3): while the cold reheat is not hot, the drawing selects the constant
     A (0 %) after the station and the station's manual value tracks it (interlock tracking), so the operator cannot open the valve at
     Cold: right as drawn (failing since beta.81 at least, MV stayed 0 %). To test the SOURCE (no steam = no PV) the BU-CMD is held
     released (M.0129 = 0) while the MV is put; the expected result is the same */
  for (const [shn, tag, top, rel] of [
    ['ABC-017', 'PICSB1052', 0.5],
    ['ABC-028', 'PICDO0005', 0.5],
    ['ABC-030', 'PICAS1005', 0.5, ['M.0129']],
    ['ABC-032', 'FICCD1120', 1],
    ['ABC-053', 'TICLO1002', 31],
    ['ABC-051', 'TICMS1022', 31],
    ['ABC-034', 'TICAS1017', 31]
  ]) {
    const a = await pvAt(shn, tag, 0, 20, rel),
      b = await pvAt(shn, tag, 100, 120, rel);
    ck(
      a.pv <= top && b.pv <= top && b.out > 50,
      `Cold ${shn} ${tag}: MV 0 % -> PV ${a.pv.toFixed(1)}, MV ${b.out.toFixed(0)} % -> PV ${b.pv.toFixed(1)} (no medium: <= ${top})`
    );
  }
  /* the drawing's protection itself: at Cold, BU-CMD M.0129 on, the operator's MV 100 % does not open PCV-AS1020 */
  {
    const h = await pvAt('ABC-030', 'PICAS1005', 100, 30);
    /* KANA 2026-12-25: ABC-030 draws the BU-CMD as a T switch AFTER the station (AMT#21: A = station out, B = constant 0 %, select M.0129)
       to the net PICAS1005.MV; the station output itself stays at the operator's 100 %. The check reads PICAS1005.MV (it read the station) */
    ck(h.mv < 0.5, `Cold ABC-030 PICAS1005: BU-CMD M.0129 (cold reheat not hot) holds the valve shut: operator MV 100 % -> PICAS1005.MV ${h.mv.toFixed(1)} % (station ${h.out.toFixed(1)} %)`);
  }
  /* 2. At 150 MW (KANA 2026-12-25, Rule 0: the old check held the loops at screen values, 380 T/H / 357.5 C / 12.9, which the plant model may
     not use, not even as a check). Now from the logic: at the steady 150 MW start the loops in AUTO hold their PV on their SV (integral
     action, within 1 % of SV), and the condensate minimum-flow recirculation FICCD1120 (ABC-032, FCV-CD1120) stays shut while the
     condensate flow is above its SV (the recirculation only opens under the minimum flow of the pumps). TICMS1022 (ABC-051) is not
     judged here: it has no design value at 150 MW */
  await state('plantLoad150');
  {
    const r = await page.evaluate(() => {
      const o = {};
      for (const [shn, tag] of [
        ['ABC-030', 'PICAS1005'],
        ['ABC-032', 'FICCD1120'],
        ['ABC-053', 'TICLO1002'],
        ['ABC-028', 'PICDO0005']
      ]) {
        const sh = AN.sheets.find(s => s.name === shn),
          S = sh.S,
          c = (AN.hmiCtrls(S) || []).find(x => x.tag === tag),
          st = c && c.amt && S.rt.st[c.amt.id],
          mvN = S.lab.findIndex(l => l && String(l.t).trim() === tag + '.MV');
        o[tag] = {
          pv: +(+S.rt.v[c.q.pv]).toFixed(2),
          sv: c.q.sv >= 0 ? +(+S.rt.v[c.q.sv]).toFixed(2) : null,
          mv: mvN >= 0 ? +(+S.rt.v[mvN]).toFixed(1) : null,
          m: st ? (st.fm === c.autoLeg ? 'A' : 'M') : '?'
        };
      }
      return o;
    });
    for (const t of ['PICAS1005', 'TICLO1002', 'PICDO0005']) {
      const x = r[t];
      ck(x.m === 'A' && Math.abs(x.pv - x.sv) <= 0.01 * Math.abs(x.sv), `150 MW ${t} in AUTO holds PV ${x.pv} on SV ${x.sv} (mode ${x.m})`);
    }
    const f = r.FICCD1120;
    ck(f.m === 'A' && f.pv > f.sv && f.mv < 0.5, `150 MW FICCD1120 condensate ${f.pv} T/H over its minimum-flow SV ${f.sv}: recirculation shut (MV ${f.mv} %, mode ${f.m})`);
  }
  /* 3. Diesel oil pump, field equipment */
  await state('plantCold');
  {
    const a = await pvAt('ABC-028', 'PICDO0005', 60, 60);
    /* 3.2.1 SEULGI: the pump runs from its DITL (DITL-31, plant model boiler.js): local panel REMOTE (row 22), then START P.B. (row 4) */
    await page.evaluate(async () => {
      const set = (r, v) => ((WORLD.live = true), WORLD.dset('DITL-31', r, v), (WORLD.live = false));
      set(21, true);
      for (let i = 0; i < 4; i++) WORLD.tick(0.5);
      set(3, true);
      for (let i = 0; i < 6; i++) WORLD.tick(0.5);
      set(3, false);
      WORLD.tick(0.5);
    });
    const b = await pvAt('ABC-028', 'PICDO0005', 60, 120);
    ck(
      a.pv < 0.5 && b.pv > 2,
      `Cold, diesel oil pump stopped / started: oil header at MV 60 % -> ${a.pv.toFixed(1)} / ${b.pv.toFixed(1)} kg/cm2`
    );
  }
  ck(!errs.length, 'no page error' + (errs.length ? ' ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close();
  console.log(fail ? 'FAIL ' + fail : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
