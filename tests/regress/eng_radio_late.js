// The radio (3.2.0 Web Worker, stage c: src/world/eng.js): a patch that the engine made BEFORE an operator write reached it must not
// go over that write on the page. Live run rehearsal 2026-12-23 (drum level LICBR1001A in MANUAL, ▼▼ presses on the faceplate): the page
// had already sent the write (the 500 ms flush, or the flush of the patch before); the next patch of the engine still had the old
// output and put it back on the page; the engine had the new one and, as it did not change again, never sent it: one press in three
// was lost and page and engine were apart. In node: A = the engine (worker), B = the mirror of the page; the operator writes the MV of
// a controller in MANUAL on B, the write leaves (flush), A scans and sends its patch BEFORE it takes the write; B takes that patch.
// Usage: node tests/regress/eng_radio_late.js
const fs = require('fs'), vm = require('vm'), zlib = require('zlib'), path = require('path');
const { worldBundle } = require('../../tools/build/engine-bundle.js');
const code = worldBundle();
const gz = f => zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', f), 'utf8').trim(), 'base64')).toString();
const mk = () => {
  const ctx = { console: { log() {}, warn() {}, error: (...a) => console.log('ENGINE ERROR', ...a) }, structuredClone, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {}, performance: { now: () => Date.now() }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, msg() {}, atob: s => Buffer.from(s, 'base64').toString('binary') };
  ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  const { AN, DITL, WORLD } = ctx;
  AN.sheets = gz('apre.txt').split('\n').filter(Boolean).map(l => JSON.parse(l));
  AN.plantOn = true;
  for (const sh of AN.sheets) ctx.ENGINE.E.ensure(sh);
  AN.adesPut(JSON.parse(gz('ades.txt')));
  ctx.__st150 = gz('st150.txt');
  vm.runInContext('AN.st150 = JSON.parse(__st150); delete globalThis.__st150', ctx);
  DITL.S = { sheets: gz('pre.txt').split('\n').filter(Boolean).map(l => JSON.parse(l)), cur: 0 };
  WORLD.set(true);
  AN.reset();
  DITL.ditlStates();
  return { ctx, AN, DITL, WORLD, ENG: ctx.ENG, C1: AN.sheets.find(s => s.name === 'ABC-001C') };
};
let fail = 0;
const ck = (ok, w) => { console.log((ok ? 'PASS ' : 'FAIL ') + w); if (!ok) fail++; };
const scan = X => { X.ctx.ENGINE.E.stepSet(X.C1, 0.5); X.WORLD.tick(0.5); };
(async () => {
  const A = mk(), B = mk();
  A.AN.plantLoad150();
  A.ctx.DITL150.apply();
  for (let k = 0; k < 20; k++) scan(A);
  const KA = JSON.stringify(A.AN.engState.capture()), KD = JSON.stringify(A.DITL.ditlCapture());
  B.AN.i = A.AN.i;
  B.AN.engState.apply(JSON.parse(KA));
  B.DITL.ditlApply(JSON.parse(KD));
  B.DITL.SIM = A.DITL.SIM = true;
  B.ctx.DITL150.on = A.ctx.DITL150.on;
  /* the M press of the faceplate (src/ui/hmi/hmi.js setMode + pulse): the leg of the A/M switch, the .MAN status, settle; the MV write
     of the faceplate (hmi.js setMV): the MAN block output or the manual input, settle */
  const manPress = (X, S, c) => { const st = S.rt.st[c.amt.id]; st.al = c.autoLeg; st.fm = c.autoLeg === 'A' ? 'B' : 'A'; X.AN.latchMode(c.tag, 'MAN'); X.AN.settle(); };
  const mvOf = (S, c) => +S.rt.v[c.b.o[0]];
  const mvSet = (S, c, v, X) => { if (c.manBlk && S.rt.st[c.manBlk.id]) S.rt.st[c.manBlk.id].val = v; else S.rt.ext[c.manNet] = v; X.AN.settle(); };
  /* the controller: the first one whose MV in MANUAL answers a write at this state (at 150 MW the drum level LICBR1001A is held by
     its logic); found on B before the radio starts, then B takes the keyframe again */
  let TAG = null;
  const all = [];
  for (const sh of B.AN.sheets) if (sh.S) for (const c of B.AN.hmiCtrls(sh.S)) if (c.amt && !c.remote && (c.manBlk || c.manNet != null)) all.push([sh, c]);
  for (const [sh, c] of all) {
    manPress(B, sh.S, c);
    const v = mvOf(sh.S, c), w = v > 50 ? v - 10 : v + 10;
    mvSet(sh.S, c, w, B);
    if (Math.abs(mvOf(sh.S, c) - w) >= 1e-6) continue;
    scan(B);
    scan(B);
    if (Math.abs(mvOf(sh.S, c) - w) >= 1e-6) continue; /* held again by its logic after a scan */
    /* and whose block state the engine changes every scan (its PV moves: the filter, the tracking), so that each patch of the engine
       carries that slot, as the drum level did in the live run */
    const SA0 = A.AN.sheets.find(x => x.name === sh.name).S, j0 = JSON.stringify(SA0.rt.st[c.b.id]);
    scan(A);
    if (JSON.stringify(SA0.rt.st[c.b.id]) !== j0) { TAG = c.tag; break; }
  }
  ck(!!TAG, 'a controller whose MANUAL output answers a write: ' + TAG + ' (' + all.length + ' looked at)');
  B.AN.engState.apply(JSON.parse(JSON.stringify(A.AN.engState.capture())));
  B.DITL.ditlApply(JSON.parse(JSON.stringify(A.DITL.ditlCapture())));
  B.AN.i = A.AN.i;
  const toA = [], toB = [];
  A.ENG.start('engine', { postMessage: m => toB.push(structuredClone(m)) });
  A.ENG.gap = 0;
  B.ENG.start('mirror', { postMessage: m => toA.push(structuredClone(m)) });
  const toEngine = async () => { while (toA.length) await A.ENG.onMsg(toA.shift()); };
  const toPage = async () => { while (toB.length) await B.ENG.onMsg(toB.shift()); };
  const pair = X => { for (const sh of X.AN.sheets) if (sh.S) { const c = X.AN.hmiCtrls(sh.S).find(c => c.tag === TAG); if (c) return [sh.S, c]; } };
  const [SA, cA] = pair(A), [SB, cB] = pair(B);
  manPress(B, SB, cB);
  await toEngine();
  for (let k = 0; k < 4; k++) { scan(A); A.ENG.send(); await toPage(); await toEngine(); }
  const v0 = mvOf(SB, cB);
  ck(Math.abs(v0 - mvOf(SA, cA)) < 1e-6, 'before: ' + TAG + ' page MV ' + v0.toFixed(2) + ' = engine MV ' + mvOf(SA, cA).toFixed(2));
  /* three presses, each sent at once and overtaken by a patch the engine made before it took them */
  let want = v0;
  for (const d of [5, 5, -5]) {
    want += d;
    mvSet(SB, cB, want, B);
    B.ENG.flush(); /* the write leaves (it is on the way to the engine) */
    scan(A);
    /* the engine's output moved in this scan before it took the write (in the live run: LICBR1001A and FICFW1007 both in MANUAL, the
       one follows the other, so the output changes every scan): the value and the block state go with the patch */
    SA.rt.v[cA.b.o[0]] += 0.013;
    if (SA.rt.st[cA.b.id] && 'out' in SA.rt.st[cA.b.id]) SA.rt.st[cA.b.id].out = SA.rt.v[cA.b.o[0]];
    A.ENG.send(); /* the engine's patch, made before it took the write */
    await toPage();
    const onPage = mvOf(SB, cB);
    ck(Math.abs(onPage - want) < 1e-6, 'press ' + (d > 0 ? '+' : '') + d + ': the late patch does not take it back on the page (' + onPage.toFixed(2) + ', pressed ' + want.toFixed(2) + ')');
    for (let k = 0; k < 3; k++) { await toEngine(); scan(A); A.ENG.send(); await toPage(); }
    await toEngine();
    ck(Math.abs(mvOf(SA, cA) - want) < 1e-6 && Math.abs(mvOf(SB, cB) - want) < 1e-6, '  then engine ' + mvOf(SA, cA).toFixed(2) + ' = page ' + mvOf(SB, cB).toFixed(2) + ' = pressed');
  }
  console.log(fail ? fail + ' FAIL' : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e); process.exit(1); });
