// YUI 2026-12-28 (Cold by mouse at 3600 rpm, worker app): Speed Raise / Lower, Close 41 and Close 52G on the Generator panel showed no
// words: on the mirror page gen-panel.js tcsGenCmd returned '' before any check (the page writes no generator state). Now the same command
// runs on a copy of the generator state and its answer comes back, with the state unchanged.
// At 150 MW (52G closed): Close 41 -> "41 is already closed"; Speed Raise -> "... 52G is closed ...";
// Close 52G -> "52G is already closed"; each with the page in mirror mode, and U.gen unchanged.
// Usage: node tests/regress/gen_panel_mirror.js [html]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/node22/lib/node_modules/playwright');const fs=require('fs');
const html=process.argv.find(a=>/\.html$/.test(a))||'dist/'+fs.readdirSync('dist').find(x=>/^logic-sim-v[\d.]+(?:-beta\.\d+)?\.html$/.test(x));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(String(e.message)));let f=0;const ck=(ok,t)=>{console.log((ok?'PASS ':'FAIL ')+t);if(!ok)f++};
await p.goto('file://'+require('path').resolve(html));await p.waitForTimeout(1500);
await p.locator('#scstart .scchips button',{hasText:/^\s*150 MW/}).first().click();await p.locator('#scstart .sccard',{hasText:/^\s*Engineer/}).first().click();
await p.waitForTimeout(500);await p.waitForFunction(()=>window.AN&&AN.startState&&!AN._loading&&!(document.getElementById('scstart')||{}).offsetParent,null,{timeout:180000});
const r=await p.evaluate(()=>{const had=window.ENG;const E0=had?ENG.mode:undefined;window.ENG=window.ENG||{};const m0=ENG.mode;ENG.mode='mirror';
 const U=AN.unit,before=JSON.stringify(U.gen||null);const out={};
 for(const op of ['close41','n+','close52g'])out[op]=String(AN.turbine('gen',{op})||'');
 out.same=JSON.stringify(U.gen||null)===before;ENG.mode=m0;if(!had)delete window.ENG;return out;});
ck(/41 is already closed/.test(r.close41),'Close 41 at 150 MW on the mirror page answers: "'+r.close41+'"');
ck(/52G is closed/.test(r['n+']),'Speed Raise at 150 MW on the mirror page answers: "'+r['n+']+'"');
ck(/52G is already closed/.test(r.close52g),'Close 52G at 150 MW on the mirror page answers: "'+r.close52g+'"');
ck(r.same,'the generator state of the page is unchanged by the presses');
ck(!errs.length,'no page error '+errs.slice(0,2).join(' | '));
await b.close();process.exit(f?1:0);})();
