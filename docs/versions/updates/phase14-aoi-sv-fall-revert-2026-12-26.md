# Phase 14 AOI 2026-12-26: the falling SV cap of PR 983 is taken out

- `tools/model/msp-sv.cjs` next(): falling, the SV is again rate-limited only (RATE 2.1 a minute); the cap "at most LEAD below the
  pressure" (PR 983) is removed. The rising cap stays.
- Why (combined run, project files phase14/aoi-diag-2026-12-25/sweepBS/C/): with the SV 0.5 under the pressure the hand firing's error
  (0.3 x 0.5) sits under its dead band, so the coal was never cut, the pressure stayed and the SV followed it: the 45 MW window ran at
  119.8 ata against the HB 98.9 (MSP, SH outlet and cold reheat rows FAIL).
- Physics: sliding the pressure down needs the boiler to give up stored heat (the water and steel at the saturation temperature), so the
  firing must stay under the steady need for a while; the slide rate (from the FHI 83 C/h limit) sets the depth of that, and of the bed
  dip on a load-down. The LN54 feed-forward of PR 983 stays.
