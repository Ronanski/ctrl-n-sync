# Phase 11 YUI: generator air cooler approach follows the cooler duty (2026-11-29)

- Changed (unit.js AN_GENT / anGenTemp): the cold gas after the air coolers (TIGE10041 ~ 44) is the cooling water + 8 K x (cooler duty / 1,792 kW), not + 8 K at every load.
  - 8 K = nameplate 310SD18-613: 45 C cold air with 37 C water (GAE-2013-0136 R2), at the rating.
  - 1,792 kW = what the coolers take at the rating: the type test losses 2,032 kW (LM-GEE-2014-0822 R0 p31) less the 240 kW of the bearings to the lube oil (GAE-2015-0063 R0 p36).
  - Why linear: both flows are fixed (rotor fans at 3600 rpm; cooler water 400 m3/h for the six cooler sections, MHPS PPE-14-0733 item 2, read by YUA 2026-11-28, /mnt/project-files/yui-reads-6.md), so the effectiveness is fixed and cold gas - water = (1 - e) / e x Q / C gas.
  - At 150 MW (1,546 kW to the coolers) the approach is 6.9 K, so the gas is about 1.1 K colder than before. At no load it is about 4.9 K.
- Test: tests/lanes/gen/gen-electrical.cjs judges the cold gas by the duty law. It also has a new check: after a 52G trip, the extraction No.3 NRVs shut by reverse flow.
- st150: the start state needs the phase thread's next re-settle. The cold gas, stator and exciter temperatures move by about 1 K.
- No plant reading is used (rule 0).
