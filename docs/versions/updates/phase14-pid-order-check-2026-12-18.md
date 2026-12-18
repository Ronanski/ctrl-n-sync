# Phase 14 row 67: P&ID line order check of the HX pages (2026-12-18, YUI)

- `tools/check/pid-order.cjs`: opens the app, builds the pipe graph of every HX page (items on each pipe polyline in order, tees where a pipe end lies on another pipe) and checks each "A -> B -> C" line of a P&ID read file: the tags on one page must follow each other along the pipes with no other tag of the line in between. Exit 1 on any line out of order.
- `docs/phase9/pid-positions-2026-11-27.md`: the P&ID read of 2026-11-27 (flow diagram set K1AU3-A1-0-001 RA, 158 items with no own symbol), copied from the project files so the check has its source in the repo.
- Result: 115 lines read, 5 have two or more tags on one page, 5 / 5 in order.
- Not yet: a full line-by-line read of each page's drawing (the flow diagrams are on the PC); the check takes any new read file in the same format.
