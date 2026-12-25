# Interlock test: one controller cycle, and a trip is the select going 0 -> 1 (KANA, 2026-12-25)

`tests/regress/interlock.js` (every A/M station of the ABC: its digital inputs that reach the MANUAL select are moved one at a time from
150 MW; a trip must put the station MANUAL and AUTO must be refused) failed on two stations. Neither was a logic bug.

- ABC-004A FIC-CM: the station did go MANUAL and refused AUTO, but 1 s after the select. Its select inputs are other stations' modes
  (FIC-CF.REM, FICFA1071.REM, FICFA1081.REM) and a wire from another sheet (B.0728): they are read at the next scan of the sheet. The
  controller execution cycle is 1.0 s (0.2 s for 11 fast loops): K1AU3-E2-0-001 Rev. A, 3.0 form 1-2 item 3, and the loop list LOOP_AX
  "Cyl" (docs/ARCHITECTURE.md 3a). The test read 0.5 s after the select, before the sheet could scan again. It now waits one execution
  cycle of the sheet (`S.cyc`, plant.js anSheetCycle). Not wider: the FCS cannot act faster than its cycle.
- ABC-009A PIC-BASC: at the 150 MW start the bed ash cooler stations SICL1060A ~ C are MANUAL, so the drawing already holds PIC-BASC
  MANUAL (select 1). The old trial took a select that was 1 before the input moved as a trip; then the input's own move released the select
  and AUTO was rightly accepted ("AUTO kept"). A trip is now the select going 0 -> 1 after the input moves. PIC-BASC: SICL1060A ~ C .MAN
  0 -> 1 and the AND 0 -> 1 trip it, AUTO refused: PASS.

Effect: stations whose select is already 1 at the 150 MW start (start-up burner oil stations ABC-003A ~ D and others) no longer count a
false trip; they are listed under "NO SINGLE TRIP INPUT" (17 -> 28). Their trips need a plant state where they are in service.

Result on main: ALL PASS, 21 min 28 s locally. The test goes into the lanes (regress.txt, first.txt so it starts first).
