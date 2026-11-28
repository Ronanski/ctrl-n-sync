# Phase 11 SUZU: the test operator slides the pressure to the HB point of the AIM load (2026-11-29 PHT)

## Bug
After the 60 -> 45 MW ramp, the scripted operator (tools/accept/part1.cjs slide45) took the sliding-pressure goal from the MW of
that minute. The ramp ends within 1 MW of the aim (46 MW), so the PIC-COBM SV stopped at 100.3 ata, 1.2 above the HB PPE-14-0725
case 7 point (98.9 ata) of 45 MW. Fix: slide45 uses OP.aim (45 MW). Same faceplate presses, same 2.1 kg/cm2/min limit.

## Tested (leg D alone, from /mnt/project-files/phase11/savepoints/main-57f6332/sp60.json, main bda3a25)
- 45 MW window MSP: 101.1 FAIL -> 99.81 PASS.
- Curves: 13 -> 14 PASS.
- SV end: 100.29 -> 98.90.
- Bed min 813 C and MW min 43.9 on both. No trip.

## Not fixed
At the end of the ramp the MSP still trails the sliding SV by ~20 kg/cm2 (worst 119.9 at minute 24). The cause is the bed lag
(~9 min) against a 25 min ramp. SUZU's SV-rate feedforward variant made it swing (MSP 65 ata, bed 749 C), so it was not kept.
