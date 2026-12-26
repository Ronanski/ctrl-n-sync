// 3.2.0-beta.6 "BAKIT?" (WHY) and FIRST-OUT, what the operator sees:
// 1. At 150 MW the start-up drum level controller LICBR1001B is held in MANUAL: its faceplate "Why?" names the drawing reason
//    (M.0226 = 1 <- NOT <- FICFW1007.MAN = 0 / LICBR1001A.MAN = 0, ABC-010) and offers the input to change.
// 2. The info card of a tag answers "Why = value?" with the same walk.
// 3. One world ON: pressing BOILER EMERGENCY TRIP P.B. (DITL-03A input row 14) logs MASTER FUEL TRIP (MFT) in the Event log with
//    its cause captured at that scan (first-out).
// 4. One world ON: drum level L.L. on 2 of 3 channels -> MFT: one event, cause followed across DITL-03E down to ABC-010.
// Usage: node tests/regress/why.js [html]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/node22/lib/node_modules/playwright');const fs=require('fs');
const html=process.argv.find(a=>/\.html$/.test(a))||'dist/'+fs.readdirSync('dist').find(x=>/^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(String(e.message)));let f=0;const ck=(ok,t)=>{console.log((ok?'PASS ':'FAIL ')+t);if(!ok)f++};
await p.addInitScript(()=>{try{localStorage.setItem('ls-world','1')}catch(e){}});
await p.goto('file://'+require('path').resolve(html));await p.waitForTimeout(1500);
await p.evaluate(()=>AN.setCat('an'));await p.waitForFunction(()=>AN.sheets&&AN.sheets.length>=54,null,{timeout:60000});
await p.evaluate(()=>lsSetTab('operate'));await p.waitForTimeout(800);
await p.evaluate(()=>document.getElementById('load150').click());await p.waitForTimeout(500);await p.evaluate(()=>AN._startP);await p.waitForTimeout(2500); /* the 150 MW start and its DITL (app.js load150: AN._startP) */
/* KANA 2026-12-25: the start screen has no skip button now: the START STATE chip 150 MW, then the Engineer card (the logic), as the
   engineer does (tests/regress/lib.js startAs uses the Operator card) */
await p.locator('#scstart .scchips button',{hasText:/^\s*150 MW/}).first().click();await p.locator('#scstart .sccard',{hasText:/^\s*Engineer/}).first().click();
await p.waitForTimeout(500);await p.evaluate(()=>AN._startP);await p.waitForFunction(()=>window.AN&&AN.startState&&!AN._loading&&!(document.getElementById('scstart')||{}).offsetParent,null,{timeout:180000});await p.waitForTimeout(2500);
await p.evaluate(()=>{lsSetTab('logic');AN.go(AN.sheets.findIndex(s=>s.name==='ABC-010'))});await p.waitForTimeout(1200);
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.textContent.trim()==='RUN');x&&x.click()});await p.waitForTimeout(3000);
// 1. faceplate Why? (Mina F56, 3.2.1-beta.66: the force-manual line names the reason in words from AN.why, not "M.0226 = 1"; layout C: the Faceplate tab of the Details column shows the controller faceplates of the open analog sheet)
const fpt=await p.evaluate(()=>{const b=[...document.querySelectorAll('.scdtl button')].find(x=>x.offsetParent&&x.textContent.trim()==='Faceplate');if(!b)return null;const q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]});if(fpt){await p.mouse.click(fpt[0],fpt[1]);await p.waitForTimeout(1500)}
const w=await p.evaluate(async()=>{const vis=e=>!!(e&&e.getClientRects().length&&e.offsetWidth>0);const fp=[...document.querySelectorAll('.fp')].find(x=>vis(x)&&/LICBR1001B/.test(x.textContent));if(!fp)return {err:'no LICBR1001B faceplate'};
 const bt=fp.querySelector('.whyb');if(!vis(bt))return {err:'no Why? button'};bt.click();await new Promise(r=>setTimeout(r,300));
 const rows=[...fp.querySelectorAll('.whyr')].map(r=>r.textContent);const set=[...fp.querySelectorAll('.whyr.k-input .b')].map(x=>x.textContent);return {rows,set,fm:fp.querySelector('.whyx span').textContent}});
