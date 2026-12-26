// The EXECUTE button stays where it appeared (YUI 2026-12-26, Cold by mouse, piece 1: the air preheater START was clicked, the EXECUTE
// bar came up near the bottom of the view, the faceplate was then moved 23 px up into the view, and the EXECUTE click landed under the
// button: the bar stayed up, no command was sent, the ID fan later missed AIR PREHEATER SPEED NOT LOW). fp-pop.js now puts the pop-out
// in its place in the same moment the bar shows, and does not move it while the bar waits.
// Checks, on page Combustion air, Cold, Run: the air preheater faceplate put at the bottom of the view; START shows the EXECUTE bar;
// EXECUTE must be drawn in one place from its first frame (old app: drawn at the bottom, then moved 46 px up a moment later); the window
// then changes size (keepIn on every open pop-out) and it must not move either, and it must be inside the view.
// A mouse click where the button appeared starts the air preheater.
// Usage: node tests/regress/fp_execute_still.js [html]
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
  await startAs(p, 'Cold');
  await pressRun(p);
  await openHx(p, 'HX-combustion-air');
  await p.keyboard.press('Escape');
  const q = await p.evaluate(() => {
    const e = document.querySelector('#plantws [data-open="mach:AIR PREHEATER"]');
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  });
  ck(!!q, 'air preheater on page Combustion air');
  if (!q) process.exit(1);
  await p.mouse.click(q[0], q[1]);
  await p.waitForTimeout(500);
  /* the faceplate at the bottom of the view, as it opened for the air preheater in the live run (top 768, 274 px high, view 1080) */
  await p.evaluate(() => {
    const b = document.querySelector('#fpop'),
      h = (document.getElementById('plmid') || document.body).getBoundingClientRect(),
      bot = Math.min(h.bottom, innerHeight);
    b.style.top = Math.round(bot - b.offsetHeight - 8 - h.top) + 'px';
  });
  const at = sel =>
    p.evaluate(sel => {
      const e = [...document.querySelectorAll('#fpop button')].find(b => sel.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, b: r.bottom };
    }, sel);
  const st = await at(/^START$/);
  ck(!!st, 'START on the air preheater faceplate');
  if (!st) process.exit(1);
  /* where EXECUTE is drawn in each frame from the click on: the first frame it shows is where the operator aims */
  await p.evaluate(() => {
    window.__exY = [];
    const t0 = performance.now();
    const f = () => {
      const e = [...document.querySelectorAll('#fpop button')].find(b => b.textContent.trim() === 'EXECUTE' && b.getBoundingClientRect().width > 0);
      if (e) __exY.push(Math.round(e.getBoundingClientRect().y));
      if (performance.now() - t0 < 1500) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  await p.mouse.click(st.x, st.y);
  await p.waitForTimeout(1600);
  const ys = await p.evaluate(() => __exY);
  ck(ys.length > 0 && ys.every(y => y === ys[0]), 'EXECUTE drawn in one place from its first frame (y per frame: ' + [...new Set(ys)].join(' -> ') + ')');
  const e0 = await at(/^EXECUTE$/);
  ck(!!e0, 'the EXECUTE bar shows');
  if (!e0) process.exit(1);
  /* the view changes size while the bar waits (a side panel, the alarm line, the window): every open pop-out is kept inside */
  await p.evaluate(() => dispatchEvent(new Event('resize')));
  await p.waitForTimeout(300);
  const e1 = await at(/^EXECUTE$/);
  ck(e1 && Math.abs(e1.y - e0.y) < 1 && Math.abs(e1.x - e0.x) < 1, 'EXECUTE did not move while it waited (' + JSON.stringify(e0) + ' -> ' + JSON.stringify(e1) + ')');
  ck(e0.b <= 1080, 'EXECUTE inside the view when it showed (bottom ' + Math.round(e0.b) + ' of 1080)');
  await p.mouse.click(e0.x, e0.y);
  await p.waitForTimeout(300);
  ck(!(await at(/^EXECUTE$/)), 'the click where EXECUTE showed was taken (the bar closed)');
  const t0 = await p.evaluate(() => AN.unit.t);
  while ((await p.evaluate(() => AN.unit.t)) - t0 < 10) await p.waitForTimeout(200);
  const run = await p.evaluate(() => (S.sheets.find(x => x.name.endsWith('DITL-43')).sig['9:S'] ? 1 : 0));
  ck(run === 1, 'the air preheater runs');
  ck(errs.length === 0, 'no page error' + (errs.length ? ' (' + errs[0] + ')' : ''));
  await browser.close();
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
