/* init for tools/steady150/settle.cjs (Phase 11 AOI 2026-11-29): the solids law from kKL 9.2 (the law the old start was settled on) to
   Johnsson & Leckner over 30 plant minutes (cfb.js anBbPhiV, AN.jlW 0 -> 1), so the start is not a law step: a step on a start settled on
   9.2 swung the 150 MW pressure loop into an MFT (headless 2026-11-29, 18 ~ 20 min). Run: node tools/steady150/settle.cjs 40 jl-blend.
   The last write of the settle leaves AN.jlW at 1 in the page only; it is not part of the saved state */
AN.jlW = 0;
var __settleMinute = function (m) {
  AN.jlW = Math.min(1, m / 30);
};
