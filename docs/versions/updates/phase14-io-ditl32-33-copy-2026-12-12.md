# Phase 14: I/O trace, DITL-32 / 33 #B valve feedback (YUI 2026-12-12)

**Question (12-12 I/O row):** ZSO-FW1111-2 / ZSO-FW1121-2 (I.0090 / I.0092) were "ON SHEET, NO SOURCE". The concern was a row mix
between the valve model (ZSO row 21, ZSC row 23) and the drawing text.

**Read (app sheet DITL-32 / DITL-32 #B / DITL-33 #B, headless world at 150 MW):**
- The text "I.0010/90" is printed right under output row 21, SOV(1) OPENED · CRT (cell 21:RS, y -225.3; row 21 is at y -218.9).
- The text "I.0011/91" is printed right under output row 23, SOV(1) CLOSED · CRT (cell 23:RS, y -243.4), and it is also on input row 2
  (CLOSED).
- The valve model feedback is ZSO row 21 and ZSC row 23 (0-based 20 / 22), the same rows as the drawing. **There is no row mix.**

**Why it said NO SOURCE:** SOV(1) and SOV(2) share one drawing, and the addresses are printed "x/90". The #B copy's valve model
drives row 21 (OPENED = 1 at 150 MW), but it carries the feedback tag of the drawing text (ZSO-FW1111-1). The trace looked the feedback
up by tag only.

**Change (`tools/trace/trace.cjs`):** an I/O tag of a drawing copy counts as model-driven when the copy's valve model has a feedback
of the same type and device (tag without the -n suffix) on that copy.

**Result (trace 150 MW, 10 min):**

| | Before | Now |
|---|---|---|
| On a sheet, no source | 15 | 13 |
| Linked | 1,870 | 1,872 |
| Unlinked | 0 | 0 |

There is no app change.
