# Pag-roll ng turbine gamit ang TCS sheets (YUI, 2026-12-13)

## Ano ang nakikita ng operator
- Sa ATS AUTO, ang TCS sheets na ang nagpapaikot sa turbine mula turning gear hanggang 3600 rpm, saka sa sync:
  - step 1 (preparation)
  - step 2 (rub check: umaakyat sa ~200 rpm, sarado ang valve, nag-coast)
  - step 3 (acceleration)
- Ang bilis ay galing na sa physics (swing equation: torque ng steam laban sa losses). Hindi na ito pinipilit na ramp ng lumang model.
- Tumatakbo na rin ang rub check sa Warm at Hot start.
  - Batayan: hinihingi ng sheets ang CRI 2.3 TURBINE RUBCHECK COMPLETE SPEED bago pumasok sa step 3, sa lahat ng start mode. Walang nakakabit na MODE sa TCA563 block 3.
  - Nilalaktawan lang ang step 2 sa halfway start na lampas 250 rpm (TCA512 A1 / A2).

## Binago
- `src/analog/engine/tcs-sheets.js` (tcsShSlow):
  - **Trigger_of_LOGIC_1.** Ito ang system signal mula sa L-timing ng speed pulse card (TCE144). Ang TCE168 SPEED UP CONTROL ay nagsa-scan dito (page 118: "trigger Trigger-of_LOGIC_1, cycle 990 ms"). Kinukuha ng TCE169 A 008 ang speed up signal sa trigger lang.
    - Dati: hindi kailanman na-set ang signal, kaya laging 0. Hindi nakakarating ang speed up signal sa GOV.SET.
    - Ngayon: 1 ito sa isang scan ng TCE169 pagkatapos ng bawat scan ng TCE168.
  - **Ayos ng scan.** Nagsa-scan na ang mga sheet ayon sa oras: bawat cycle, lahat ng sheet ayon sa ayos nila, gaya ng tunay na controller.
    - Dati: isang sheet muna ang buong pagitan bago ang susunod, kaya nawawala ang isang-scan na signal bago umabot sa TCE195 / TCE196.
- `src/analog/engine/unit.js`:
  - Sa roll (`tb.st === 'roll'`), ang ICV / CV ay galing sa flow demand ng sheets (anTbFlow), gaya ng nasa grid.
  - Dati: zero ang torque ng steam (`U.Pm`) kapag hindi naka-grid. Ngayon, ang steam ang nagpapaikot sa rotor sa roll.
  - Ang bearing loss sa roll ay AN_TB.mech × w², gaya ng anTbCoast.
- `src/analog/engine/turbine.js`:
  - anTbSpeed: tumatakbo na ang swing equation sa roll kahit sarado ang 52L, dahil bukas ang 52G.
  - Ang sahig na 0.02 (72 rpm) ay nasa divisor na lang. Dati, hinawakan nito ang bilis sa 72 rpm, lampas sa 50 rpm na STEP 2 select permissive (TCA512 UCK A001).
  - anTbNoLoad: ang no-load loss ng generator ay nag-i-scale ayon sa bilis (w³).
- `src/analog/engine/tcs.js`:
  - Inalis ang paglaktaw sa step 2 sa Warm / Hot.
  - Ang ramp ng ATS ay pumipindot na ng CRT TCE161 (target speed) at TCE160 (acceleration), at TCE164 IKH / IKR para sa hold.
  - Tinanggal ang kinematic na rpm at ICV.
- `tests/scenarios/phase12-cold/3-roll-sync-load.cjs` (hakbang ng operator bago mag-roll):
  - **ANN RESET** (CRT TCE050 IKR). Naka-latch ang abnormal ng AI / valve diagnostics (AI DIAG.MD, VALVE DIAGNOSIS FFS) hanggang i-reset, hal. ang MSV LVDT habang bumubukas ang MSV.
  - **CRITERIA BYPASS ng CRI 1.2** (CRI MONT.MD sa TCA550):
    - Kapag mabagal ang ikot, mababa sa range ang basa ng generator frequency AI (TCA321, 55 ~ 65 Hz, H/L LL 54.5). Hinaharangan nito ang CRI 1.2 TCS NORMAL (TCA321 → TCA811 → TCA816 → TCA822).
    - Walang mask o gate sa chain na iyon. Puro OR, at ANN ENABLE lang ang nasa macro.
    - Walang doc sa repo ng basa ng transducer kapag mababa sa range.
    - Desisyon ng team: ang drawn na bypass button bilang hakbang ng operator. Walang bagong numero.

## Hindi binago (binawi, walang 1:1 sa drawing)
- Basa ng STEP CONTROL MD (STEP IN n ORDER na may TMG). Ang tunay na dahilan ay ang paglaktaw sa step 2 sa tcs.js.
- 55 ~ 65 Hz clamp sa TCA931-21 (walang doc ng transducer).

## Sinubok
- Save point `phase14/hot-preroll-2026-12-12.json`:
  - rub check ~190 rpm, saka coast
  - acceleration ~356 rpm/min, 3600 sa minute 37
  - sync sa minute 40, walang trip
- tests/tce sheets / run / links: PASS.
- no-fit, one-path, u-const, no-source 240, no-snapshot 249, build --check: PASS.

## Bukas
- House load / PLU sa sheets.
- Generator frequency transducer sa ilalim ng range: kapag may doc, palitan ang bypass step.