ck(!w.err&&/^FORCE MANUAL: (FICFW1007|LICBR1001A)\.MAN = 0 .*AUTO not allowed$/.test(w.fm)&&w.rows.some(r=>/^M\.0226 = 1 · OR/.test(r))&&w.rows.some(r=>/FICFW1007\.MAN = 0 · input of the operator/.test(r))&&w.rows.some(r=>/LICBR1001A\.MAN = 0 · input/.test(r))&&w.set.length===2,
 'LICBR1001B (ABC-010) at 150 MW: "'+(w.fm||w.err)+'", Why? shows '+(w.rows||[]).length+' lines: '+JSON.stringify((w.rows||[]).slice(0,5))+', change buttons '+JSON.stringify(w.set));
// 2. info card Why = ?
const ic=await p.evaluate(async()=>{const S=AN.sheets[AN.i].S;let n=-1;for(const k in S.lab||{})if(S.lab[k]&&S.lab[k].t==='M.0226')n=+k;const L=AN.why(AN.sheets[AN.i],n).lines;return L.map(l=>l.txt)});
ck(ic.length>=3&&/^M\.0226 = 1/.test(ic[0]),'AN.why(ABC-010, M.0226) = the same walk for the info card: '+JSON.stringify(ic.slice(0,3)));
// 5. (YUI 2026-12-27, live Cold piece 2: the start-up valve refused AUTO at 9 kg/cm2 with both stations MANUAL) the third OR input of
//    M.0226 comes by a LINK on the same sheet from "no BFWP running" (NOT M.3343 AND NOT M.3344): the walk goes through the link and
//    names the pump signals, not a bare net number
const lk=await p.evaluate(async()=>{const sh=AN.sheets[AN.i],S=sh.S,nl=t=>{for(const k in S.lab||{})if(S.lab[k]&&S.lab[k].t===t)return +k;return -1};
 for(const t of ['M.3343','M.3344'])AN.setForce(sh,nl(t),0);for(const t of ['FICFW1007.MAN','LICBR1001A.MAN'])AN.setForce(sh,nl(t),1);
 await new Promise(r=>setTimeout(r,2500));const L=AN.why(sh,nl('M.0226')).lines.map(l=>l.txt);
 for(const t of ['M.3343','M.3344','FICFW1007.MAN','LICBR1001A.MAN'])AN.setForce(sh,nl(t),undefined);await new Promise(r=>setTimeout(r,1500));return L});
ck(/^M\.0226 = 1/.test(lk[0]||'')&&lk.some(x=>/^M\.3343 = 0/.test(x))&&lk.some(x=>/^M\.3344 = 0/.test(x))&&!lk.some(x=>/^n\d+ = /.test(x)),
 'M.0226 with both stations MANUAL and no BFWP running: the walk follows the link to the pumps: '+JSON.stringify(lk));
