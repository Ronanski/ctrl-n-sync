/* STATION PAGES (YUI 2026-12-24, live run rehearsal): every page of the app (src/ui/plant/hx/hx-page-*.js, page({ id, group, title }))
   must have a place in the page list of the operator station (src/station/station.js GROUPS / TCS_GROUPS), else the operator cannot
   open it: 11 of the 33 approved pages (heater drains, turbine operation, ...) had none until PR 912.
   A page the station must not show goes into ALLOW below with its reason.
   Usage: node tools/check/station-pages.cjs */
const fs = require('fs'),
  path = require('path');
const R = path.join(__dirname, '..', '..'),
  dir = path.join(R, 'src/ui/plant/hx'),
  ST = fs.readFileSync(path.join(R, 'src/station/station.js'), 'utf8');
const ALLOW = {}; /* id: 'reason' */
const pages = [];
for (const f of fs.readdirSync(dir).filter(f => /^hx-page-.*\.js$/.test(f))) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  /* a page of the app: page({ followed by its id, group and title */
  for (const m of s.matchAll(/\bpage\(\{\s*id:\s*'([^']+)',\s*group:\s*'([^']+)',\s*title:\s*'([^']+)'/g)) pages.push({ id: m[1], group: m[2], title: m[3], f });
}
/* the two lists of the station, as written in station.js */
const grab = name => { const m = ST.match(new RegExp('const ' + name + ' = \\[([\\s\\S]*?)\\n  \\];')); if (!m) throw new Error('station.js: ' + name + ' not found'); return [...m[1].matchAll(/'(@?[a-z][a-z0-9-]*)'/g)].map(x => x[1]); };
const listed = new Set([...grab('GROUPS'), ...grab('TCS_GROUPS')]);
const miss = pages.filter(p => !listed.has(p.id) && !ALLOW[p.id]);
if (pages.length < 30) { console.log('FAIL station-pages: only ' + pages.length + ' pages read from hx-page-*.js (the reader is broken)'); process.exit(1); }
if (miss.length) { console.log('FAIL station-pages: ' + miss.length + ' page(s) of the app have no place in the station page list (src/station/station.js):\n' + miss.map(p => '  ' + p.id + ' "' + p.title + '" (' + p.group + ', ' + p.f + ')').join('\n')); process.exit(1); }
console.log('PASS station-pages: ' + pages.length + ' pages of the app, all in the station page list' + (Object.keys(ALLOW).length ? ' (' + Object.keys(ALLOW).length + ' left out with a reason)' : ''));
