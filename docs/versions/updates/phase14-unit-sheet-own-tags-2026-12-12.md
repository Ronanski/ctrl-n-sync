# Phase 14: every unit sheet shows its own tags (YUI 2026-12-12)

**User rule (2026-11-26, repeated 12-12):** every identical piece of equipment has its own visible sheet, with its own I/O tags and
addresses.

**Audit:** all 141 unit sheets of the 41 shared drawings (WORLD.instOf) were checked. For each I/O list tag shown on a unit sheet
(drawing text, row text, its valve model), the check asks whether another unit of the drawing shows that tag's address and this unit
does not. If so, the unit is showing the other unit's tag.

| Unit sheet | Shown before (unit 1 tag) | Now |
|---|---|---|
| DITL-28A #B (FA blower B) | MOS-F1055A-1 | MOS-F1055B-1 |
| DITL-32 #B (1st stage spray SOV(2)) | ZSO / ZSC / XV-FW1111-1 | ZSO / ZSC / XV-FW1111-2 |
| DITL-33 #B (2nd stage spray SOV(2)) | ZSO / ZSC / XV-FW1121-1 | ZSO / ZSC / XV-FW1121-2 |

| | Before | Now |
|---|---|---|
| Unit sheets with another unit's tag | 3 | 0 |

DITL-112 LS-MU0708-A / -B stays the same on every pump copy: it is the two demi tanks, shared by all pumps (world.js beta.520 note).

**Cause:** the copy tag rule (`src/world/world.js` tagsK) handled only a machine letter at the end of the tag (PS-LO1115-A3 -> B3).
Units told apart by a device number at the end (-1 / -2) or by a letter before it (F1055A-1) kept the unit 1 tag.

**Change:** tagsK now handles both forms. It uses the same rule as before: the I/O list has the tag of every unit, and the drawing names
none of the others.

**Guard:** `tests/lanes/qa/unit-sheets.cjs` fails when a unit sheet shows the tag of another unit. Without the change it fails on the
3 sheets above.

**Tests:**
- unit-sheets: PASS
- unit-sheet-text: PASS
- copy-tags: PASS (0 problems)
- copy-address: PASS (0 problems)
- ditl38-points: PASS (0 problems)
