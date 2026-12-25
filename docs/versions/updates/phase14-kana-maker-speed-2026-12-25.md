# Plant step about 16 ~ 22 % faster, same values (KANA, 2026-12-25)

## Why
The Warm save maker ran 115 plant minutes in about 105 real minutes, almost real time. A CPU profile of one plant step from a Warm hold save showed where the time goes:
- the TCS soft logic sheets: about 60 % (the macro interpreter, src/digital/tce-run.js);
- the IF97 steam table: about 25 % (the same steam states asked many times per step, mostly by the turbine steam path at every EHG cycle).

## Change (no plant value, law or result changes)
- TCS macro blocks: each input name gets its reader once, when the sheet is compiled. Before, four regular expressions were run on every input of every block at every scan. The output names are made once.
- TCS block parameters: the parse of a block's printed notes is kept by the notes array (first match of each key, as before).
- Steam table: `steamSatM` and `steamPhM` keep their last answers by their exact arguments and return a copy.

## Check
- From the Warm hold save (warm2-p5), 240 steps of 0.5 s: the hash of every number in the plant state is the same before and after (md5 1d1286a4… on main).
- Wall time was 61.5 s before and 51.7 s after; another tree measured 62.1 → 48.4 s. Other runs were using the CPU at the same time.
