// Air preheater LOW / NORMAL SPEED (YUI 2026-12-26, controls audit). The DCS LOW SPEED SELECT P.B. (DITL-43 row 14, M.1423) makes O.0208
// CSC-FA1052M1-2 "LOW SPEED SELECT" to the inverter panel; before, nothing answered it. Howden OMM Rev0 (L20) sheet 43: slow speed
// 827.4 r.p.m. (28.13 Hz) of 1765 (60 Hz), for water washing; rotor 1.10 rpm at normal speed (Technical Data 2.0) -> 0.516 rpm. Sheets 41-42:
// at wash speed SPEED NOT LOW (row 11) opens, SPEED NOT L.L. (row 12) stays made. The matrix carries less heat per minute at half speed
// (Kays & London rotation factor, Cr = M cp N from the Howden element data), so the air leaves colder; at normal speed the factor is 1.
// Checks, by mouse on page Combustion air at 150 MW: LOW SPEED -> NOT LOW 0, NOT L.L. 1, rotor 0.516 rpm, PA out lower by more than 2 C;
// NORMAL SPEED -> NOT LOW 1, rotor 1.10 rpm, speed factor 1.
// Usage: node tests/regress/aph_speed.js [html]
const { open, startAs, pressRun, openHx } = require('./lib.js');
const fs = require('fs');
const html = process.argv.find(a => /\.html$/.test(a)) || 'dist/' + fs.readdirSync('dist').find(x => /^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async () => {
  const { browser, page: p, errs } = await open(html);
  let fail = 0;
  const ck = (ok, w) => {
    console.log((ok ? 'PASS ' : 'FAIL ') + w);
    if (!ok) fail++;
  };
  await p.setViewportSize({ width: 1920, height: 1080 });
  await startAs(p, '150 MW');
  await pressRun(p);
  await p.evaluate(() => (AN.spd = 10));
  const T = () => p.evaluate(() => AN.unit.t);
  const waitT = async s => {
    const t0 = await T();
    while ((await T()) - t0 < s) await p.waitForTimeout(200);
  };
  const rd = () =>
    p.evaluate(() => {
      const s = S.sheets.find(x => x.name.endsWith('DITL-43')),
        x = s._fd && s._fd.inv;
      return { notLow: DUI.rowVal(s, 11), notLL: DUI.rowVal(s, 12), rpm: x ? x.rpm : null, spd: AN.unit.aphSpd, pa: +AN.unit.aphPa };
    });
  const press = async t => {
    await openHx(p, 'HX-combustion-air');
    await p.keyboard.press('Escape');
    const q = await p.evaluate(() => {
      const e = document.querySelector('#plantws [data-open="mach:AIR PREHEATER SPEED"]'),
        r = e.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    });
    await p.mouse.click(q[0], q[1]);
    await p.waitForTimeout(400);
    const at = sel =>
      p.evaluate(sel => {
        const e = [...document.querySelectorAll('.fpo-box button,#fpop button')].find(b => sel.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0);
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      }, sel);
    const b = await at(new RegExp('^' + t + '$'));
    if (b) await p.mouse.click(b[0], b[1]);
    await p.waitForTimeout(300);
    const ex = await at(/^EXECUTE/);
    if (ex) await p.mouse.click(ex[0], ex[1]);
    await p.keyboard.press('Escape');
    return !!b;
  };
  await waitT(20);
  const a = await rd();
  ck(a.notLow === 1 && a.notLL === 1 && a.rpm === 1.1 && a.spd === 1, 'normal speed: NOT LOW 1, NOT L.L. 1, rotor 1.10 rpm, factor 1 (' + JSON.stringify(a) + ')');
  ck(await press('LOW SPEED'), 'LOW SPEED button on the AIR PREHEATER SPEED faceplate');
  await waitT(120);
  const l = await rd();
  ck(l.notLow === 0 && l.notLL === 1 && l.rpm === 0.516, 'wash speed: NOT LOW 0, NOT L.L. 1, rotor 0.516 rpm (' + JSON.stringify(l) + ')');
  ck(a.pa - l.pa > 2, 'PA leaves the air heater colder at half rotor speed: ' + a.pa.toFixed(1) + ' -> ' + l.pa.toFixed(1) + ' C');
  ck(await press('NORMAL SPEED'), 'NORMAL SPEED button');
  await waitT(30);
  const n = await rd();
  ck(n.notLow === 1 && n.rpm === 1.1 && n.spd === 1, 'back at normal speed (' + JSON.stringify(n) + ')');
  ck(errs.length === 0, 'no page error' + (errs.length ? ' (' + errs[0] + ')' : ''));
  await browser.close();
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
