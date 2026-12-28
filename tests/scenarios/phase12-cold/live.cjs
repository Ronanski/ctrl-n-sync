/* LIVE RUN driver (Part 3 of docs/ACCEPTANCE.md, RULES.md 7: "the real app, visible human-like clicks, watched live by the user, judged by
   physics; JS only reads"). YUI 2026-12-23. The app is the real one: the Operator Station page (the Beta site, or a station build), with
   its Worker, opened at 1920 x 1080. Every action is a mouse move and a click on what the operator sees: the page list on the left, the
   equipment on the page, the buttons of its faceplate, the Plant menu, the Speed and Paused / Running buttons. A visible cursor (a dot
   that follows the mouse, with a ring on each click) is drawn over the page so the user sees where each click lands. JS is used only to
   read: where an element is, a value, a mode, the plant clock. An action with no path on the screen is NOT done another way: it is
   logged as "NO HMI PATH" so the app can be given the missing button.
   Usage (module): const L = await require('./live.cjs')({ url, save, speed, shots, video, headed }); then L.loop(tag).mode('AUTO'),
   L.loopSet(tag, value), L.crt(port), L.wait(s), L.shot(name), L.close(). */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright');
const fs = require('fs'),
  path = require('path');
/* the cursor the user watches: a dot on top of everything, moved by the real mouse events (pointer-events none: it never takes a click) */
const CURSOR = () => {
  const put = () => {
    if (document.getElementById('livecur')) return;
    const c = document.createElement('div');
    c.id = 'livecur';
    c.style.cssText =
      'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(255,214,0,.9);' +
      'border:2px solid #000;z-index:2147483647;pointer-events:none;transition:transform .08s';
    document.documentElement.append(c);
    addEventListener('mousemove', e => (c.style.left = e.clientX + 'px', c.style.top = e.clientY + 'px'), true);
    addEventListener('mousedown', e => {
      c.style.transform = 'scale(.6)';
      const r = document.createElement('div');
      r.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;` +
        'border:3px solid rgba(255,214,0,.95);z-index:2147483646;pointer-events:none;transition:all .6s;opacity:1';
      document.documentElement.append(r);
      requestAnimationFrame(() => ((r.style.transform = 'scale(1.8)'), (r.style.opacity = '0')));
      setTimeout(() => r.remove(), 700);
    }, true);
    addEventListener('mouseup', () => (c.style.transform = ''), true);
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', put) : put();
};
module.exports = async o => {
  const W = 1920, H = 1080;
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', headless: !o.headed });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, ...(o.video ? { recordVideo: { dir: o.video, size: { width: W, height: H } } } : {}) });
  await ctx.addInitScript(CURSOR);
  const p = await ctx.newPage();
  const errs = [], acts = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => (errs.push('dialog: ' + d.message()), d.dismiss()));
  const nap = ms => p.waitForTimeout(ms);
  const t0 = Date.now();
  const stamp = async () => { const t = await p.evaluate(() => (window.AN && AN.unit ? AN.unit.t : 0)).catch(() => 0); return 'plant ' + (t / 60).toFixed(1) + ' min, wall ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min'; };
  /* a step the screen cannot do ("NO HMI PATH ...") is counted; the run STOPS on it unless LIVE_ALLOW_JS=1 (coordinator 2026-12-24:
     nothing falls back to JS unseen). base.cjs prints the count at the end */
  const noPath = [];
  const log = async (...a) => { const s = (await stamp()) + ' | ' + a.join(' '); acts.push(s); console.log(s);
    if (/NO HMI PATH/.test(a.join(' '))) { noPath.push(a.join(' ').replace(/ \| buttons:.*/, '')); if (process.env.LIVE_ALLOW_JS !== '1') throw new Error('live run: ' + a.join(' ') + ' (LIVE_ALLOW_JS=1 runs on and counts it)'); } };
  let mx = W / 2, my = H / 2, nShot = 0;
  /* a human move: a curve of small steps, then the press */
  const moveTo = async (x, y) => { const n = Math.max(8, Math.min(30, Math.round(Math.hypot(x - mx, y - my) / 40))); await p.mouse.move(x, y, { steps: n }); mx = x; my = y; await nap(120); };
  const clickAt = async (x, y) => { await moveTo(x, y); await p.mouse.down(); await nap(70); await p.mouse.up(); await nap(250); };
  /* the centre of the first visible element that matches (JS reads where it is); a part outside the view is wheeled into it by the mouse */
  /* Playwright locators read through the shadow roots of the station frame and know what is really visible (not covered, not hidden);
     of the matches the smallest box is taken (a row, not the list around it) */
  const where = async (sel, txt) => {
    let L = p.locator(sel);
    if (txt) L = L.filter({ hasText: new RegExp(txt) });
    const n = Math.min(await L.count(), 60);
    let best = null;
    for (let i = 0; i < n; i++) {
      const e = L.nth(i);
      if (!(await e.isVisible().catch(() => false))) continue;
      if (txt && !new RegExp(txt).test(((await e.textContent().catch(() => '')) || '').trim())) continue;
      const r = await e.boundingBox().catch(() => null);
      if (!r || r.width < 3 || r.height < 3) continue;
      if (!best || r.width * r.height < best.w * best.h) best = { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
    }
    return best;
  };
  const click = async (sel, txt, what) => {
    let q = await where(sel, txt);
    /* off the screen: the wheel over the list that holds it. The page list (left, x < 180) scrolls by itself: the wheel goes over the
       list (r7 2026-12-24: Condensate / Heater drains / sea water pages below the fold, the wheel went to the plant page and the
       click landed off the screen, so the page never changed) */
    /* x < 180 is the left column (page list, Plant menu): only a plant page item (#plantws) can hide behind it */
    const ws = /#plantws/.test(sel), off = q => (ws ? q.y > H - 60 || q.y < 50 || q.x > W - 20 || q.x < 180 : q.y - q.h / 2 < 0 || q.y + q.h / 2 > H);
    for (let k = 0; q && k < 12 && off(q); k++) {
      if (!ws && q.x < 180) { await moveTo(90, H / 2); await p.mouse.wheel(0, q.y > H - 60 ? 300 : -300); }
      else { await moveTo(Math.min(W - 300, Math.max(400, q.x)), Math.min(H - 120, Math.max(150, q.y)));
        await p.mouse.wheel(q.x > W - 20 ? 300 : q.x < 180 ? -300 : 0, q.y > H - 60 ? 300 : q.y < 50 ? -300 : 0); }
      await nap(250); q = await where(sel, txt); }
    if (q && off(q)) q = null;
    if (!q) { await log('NOT FOUND on the screen:', what || sel + (txt ? ' ' + txt : '')); return false; }
    await clickAt(q.x, q.y);
    return true;
  };
  const shot = async n => { if (!o.shots) return; fs.mkdirSync(o.shots, { recursive: true }); const f = path.join(o.shots, String(++nShot).padStart(3, '0') + '-' + n.replace(/[^\w.-]+/g, '_') + '.png'); await p.screenshot({ path: f }); return f; };
  /* ---- start: the start screen, then the save point through the Plant menu (Open file..., Load) ---- */
  await p.goto(o.url);
  await p.locator('button,div', { hasText: /^\s*150 MW\s*Normal operation/ }).last().waitFor({ timeout: 180000 });
  await nap(800);
  /* the start chooser of the station is in a shadow root: its row is found by the Playwright locator (it reads through it) */
  /* o.start: the row of the chooser ('150 MW' default, 'Cold', 'Warm', 'Hot'; the Cold row = AN.loadStart('cold', true), src/ui/shell/app.js,
     the same as the headless 'cold' of base.cjs). Before, a live 'cold' run started at 150 MW (line-up rehearsal 2026-12-24) */
  { const row = { '150 MW': /^\s*150 MW\s*Normal operation/, Cold: /^\s*Cold\s*Start-up from zero/, Warm: /^\s*Warm\s*About/, Hot: /^\s*Hot\s*Shortly/ }[o.start || '150 MW'];
    if (!row) throw new Error('live start: no row ' + o.start);
    const bx = await p.locator('button,div', { hasText: row }).last().boundingBox(); await clickAt(bx.x + bx.width / 2, bx.y + bx.height / 2); await log('start row:', o.start || '150 MW'); }
  await p.waitForFunction(() => window.AN && AN.startState && !AN._loading, null, { timeout: 240000 });
  await nap(2500);
  const plantMenu = async () => { if (!(await where('button', '^Load$'))) await click('button', '^Plant menu$'); await nap(700); };
  if (o.save) {
    await plantMenu();
    await p.locator('button', { hasText: /^\s*Open file/ }).first().waitFor({ state: 'visible', timeout: 20000 });
    await nap(3000); /* the menu settles (its save list is read from storage) before the press */
    let lr = null;
    /* the row of the import: the save's own name when it has one (app.js: o.name || 'imported'; KANA's Hot save 2026-12-25 is named) */
    const saveRow = (() => { try { return JSON.parse(require('fs').readFileSync(o.save, 'utf8')).name || 'imported'; } catch (e) { return 'imported'; } })();
    for (let tr = 0; tr < 3 && !lr; tr++) {
      let fc = null;
      for (let k = 0; k < 3 && !fc; k++) {
        const q = await where('button', '^Open file');
        await moveTo(q.x, q.y);
        [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 15000 }).catch(() => null), p.mouse.click(q.x, q.y)]);
        if (!fc) { await shot('open-file-no-dialog-' + k); await nap(1500); }
      }
      /* the file dialog of the system is outside the page: when Playwright did not catch it (seen 1 run in 6 on a busy machine), the file
         is given to the file input the button opens, as the operator picking it in that dialog */
      if (fc) { await nap(600); await fc.setFiles(o.save); }
      else { const fi = p.locator('input[type=file]'); if (!(await fi.count())) throw new Error('the Open file... button opened no file dialog');
        await fi.first().setInputFiles(o.save); await log('file dialog not caught: the save file given to the file input of Open file'); }
      /* the imported save point is the row named "imported" (app.js lsSaves.imp): its Load. A large save takes the app a while to read
         on a busy machine: the operator waits for the row to show */
      const lr0 = p.locator('div,li,tr', { hasText: new RegExp('^\\s*' + saveRow.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).locator('button', { hasText: /^\s*Load\s*$/ }).last();
      /* the import shows as the row "imported"; seen once in 5 runs on a busy machine: no row after the file was given. The operator
         opens the file again */
      const ok = await lr0.waitFor({ state: 'visible', timeout: 60000 }).then(() => true).catch(() => false);
      if (ok) lr = lr0; else { await shot('no-imported-row-' + tr); await log('the save point did not show after Open file: opened again'); }
    }
    if (!lr) throw new Error('the save file did not load after 3 Open file presses');
    const lb = await lr.boundingBox(),
      ld = { x: lb.x + lb.width / 2, y: lb.y + lb.height / 2 };
    await clickAt(ld.x, ld.y);
    /* the app asks for a second press ("Press again: Load") before it replaces the running plant */
    await nap(600);
    const again = await where('button', '^Press again');
    if (again) { await shot('press-again-load'); await clickAt(again.x, again.y); }
    await nap(1500);
    await p.waitForFunction(() => !AN._loading, null, { timeout: 240000 });
    await nap(4000);
    await log('save point loaded:', path.basename(o.save));
    if (await where('button', '^Load$')) await click('button', '^×$|^✕$', 'close the Plant menu');
  }
  /* ---- the plant clock: speed and run, by their buttons ---- */
  const speed = async x => { if (+x === 1) { await log('speed ×1 (the app starts at ×1)'); return; } await click('button', '^Speed ×'); await nap(400); if (!(await click('button,[role=menuitem],li', '^×' + x + '$', 'speed ×' + x))) return; await log('speed ×' + x); };
  const running = () => p.evaluate(() => !!(AN.run && !AN.view));
  const run = async () => { if (await running()) return; await click('button', '^Paused$', 'Paused (press = run)'); await nap(800); await log('RUN', (await running()) ? 'running' : 'NOT RUNNING'); };
  const pause = async () => { if (!(await running())) return; await click('button', '^Running$|^Paused$', 'Running (press = pause)'); await nap(500); };
  /* wait s seconds of plant time on the app's own clock (the plant runs on its own; JS reads the clock) */
  const wait = async (s, every, fn) => { const tA = await p.evaluate(() => AN.unit.t); let next = tA + (every || 1e9);
    for (;;) { const t = await p.evaluate(() => AN.unit.t); if (t - tA >= s) return; if (fn && t >= next) { next += every; await fn(t - tA); } await nap(500); } };
  /* ---- pages: the page list on the left ---- */
  const curPage = () => p.evaluate(() => { const h = document.querySelector('header h1, .st-title, .st-top h1'); return h ? h.textContent.trim() : ''; });
  const page = async title => {
    if (await where('#plantws .hx-page') && (await p.evaluate(t => [...document.querySelectorAll('nav *, aside *')].some(e => e.getAttribute && e.getAttribute('aria-current') && e.textContent.trim() === t), title))) return true;
    const SEL = 'nav a, nav button, aside a, aside button, aside li, aside div', re = '^' + title.replace(/[()]/g, '.') + '$';
    /* a page inside a closed group of the page list: the group is opened first (its name, HX.pages group) */
    /* a page of the other tab of the page list (Plant / Turbine): that tab first */
    for (const tab of ['Turbine', 'Plant']) { if (await where(SEL, re)) break; if (await where(SEL, '^' + tab + '$')) { await click(SEL, '^' + tab + '$', 'page list ' + tab); await nap(700); } }
    /* the page list scrolls: a page above or below its view (after the Ash page the Fuel and air group is scrolled out) is brought into
       view first, as the operator's mouse wheel does (probe 2026-12-24: DAMPER CONTROL NOT FOUND after the Ash page) */
    { const L = p.locator(SEL).filter({ hasText: new RegExp(re) }).first(); if (await L.count()) { const bx = await L.boundingBox().catch(() => null); if (bx) { await p.mouse.move(bx.x + 20, Math.min(Math.max(bx.y, 120), 900)); }
        await L.scrollIntoViewIfNeeded().catch(() => {}); await nap(300); } }
    const ok = await click(SEL, re, 'page ' + title);
    await nap(2200);
    return ok;
  };
  /* ---- a control loop: its symbol on the page, then its faceplate (#plfp) ---- */
  const PG = { feedwater: 'Feedwater', 'reheat-steam': 'Reheat steam and turbine bypass', coal: 'Coal, limestone and sand', 'turbine-oil': 'Turbine oil', 'drum-steam': 'Drum and superheaters',
    overview: 'Unit overview', 'furnace-gas': 'Furnace and flue gas', 'purge-trip': 'Purge and trip', 'combustion-air': 'Combustion air', condensate: 'Condensate', turbine: 'Turbine start' };
  const pageOfLoop = tag => p.evaluate(tag => { for (const d of HX.pages) { const all = d.plan ? d.plan.items : (d.lanes || []).flatMap(L => L.items.flatMap(c => (Array.isArray(c) ? c : [c]))); if (all.some(it => it && it.k === 'loop' && it.loop === tag)) return [d.id, d.title]; } return null; }, tag);
  const fp = () => p.evaluate(() => { const f = document.getElementById('plfp'); return f && f.getBoundingClientRect().width > 0 ? f.innerText.replace(/\s+/g, ' ').slice(0, 200) : ''; });
  const openLoop = async tag => {
    const t = await p.evaluate(t => (window.LS_LIVE && LS_LIVE.ctlTag && LS_LIVE.ctlTag(t)) || t, tag);
    if ((await fp()).includes(t)) return t;
    const pg = await pageOfLoop(t);
    if (!pg) { await log('NO HMI PATH: loop', t, 'is on no page'); return null; }
    if (!(await where(`#plantws [data-open="loop:${t}"]`))) await page(pg[1]);
    /* an open faceplate can sit over the page list or the page (r7 2026-12-24: heater drain loops not found after HIC-ULD):
       close it, open the page again, then the loop once more */
    if (!(await where(`#plantws [data-open="loop:${t}"]`))) { await closeAny(); await page(pg[1]); }
    if (!(await click(`#plantws [data-open="loop:${t}"]`, '', 'loop ' + t))) return null;
    await nap(900);
    /* the faceplate of the loop before can lie over this loop's symbol: the click then lands on that faceplate and the arrows
       move the wrong valve (oil valves B / C / D, light-off rehearsal 2026-12-24). The open faceplate must be this loop's,
       else close it and click the symbol once more */
    if (!(await fp()).includes(t)) { await closeAny(); await nap(400); if (!(await click(`#plantws [data-open="loop:${t}"]`, '', 'loop ' + t))) return null; await nap(900); }
    if (!(await fp()).includes(t)) { await log('NOT FOUND on the screen: faceplate of', t); return null; }
    return t;
  };
  const read = tag => p.evaluate(t => { const f = LS_LIVE.fp(t); return { pv: +LS_LIVE.pvOf(f), sv: +LS_LIVE.svOf(f), mv: +LS_LIVE.mvOf(f), mode: LS_LIVE.modeOf(f) }; }, tag);
  const MODE = { MAN: '^(M|MAN)$', AUTO: '^(A|AUTO)$', REM: '^(R|REM|C|CAS)$' };
  const mode = async (tag, m) => { const t = await openLoop(tag); if (!t) return false; const r0 = await read(t); if (new RegExp(m.slice(0, 3)).test(r0.mode)) return true;
    if (m === 'REM' && /SV: from the logic path/.test(await fp())) return true; /* no-REMOTE loop already on its logic SV (SV: LOGIC) */
    let ok = await click('#plfp button', MODE[m], tag + ' ' + m);
    /* a loop with an SV switch but no REMOTE in the drawing (TICHR1002A, r8 2026-12-24): no R button; its logic SV is the
       "SV: LOGIC" button in the Engineering fold of the same faceplate (src/ui/hmi/hmi.js modeRow) */
    if (!ok && m === 'REM' && (await where('#plfp details.fpe summary', ''))) {
      if (!(await p.evaluate(() => { const d = document.querySelector('#plfp details.fpe'); return d && d.open; }))) await click('#plfp details.fpe summary', '', tag + ' Engineering');
      await nap(400); ok = await click('#plfp button', '^SV: LOGIC$', tag + ' SV: LOGIC'); }
    await nap(1200); const r1 = await read(t); await log(tag, m, ok ? 'pressed' : 'NO BUTTON', '->', r1.mode); return ok; };
  /* a value by the arrow buttons of the faceplate (the box itself takes no keys): the big arrow while far, the small one near; the
     step of each arrow is in its title ("+5 MW") */
  const setVal = async (tag, x, which) => { const t = await openLoop(tag); if (!t) return false;
    /* the step of each arrow: its own title on a MAN station ("+5 MW"), the row title on a controller ("MV: ▲ 1 · ▲▲ 5 % per press") */
    const steps = await p.evaluate(() => [...document.querySelectorAll('#plfp button.stp')].filter(b => b.getBoundingClientRect().width > 0).map(b => { const t = b.textContent.trim(), own = b.title.match(/[-+]?\d[\d.]*/),
      row = (b.parentElement && b.parentElement.title) || '', m = row.match(t.length === 2 ? /▲▲\s*([\d.]+)/ : /▲\s*([\d.]+)/); return [t, Math.abs(parseFloat(own ? own[0] : m ? m[1] : NaN))]; }));
    const sz = (k, d) => { const q = steps.find(s => s[0] === k); return q && q[1] > 0 ? q[1] : d; }, small = sz('▲', 1), big = sz('▲▲', small * 5);
    let v0 = null, still = 0, dPrev = null, fine = false; const box = {};
    for (let k = 0; k < 80; k++) { const r = await read(t); const v = which === 'mv' || !isFinite(r.sv) || r.sv === null ? r.mv : /MAN/.test(r.mode) ? r.mv : r.sv; const d = x - v;
      if (Math.abs(d) < small * 0.6) break;
      /* the value does not answer the arrows (a tracking station, a held output): said, not forced another way */
      if (v0 !== null && Math.abs(v - v0) < small * 0.1) { if (++still >= 4) { await log(tag, 'the arrows do not move it (held / tracking):', JSON.stringify(r)); return false; } } else still = 0;
      v0 = v;
      /* the big arrow only while far and still going the same way (a flip of the sign = it went past: the small arrow from then on) */
      if (dPrev !== null && Math.sign(d) !== Math.sign(dPrev)) fine = true; dPrev = d;
      const a = !fine && Math.abs(d) >= big ? (d > 0 ? '▲▲' : '▼▼') : d > 0 ? '▲' : '▼';
      /* the four arrows are found once per faceplate (a locator search per press took ~8 s: rehearsal 2, 2026-12-23, the drum fell to L.L.
         while the operator was still at the arrows); the presses are then mouse clicks on those places, as an operator does */
      if (!box[a]) { const q = await where('#plfp button.stp', '^' + a + '$'); if (!q) { await log('NOT FOUND on the screen:', tag, a); return false; } box[a] = q; }
      await clickAt(box[a].x, box[a].y); if (k < 2 || k % 5 === 0) await log('click', tag, a);
      /* the next look waits for the faceplate to show the press (the value read before it changed gave a second press: ▲▲ ▼▼ ▲▲ ...) */
      for (let w = 0; w < 8; w++) { await nap(150); const r2 = await read(t); const v2 = which === 'mv' || !isFinite(r2.sv) || r2.sv === null ? r2.mv : /MAN/.test(r2.mode) ? r2.mv : r2.sv; if (Math.abs(v2 - v) >= small * 0.5) break; } }
    const r = await read(t); await log(tag, 'set to', x, '->', JSON.stringify(r)); return true; };
  /* a TCS CRT push button drawn on a turbine page (a hook 'crt:<port>') */
  const crtPg = {}; /* the page where each CRT port was found */
  const crt = async (port, title) => { const sel = `#plantws [data-hook="crt:${port}"]`; if (!(await where(sel))) for (const pg of title ? [title] : [crtPg[port]].concat(TURB).filter(Boolean)) { await page(pg); if (await where(sel)) { crtPg[port] = pg; break; } } const ok = await click(sel, '', 'CRT ' + port); await log('CRT', port, ok ? 'pressed' : 'NO HMI PATH'); return ok; };
  const closeFp = async () => { if (await fp()) await click('#plfp button', '^✕$', 'close faceplate'); };
  /* ---- the operator primitives of the test operator (base.cjs), done by clicks ---- */
  /* T('man' | 'auto' | 'rem', tag, value): the loop faceplate (M / A / R, then the arrows) */
  const T = async (k, tag, x) => {
    if (k === 'motor') return press(tag, null, x ? 'START' : 'STOP');
    if (k === 'tcs') return tcs(tag, x);
    const m = { man: 'MAN', auto: 'AUTO', rem: 'REM', loc: 'LOC' }[k];
    if (!m) { await log('NO HMI PATH: T', k, tag); return 'no ' + k; }
    if (!(await mode(tag, m))) return 'no ' + m + ' button';
    if (x != null && isFinite(x) && k !== 'rem') await setVal(tag, x, k === 'man' ? 'mv' : 'sv');
    return '';
  };
  /* the faceplate of the machine or valve that a DITL sheet drives: the page item whose registry binding is that sheet */
  const itemOf = (sheet, row) => p.evaluate(([sheet, row]) => { const cand = [];
    const nm = String(sheet).replace(/^\(\w+\)\s*/, '').replace(/^#\d+\s*/, '');
    for (const d of HX.pages) { const all = d.plan ? d.plan.items : (d.lanes || []).flatMap(L => L.items.flatMap(c => (Array.isArray(c) ? c : [c])));
      /* bind.d may carry a note ("DITL-113 (local panel start)"); bind.sti = [sheet, RUNNING row, TRIP row] of a machine started at its
         local panel (the air compressors: live line-up 2026-12-24 "no page item drives DITL-113", their page Instrument and plant air) */
      const hit = v => (Array.isArray(v) ? hit(v[0]) : typeof v === 'string' && /^DITL/.test(v) && ((v = v.replace(/\s*\(.*\)$/, '')) === nm || v.endsWith(' ' + nm) || nm.endsWith(v)));
      for (const it of all) { if (!it) continue;
        /* a push-button box that opens a machine (HX.B hook with mach: the sootblower steam supply valve MV-SB1001 on Sootblowers, DITL-80S;
           live 45 -> 90 MW 2026-12-25 "no page item drives DITL-80S") is that machine's item too */
        if (it.k === 'mach' || (it.k === 'hook' && it.mach)) { const m = HXREG.machines[it.mach]; if (m && Object.values(m.bind || {}).some(hit)) cand.push({ page: d.title, open: 'mach:' + it.mach, m });
          /* push buttons of the machine on another sheet (bind.df.pbs [label, row, address, .., .., sheet]: the bottom ash conveyors' START /
             STOP are rows of DITL-BA61, their state is DITL-BA59; live run 2026-12-24 "no page item drives DITL-BA61") */
          else if (m && m.bind && m.bind.df && (m.bind.df.pbs || []).some(q => q[5] && hit(q[5]) && (row == null || q[1] === row))) cand.push({ page: d.title, open: 'mach:' + it.mach, m, pbs: 1 });
          /* an auxiliary of the machine (bind.aux [button, sheet]: the BFWP lube oil pumps DITL-22): its button on the machine faceplate
             opens the auxiliary's own faceplate (live Cold line-up 2026-12-24: "no page item drives DITL-22", the pump never started) */
          for (const [lab, sh] of (m && m.bind && m.bind.aux) || []) if (hit(sh)) cand.push({ page: d.title, open: 'mach:' + it.mach, aux: lab }); }
        /* a valve: hx-app.js bindOf (the machine registry, else HXREG.sample.valves[tag].bind) */
        if (it.k === 'valve') { const m = HXREG.machines[it.valve], v = HXREG.sample && HXREG.sample.valves && HXREG.sample.valves[it.valve];
          if ((m && m.bind && hit(m.bind.mov)) || (v && hit(v.bind))) cand.push({ page: d.title, open: 'valve:' + it.valve, m: m || v }); } } }
    /* two machines on one sheet (debris filters S-1502 / S-1504 on DITL-39): the one whose push buttons list the row */
    const own = cand.find(c => row != null && c.m && c.m.bind && c.m.bind.df && (c.m.bind.df.pbs || []).some(q => q[1] === row));
    /* two valves on one MOV sheet (DITL-28C: XV-FA1055-A2 "TO SILENCE", -A3 "OUTLET SOV"): the one whose bind.tg (~ part of the row name)
       is in the row name */
    let rn = ''; try { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(nm)); rn = row == null ? '' : String(DREAD.inName(a, row)); } catch (e) {}
    const byTg = cand.length > 1 && rn ? cand.find(q => q.m && q.m.bind && typeof q.m.bind.tg === 'string' && /^~/.test(q.m.bind.tg) && rn.indexOf(q.m.bind.tg.slice(1)) >= 0) : null;
    /* the faceplate whose FIELD SELECTOR is that row (bind.df.sel: the Sootblower sequence on DITL-80A row 15, not a blower on the same sheet) */
    const selC = cand.find(c => row != null && c.m && c.m.bind && c.m.bind.df && c.m.bind.df.sel === row);
    const c = selC || own || byTg || cand.find(q => !q.aux) || cand[0]; return c ? { page: c.page, open: c.open, aux: c.aux } : null; }, [sheet, row]);
  const rowName = (sheet, row) => p.evaluate(([sh, r]) => { const a = S.sheets.concat(WORLD.inst || []).find(x => x.name.endsWith(sh)); try { return DREAD.inName(a, r).replace(/^Input row \d+ · /, ''); } catch (e) { return ''; } }, [sheet, row]);
  const fpButtons = () => p.evaluate(() => { const f = [...document.querySelectorAll('#fpop,#fpop2,.fpo-box,#plfp')].filter(x => x.getBoundingClientRect().width > 0);
    return f.flatMap(x => [...x.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0 && !b.disabled).map(b => b.textContent.trim())); });
  const WORDS = ['START', 'STOP', 'OPEN', 'CLOSE', 'AUTO', 'MAN', 'REMOTE', 'LOCAL', 'RESET', 'ON', 'OFF', 'RUN', 'BYPASS', 'REINSTATE', 'ISOLATE'];
  /* the items of every page (HX.pages: a plan or lanes) in the page */
  const ITEMS = "d => (d.plan ? d.plan.items : (d.lanes || []).flatMap(L => L.items.flatMap(c => (Array.isArray(c) ? c : [c])))).filter(Boolean)";
  /* a machine of the field (bind.fld: local panel equipment, the chemical dosing pumps, the oil purifier) or of the TCS (bind.tcs: the
     turbine oil pumps) by its registry key: its faceplate, then the button (coordinator 2026-12-24: these were JS steps) */
  const machKey = async (key, btn) => {
    const it = await p.evaluate(([key, I]) => { const items = (0, eval)(I); for (const d of HX.pages) for (const i of items(d)) if (i.k === 'mach') { const b = (HXREG.machines[i.mach] || {}).bind || {}; if (b.fld === key || b.tcs === key) return { page: d.title, open: 'mach:' + i.mach }; } return null; }, [key, ITEMS]);
    if (!it) { await log('NO HMI PATH: no page item for the machine', key); return 'NO HMI PATH'; }
    if (!(await where(`#plantws [data-open="${it.open}"]`))) await page(it.page);
    if (!(await click(`#plantws [data-open="${it.open}"]`, '', it.open))) return 'NOT FOUND';
    await nap(900);
    const sel = '#fpop button,#fpop2 button,.fpo-box button,#plfp button', bs = await fpButtons();
    if (!bs.some(b => new RegExp('^' + btn + '$').test(b))) {
      const all = await p.evaluate(s => [...document.querySelectorAll(s)].filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim() + (b.disabled ? ' (off)' : '')), sel);
      if (all.some(b => new RegExp('^' + btn + ' \\(off\\)$').test(b))) { await log(it.open, btn, '-> already (the button is off: the machine is in that state)'); await closeAny(); return ''; }
      await log('NO HMI PATH: faceplate', it.open, 'has no', btn, '| buttons:', all.join(',')); await closeAny(); return 'NO HMI PATH'; }
    await click(sel, '^' + btn + '$', it.open + ' ' + btn); await nap(700);
    if (await where('button', '^EXECUTE$')) await click('button', '^EXECUTE$', 'EXECUTE');
    await log('press', it.open, btn); await closeAny(); return ''; };
  /* a CRT push button of an analog sheet on a page (hmi-mock.js [data-apb="SHEET|ADDRESS|..."], the 1 / 3 ELEMENT select of ABC-010 on
     Feedwater): its page, then the button */
  const apb = async (sh, a) => {
    const key = 'data-apb="' + sh + '|' + a, pg = await p.evaluate(([key, I]) => { const items = (0, eval)(I); for (const d of HX.pages) if (items(d).some(i => JSON.stringify(i).indexOf(key.replace(/"/g, '\\"')) >= 0 || JSON.stringify(i).indexOf(key) >= 0)) return d.title; return null; }, [key, ITEMS]);
    if (!pg) { await log('NO HMI PATH: no page has the CRT push button', sh, a); return 'NO HMI PATH'; }
    const sel = `#plantws [data-hook^='${key}']`;
    await closeAny(); /* an open faceplate can lie over the button (probe 2026-12-24: NOT FOUND after the faceplates before) */
    if (!(await where(sel))) await page(pg);
    let ok = await click(sel, '', 'CRT ' + sh + ' ' + a);
    /* probe 2026-12-24: NOT FOUND right after another page's faceplate, found from a clean page: close, open the page again, retry once */
    if (!ok) { await closeAny(); await page(pg); await nap(1500); ok = await click(sel, '', 'CRT ' + sh + ' ' + a); }
    await log('CRT push button', sh, a, ok ? 'pressed' : 'NOT FOUND'); return ok ? '' : 'NOT FOUND'; };
  /* a field hand valve (fp-pop fieldPct, page items HX.HV with hp 'fv:<tag>'): its field faceplate, then the opening button */
  const fieldValve = async (tag, pct) => {
    const pg = await p.evaluate(([tag, I]) => { const items = (0, eval)(I); for (const d of HX.pages) if (items(d).some(i => i.hp === 'fv:' + tag)) return d.title; return null; }, [tag, ITEMS]);
    if (!pg) { await log('NO HMI PATH: no page item for the field valve', tag); return 'NO HMI PATH'; }
    const sel = `#plantws [data-hp="fv:${tag}"]`; /* hx-core.js HX.HV renders data-hp="fv:<tag>" */
    if (!(await where(sel))) await page(pg);
    if (!(await click(sel, '', 'field valve ' + tag))) return 'NOT FOUND';
    await nap(900);
    const v = Math.round(pct), FB = '#fpop button,#fpop2 button,.fpo-box button,#plfp button', lab = v === 0 ? 'CLOSE' : v === 100 ? 'OPEN' : v + ' %';
    /* a fixed SOP opening when the faceplate has it, else the hand wheel: the POSITION % entry and SET % (fp-pop.js fieldPct) */
    if (await where(FB, '^' + lab + '$')) { await click(FB, '^' + lab + '$', tag + ' ' + lab); }
    else { const IN = `#fpop input[aria-label^="${tag} position"],.fpo-box input[aria-label^="${tag} position"]`;
      if (!(await click(IN, '', tag + ' position entry'))) { await log('NO HMI PATH: field valve', tag, 'has no position entry'); await closeAny(); return 'NO HMI PATH'; }
      await p.keyboard.press('Control+A'); await p.keyboard.type(String(v), { delay: 60 }); await nap(300);
      if (!(await click(FB, '^SET %$', tag + ' SET ' + v + ' %'))) { await log('NO HMI PATH: field valve', tag, 'SET %'); await closeAny(); return 'NO HMI PATH'; } }
    await nap(800); const now = await p.evaluate(t => Math.round(+(AN.swValves ? AN.swValves()[t] : NaN)), tag);
    await log('field:', tag, 'to', v, '% ->', now, '%'); await closeAny(); return now === v ? '' : 'NOT SET'; };
  const press = async (sheet, row, want) => {
    const nm = want || (row == null ? '' : await rowName(sheet, row)); /* want: the faceplate button to take (MAN on an AUTO MODE SELECTED row) */
    let it = await itemOf(sheet, row);
    /* one field input is one signal on every sheet that reads it (CLAUDE.md 1): a field selector row with no page item of its own (DITL-80M
       row 1 I.073F "N-1011~38 SOOTBLOWERS SYSTEM REMOTE SELECTED", live 45 -> 90 MW 2026-12-25) is turned on the faceplate of another sheet
       that reads the same I. address (DITL-80A row 15, Sootblower sequence); the field operator's turn sets every row of it (op-api fieldRow) */
    if (!it && row != null) { const alt = await p.evaluate(([sh, r]) => { const all = S.sheets.concat(WORLD.inst || []), a = all.find(x => x.name.endsWith(sh)); let ad = '';
        try { ad = (String(DREAD.inName(a, r)).match(/\bI\.[0-9A-F]{4}\b/) || [''])[0]; } catch (e) {} if (!ad) return [];
        const o = []; for (const b of all) { if (b === a) continue; for (let k = 0; k < 400; k++) { let n; try { n = String(DREAD.inName(b, k)); } catch (e) { break; } if (new RegExp('(^|[^-])' + ad.replace('.', '\\.') + '\\b').test(n)) o.push([b.name.replace(/^\(\w+\)/, ''), k]); } } return o; }, [sheet, row]);
      for (const [s2, r2] of alt) { it = await itemOf(s2, r2); if (it) { await log('same field input on', s2, 'row', r2 + 1); break; } } }
    if (!it) { await log('NO HMI PATH: no page item drives', sheet, 'row', row, nm); return 'NO HMI PATH'; }
    if (!(await where(`#plantws [data-open="${it.open}"]`))) await page(it.page);
    if (!(await click(`#plantws [data-open="${it.open}"]`, '', it.open))) return 'NOT FOUND';
    await nap(900);
    if (it.aux && !(await click('#fpop button,#fpop2 button,.fpo-box button,#plfp button', '^' + it.aux + '$', it.aux))) return 'NOT FOUND';
    if (it.aux) await nap(900);
    const bs = await fpButtons();
    const u = String(nm).toUpperCase();
    /* the faceplate button named by the row (a whole-word match, the longest first: REMOTE AUTO START -> START is not taken over AUTO START) */
    /* the faceplate button whose words are all in the row name ("BURNER C "ON" P.B." -> BURNER ON, not IGNITER ON), the most words first */
    const uw = u.replace(/"/g, ' ').split(/[^A-Z0-9]+/).filter(Boolean);
    let pick = bs.filter(b => { const w = b.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean); return w.length && w.every(x => uw.includes(x)) && w.some(x => WORDS.includes(x)); })
      .sort((a, b) => b.split(/\s+/).length - a.split(/\s+/).length || b.length - a.length)[0];
    /* the faceplate shows only the command it can take: START gone and STOP there = it already runs (CEP A, debris filter S-1502 in the
       live line-up 2026-12-24). Taken as done, logged */
    /* AUTO / MANUAL, REMOTE / LOCAL too: a valve already in AUTO shows "AUTO" greyed and MANUAL to press (XV-CD1114, live roll from a
       save taken after its AUTO, 2026-12-24) */
    const OPP = { START: 'STOP', STOP: 'START', OPEN: 'CLOSE', CLOSE: 'OPEN', ON: 'OFF', OFF: 'ON', AUTO: 'MANUAL', MANUAL: 'AUTO', REMOTE: 'LOCAL', LOCAL: 'REMOTE' };
    const want1 = uw.find(x => OPP[x]), allBs = await p.evaluate(() => [...document.querySelectorAll('#fpop button,#fpop2 button,.fpo-box button,#plfp button')].filter(b => b.getBoundingClientRect().width > 0).map(b => (b.textContent.trim() + (b.disabled ? ' (off)' : ''))));
    if (!pick && want1 && bs.some(b => b.toUpperCase().split(/[^A-Z]+/).includes(OPP[want1])) && !allBs.some(b => new RegExp('\\b' + want1 + '\\b').test(b.toUpperCase()) && !/\(off\)/.test(b))) {
      await log(sheet, 'row', row, nm, '-> already', want1 === 'STOP' || want1 === 'CLOSE' || want1 === 'OFF' ? 'done' : 'in that state', '(the faceplate offers only', OPP[want1] + ')'); await closeAny(); return ''; }
    /* the row's own command shown greyed ("AUTO START (off)", debris filter S-1502 from KANA's Hot save 2026-12-25): it is already in that state */
    const offSame = allBs.find(b => /\(off\)$/.test(b) && (w => w.length && w.every(x => uw.includes(x)) && w.some(x => WORDS.includes(x)))(b.replace(/\s*\(off\)$/, '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean)));
    /* YUI 2026-12-26 (Cold by mouse, piece 1 try 4): a greyed command is "already in that state" only when the faceplate also offers
       the other one (START greyed + STOP to press = it runs). START greyed with no STOP = the start is blocked (BFWP A before its lube
       oil pressure): REFUSED, not done */
    let oppOn = want1 && allBs.some(b => new RegExp('\\b' + OPP[want1] + '\\b').test(b.toUpperCase()) && !/\(off\)/.test(b));
    /* YUI 2026-12-26 (piece 1 tries 9 / 10: BFWP lube oil pump, FA blower A START greyed a few seconds after its line-up): the operator
       keeps the faceplate open and waits for the command to be offered (a valve still on its travel, a pressure still rising), up to
       120 s of plant time, reading the screen only; what the logic still missed is logged, then it is pressed or refused */
    if (!pick && offSame && want1 && !oppOn) {
      const t0 = await p.evaluate(() => AN.unit.t), miss0 = await p.evaluate(sh => { try { const L = LS_OP.interlock(sh); return ((L && L.miss) || []).map(x => x.svc || x.t || '').join(', '); } catch (e) { return ''; } }, sheet);
      let on2 = false, dt = 0;
      while (dt < 120) { await nap(500); dt = (await p.evaluate(() => AN.unit.t)) - t0;
        const b2 = await p.evaluate(w => [...document.querySelectorAll('#fpop button,#fpop2 button,.fpo-box button,#plfp button')].filter(b => b.getBoundingClientRect().width > 0 && !b.disabled).map(b => b.textContent.trim().toUpperCase()), want1);
        if (b2.some(b => b === offSame.replace(/\s*\(off\)$/, '').toUpperCase())) { on2 = true; break; } }
      await log(sheet, 'row', row, nm, on2 ? '-> waited ' + Math.round(dt) + ' s of plant for ' + offSame.replace(/\s*\(off\)$/, '') + ' to be offered' : '-> still greyed after 120 s of plant', '| missing at first:', miss0 || 'none listed');
      if (on2) pick = offSame.replace(/\s*\(off\)$/, ''); }
    if (!pick && offSame && want1 && !oppOn) { await log(sheet, 'row', row, nm, '-> REFUSED: the faceplate shows', offSame, 'greyed and no', OPP[want1], '| buttons:', allBs.join(',')); await closeAny(); return 'REFUSED'; }
    if (!pick && offSame) { await log(sheet, 'row', row, nm, '-> already in that state (', offSame, ')'); await closeAny(); return ''; }
    if (!pick) { await log('NO HMI PATH: faceplate', it.open, 'has no button for', sheet, 'row', row, nm, '| buttons:', allBs.join(',')); await closeAny(); return 'NO HMI PATH'; }
    await click('#fpop button,#fpop2 button,.fpo-box button,#plfp button', '^' + pick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', pick);
    /* YUI 2026-12-26 (coordinator: the PA fan REMOTE that did not light, 2 in 5 Cold tries): the faceplate asks EXECUTE in a bar; the
       tool looked for it once after 500 ms and went on without it when the page was still busy with the plant scan (fast forward, a
       second run on the same CPU), so the press was logged but never sent. Now it waits for the bar (up to 5 s, as an operator waits for
       it) and logs when it never came */
    const hasEx = await p.evaluate(() => [...document.querySelectorAll('#fpop button,#fpop2 button,.fpo-box button,#plfp button')].some(b => b.textContent.trim() === 'EXECUTE'));
    let exOk = false, exK = 0;
    for (; exK < (hasEx ? 25 : 3) && !exOk; exK++) { await nap(200); exOk = !!(await where('button', '^EXECUTE$')); }
    if (exOk && exK > 3) await log('EXECUTE bar came late: after about', exK * 200, 'ms (the old tool looked once at 500 ms and went on without it)');
    if (exOk) await click('button', '^EXECUTE$', 'EXECUTE');
    /* YUI 2026-12-26: the click on EXECUTE is judged by the bar closing (piece 1: the button moved 23 px after it showed, the click
       landed under it, the bar stayed and nothing was sent; fp-pop.js now keeps it still). Not clicked again: logged */
    const exMiss = exOk && (await nap(300), !!(await where('button', '^EXECUTE$')));
    if (exMiss) await log('EXECUTE CLICK NOT TAKEN: the bar is still up after the click (', sheet, 'row', row, nm, ')');
    await nap(500);
    await log('press', sheet, 'row', row, nm, '->', it.open, pick, exMiss ? '(EXECUTE NOT TAKEN: not sent)' : exOk || !hasEx ? '' : '(NO EXECUTE BAR: not sent)');
    await closeAny();
    return '';
  };
  const closeAny = async () => { for (let k = 0; k < 3; k++) { const q = await where('#fpop button.fpo-x,#fpop2 button.fpo-x,#plfp button', '^✕$'); if (!q) return; await clickAt(q.x, q.y); await nap(300); } };
  /* TCS commands: the push buttons of the Turbine start page (data-tpb) and the CRT of the Turbine operation page */
  const TPB = { tripreset: 1, holdoff: 1, trip: 1, shutdown: 1, roll: 1, excite: 1, sync: 1, loadup: 1, normal: 1, warm: 'roll', prep: 'roll', rub: 'roll', accel: 'roll' };
  const tcs = async (cmd, arg) => {
    /* the automatic start-up panel of the Turbine station page "Start-up criteria" (src/station/station.js criteria(): Automatic start-up
       on / off, Hold, Hold off, the nine step buttons with "Press again" to confirm, a Bypass beside each criterion). The CRT cards of
       the HX page "Turbine operation" are not in the station's page list */
    const SC = 'Start-up criteria', STEP = { warm: 'HP turbine warming', prep: 'Preparation', rub: 'Turbine rub check', accel: 'Acceleration', excite: 'Excitation', sync: 'Synchronizing and initial load', normal: 'Normal operation', shutdown: 'Turbine shut-down' };
    const scBtn = async (re, what) => { if (!(await where('button', re))) await page(SC); return click('button', re, what); };
    if (cmd === 'auto') {
      if (!(await where('button', '^Automatic start-up$'))) await page(SC);
      const on = await p.locator('button', { hasText: /^Automatic start-up$/ }).first().getAttribute('aria-pressed').catch(() => null);
      if ((on === 'true') === !!arg) return '';
      const ok = await scBtn('^Automatic start-up$', 'Automatic start-up ' + (arg ? 'on' : 'off')); await log('TCS ATS', arg ? 'on' : 'off', ok ? 'pressed' : 'NO HMI PATH'); return ok ? '' : 'NO HMI PATH'; }
    if (cmd === 'holdoff' || cmd === 'hold') { const ok = await scBtn(cmd === 'hold' ? '^Hold$' : '^Hold off$', cmd); await log('TCS', cmd, ok ? 'pressed' : 'NO HMI PATH'); return ok ? '' : 'NO HMI PATH'; }
    if (STEP[cmd]) { const n = STEP[cmd]; let ok = await scBtn('^' + n + '$', 'step ' + n); await nap(500);
      if (ok && (await where('button', '^Press again: ' + n + '$'))) ok = await click('button', '^Press again: ' + n + '$', 'Press again: ' + n);
      await log('TCS step', n, ok ? 'pressed' : 'NO HMI PATH'); return ok ? '' : 'NO HMI PATH'; }
    /* the criterion 1.2 TCS NORMAL bypass (stage 3: CRT:TCA550.m2.BYPASS): the Bypass beside it on the same page */
    if (cmd === 'tce' && arg && /TCA550\.m2\.BYPASS/.test(arg.port)) {
      await page(SC);
      /* the row of criterion 1.2 (its number cell .st-cn), scrolled into view; a row shown Met or Bypassed has no Bypass: nothing to press
         (live roll 2026-12-24 stopped here: "not on the page" was logged for a row with no button) */
      /* the page is in a shadow root: Playwright locators reach it, a querySelectorAll does not */
      const row = p.locator('.st-cr').filter({ has: p.locator('.st-cn', { hasText: /^1\.2$/ }) }).last();
      if (!(await row.count())) { await shot('criterion 1.2 not listed'); await log('NO HMI PATH: criterion 1.2 not on the Start-up criteria page now; rows:', (await p.locator('.st-cr .st-cn').allTextContents()).join(',')); return 'NO HMI PATH'; }
      const bt = row.locator('button', { hasText: /^(Bypass|Press again: Bypass)$/ });
      if (!(await bt.count())) { await log('criterion 1.2:', (await row.locator('.st-cs').textContent()) || '', '(no Bypass to press)'); return ''; }
      await bt.first().scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {}) /* the row repaints each second (its state blinks): a wait for a stable element timed out and stopped the Hot live run 2026-12-25 */; const R = await bt.first().boundingBox().catch(() => null); if (!R) { await log('criterion 1.2: Bypass not placed on the screen now, pressed next minute'); return ''; } const q = { x: R.x + R.width / 2, y: R.y + R.height / 2 };
      await clickAt(q.x, q.y); await nap(400); await clickAt(q.x, q.y); await log('criterion 1.2 Bypass pressed (twice: Press again)'); return ''; }
    /* a CRT push button of the TCS operator station (stage 3 ANN RESET: CRT:TCE050.TCE050_1_IKR / _IYS): the page Turbine operation of
       the Turbine station list (src/station/station.js TCS_GROUPS 'turbine-operation', card "Turbine alarm reset"); live roll 2026-12-24
       stopped here because the tool still said the page was not in the list */
    if (cmd === 'tce' && arg && /^CRT:/.test(arg.port || '')) return (await crt(arg.port, 'Turbine operation')) ? '' : 'NO HMI PATH';
    if (cmd === 'tce') { await log('NO HMI PATH: TCS port', arg && arg.port); return 'NO HMI PATH'; }
    /* a push button of an IBD sheet of the TCS (YUI 2026-12-26, the turbine drain valves): its button on the page Turbine oil pumps and
       motors (hx-page-turbine-motors.js, hook ibd:<sheet>.<PB>) */
    if (cmd === 'ibd' && arg) { const sel = `#plantws [data-hook="ibd:${arg.id}.${arg.pb}"]`; if (!(await where(sel))) await page('Turbine oil pumps and motors');
      const ok = await click(sel, '', 'IBD ' + arg.id + ' ' + arg.pb); await log('TCS IBD', arg.id, arg.pb, ok ? 'pressed' : 'NO HMI PATH'); return ok ? '' : 'NO HMI PATH'; }
    /* Generator panel Open 41 (YUI 2026-12-28): the button arms on the first press ("Press again"), the second press sends it */
    if (cmd === 'gen' && arg && arg.op === 'open41') { await page('Generator panel'); let ok = await click('button', '^Open 41', 'Open 41'); await nap(700);
      if (ok) await click('button', '^(Press again|Open 41)', 'Open 41 (second press)'); await log('generator panel: Open 41', ok ? 'pressed' : 'NO HMI PATH'); return ok ? '' : 'NO HMI PATH'; }
    if (cmd === 'gen' && arg && arg.op === 'reset86') { await page('Generator panel'); const ok = await click('button', '^Reset lockout relays', 'Reset lockout relays'); await log('generator panel: Reset lockout relays', ok ? 'pressed' : 'NO HMI PATH'); return ok ? '' : 'NO HMI PATH'; }
    const b = TPB[cmd];
    if (!b) { await log('NO HMI PATH: TCS', cmd, JSON.stringify(arg)); return 'NO HMI PATH'; }
    const k = b === 1 ? cmd : b, sel = `#plantws [data-hook='data-tpb="${k}"']`;
    if (!(await where(sel))) await page('Turbine start');
    const ok = await click(sel, '', 'TCS ' + k);
    await log('TCS', cmd, '->', k, ok ? 'pressed' : 'NOT FOUND');
    if (!ok) return 'NOT FOUND';
    /* LOAD UP asks the target load (MW) and the rate (%/min) in the app's question box (hmi-mock.js, lsAskText; not in DCS control
       mode): the operator types them, as on the TCS panel. The load down of AOI 2026-12-23 (PR 900: 0.6 MW a minute) is this press
       with a lower target each minute */
    if (k === 'loadup' && arg != null) {
      const mw = typeof arg === 'object' ? arg.mw : arg, rate = typeof arg === 'object' && arg.rate ? Math.max(0.01, Math.min(5, arg.rate)) : null;
      /* no rate given: the operator keeps the rate the box shows (the TCS setting), as the headless test (AN.turbine('loadup', MW)) does;
         rehearsal 2 typed 2 %/min (3 MW/min) and loaded faster than the test operator it copies */
      for (const [what, x] of [['target load', mw], ['rate', rate]]) {
        await nap(700);
        const box = p.locator('input:not([readonly]):visible');
        if (!(await box.count().catch(() => 0))) { await log('LOAD UP: no question box (DCS control mode: the TCS follows the DCS)'); break; }
        if (x != null) { await p.keyboard.press('Control+A'); await p.keyboard.type(String(+(+x).toFixed(2)), { delay: 60 }); await nap(250); }
        if (!(await click('button', '^OK$', 'OK'))) await p.keyboard.press('Enter');
        await log('LOAD UP:', what, x == null ? 'kept as shown' : x);
      }
    }
    return '';
  };
  /* a CRT button by its card title and label on the Turbine operation page */
  /* the Turbine tab of the page list names its pages shorter than their titles (Turbine operation = "Operation" ...): a CRT button is
     looked for on each of them */
  const TURB = ['Operation', 'Speed and load', 'Start-up criteria', 'Protection', 'Turbine trip', 'Valve tests', 'Overspeed test', 'Turbine start'];
  const crtLabel = async (card, label) => {
    let q = null;
    for (const pg of TURB) { await page(pg); q = await findCrt(card, label); if (q) break; }
    if (!q) { await log('NO HMI PATH: CRT', card, label); return false; }
    await clickAt(q.x, q.y); await log('CRT', card, label, 'pressed'); return true;
  };
  const findCrt = (card, label) => p.evaluate(([card, label]) => { const t = [...document.querySelectorAll('#plantws text')].find(x => x.textContent.trim() === card); if (!t) return null; const tr = t.getBoundingClientRect();
      const bs = [...document.querySelectorAll('#plantws [data-hook^="crt:"]')].map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => e.textContent.trim().startsWith(label) && r.y > tr.y && r.y < tr.y + 60 && Math.abs(r.x - tr.x) < 420).sort((a, b) => a[1].y - b[1].y);
      if (!bs.length) return null; const r = bs[0][1]; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, [card, label]);
  return { page: p, b, ctx, errs, acts, noPath, machKey, fieldValve, apb, log, shot, click, clickAt, moveTo, where, speed, run, pause, wait, pageTo: page, openLoop, read, mode, setVal, crt, closeFp, plantMenu, T, press, tcs, crtLabel, closeAny,
    close: async () => { await ctx.close(); await b.close(); } };
};