// 3. first-out of an MFT
await p.evaluate(()=>{lsEvents.length=0;const s=S.sheets.find(x=>/DITL-03A/.test(x.name));s.sig['13:S']=true});await p.waitForTimeout(2500);
await p.evaluate(()=>{const s=S.sheets.find(x=>/DITL-03A/.test(x.name));s.sig['13:S']=false});await p.waitForTimeout(1200);
const ev=await p.evaluate(()=>lsEvents.filter(e=>e.kind==='TRIP'&&/MASTER FUEL TRIP \(MFT\)/.test(e.text)).map(e=>({sh:e.sh,t:e.text,why:(e.why||[]).map(l=>l.txt)})));
ck(ev.length===1&&/DITL-03A/.test(ev[0].sh)&&ev[0].why.length===1&&/BOILER EMERGENCY TRIP P\.B\. ON \(CRT\) = 1/.test(ev[0].why[0]),'press BOILER EMERGENCY TRIP P.B.: Event log "'+(ev[0]?ev[0].t:'-')+'", cause '+JSON.stringify(ev[0]&&ev[0].why));
const nt=await p.evaluate(()=>lsEvents.filter(e=>/NO (\w+ )?TRIP/i.test(e.text)).length);ck(nt===0,'"NO TRIP PRESENT" is not logged as a trip ('+nt+')');
// 4. first-out ACROSS sheets: drum level L.L. on 2 of 3 channels (ABC-010 M.0170 + M.0172 forced) -> DITL-03E (AND, 5 s timer) ->
//    DITL-03A MFT: ONE event for the 6 MFT outputs, its cause followed to DITL-03E and down to the two ABC-010 signals (FORCED)
const p2=await b.newPage({viewport:{width:1440,height:900}});p2.on('pageerror',e=>errs.push(String(e.message)));
await p2.addInitScript(()=>{try{localStorage.setItem('ls-world','1')}catch(e){}});
await p2.goto('file://'+require('path').resolve(html));await p2.waitForTimeout(1500);
await p2.evaluate(()=>AN.setCat('an'));await p2.waitForFunction(()=>AN.sheets&&AN.sheets.length>=54,null,{timeout:60000});
await p2.evaluate(()=>lsSetTab('operate'));await p2.waitForTimeout(800);
await p2.evaluate(()=>document.getElementById('load150').click());await p2.waitForTimeout(500);await p2.evaluate(()=>AN._startP);await p2.waitForTimeout(2500); /* the 150 MW start and its DITL (app.js load150: AN._startP) */
/* KANA 2026-12-25: the start screen has no skip button now: the START STATE chip 150 MW, then the Engineer card (the logic), as the
   engineer does (tests/regress/lib.js startAs uses the Operator card) */
await p2.locator('#scstart .scchips button',{hasText:/^\s*150 MW/}).first().click();await p2.locator('#scstart .sccard',{hasText:/^\s*Engineer/}).first().click();
await p2.waitForTimeout(500);await p2.evaluate(()=>AN._startP);await p2.waitForFunction(()=>window.AN&&AN.startState&&!AN._loading&&!(document.getElementById('scstart')||{}).offsetParent,null,{timeout:180000});await p2.waitForTimeout(2500);
await p2.evaluate(()=>{lsSetTab('logic');AN.go(AN.sheets.findIndex(s=>s.name==='ABC-010'))});await p2.waitForTimeout(1200);
await p2.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.textContent.trim()==='RUN');x&&x.click()});await p2.waitForTimeout(3000);
await p2.evaluate(()=>{lsEvents.length=0;const sh=AN.sheets[AN.i];for(const k in sh.S.lab||{})if(sh.S.lab[k]&&/^M\.017[02]$/.test(sh.S.lab[k].t))AN.setForce(sh,+k,1)});await p2.waitForTimeout(12000);

const e2=await p2.evaluate(()=>lsEvents.filter(e=>e.kind==='TRIP'&&/MASTER FUEL TRIP \(MFT\)/.test(e.text)).map(e=>({t:e.text,why:(e.why||[]).map(l=>l.txt)})));
const w2=e2[0]?e2[0].why:[];
ck(e2.length===1&&/\+\d+ outputs/.test(e2[0].t)&&w2.some(x=>/^Input row 10 · DRUM LEVEL L\.L\. = 1/.test(x))&&w2.some(x=>/^from \(\d+\)DITL-03E: .*DRUM LEVEL L\.L\. · IRP = 1/.test(x))&&w2.some(x=>/^from ABC ABC-010: M\.0170 = 1 · FORCED by you/.test(x))&&w2.some(x=>/^from ABC ABC-010: M\.0172 = 1 · FORCED by you/.test(x)),
 'drum level L.L. (2 of 3 channels forced): '+e2.length+' MFT event "'+(e2[0]?e2[0].t:'-')+'", cause '+JSON.stringify(w2));
ck(!errs.length,errs.length?'page errors '+errs.join(' | '):'no page error');
console.log(f?'FAILED '+f:'ALL PASS');await b.close();process.exit(f?1:0)})();
