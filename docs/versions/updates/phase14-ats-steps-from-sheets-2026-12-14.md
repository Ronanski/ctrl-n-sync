# ATS steps 1 ~ 5: ang TCS sheets ang nagsasabi kung tapos (2026-12-14, YUI)

## Binago
- **Bago:** tinatapos ng model ang bawat hakbang ng ATS gamit ang sarili nitong kopya ng mga kondisyon:
  - coast sa ilalim ng 100 rpm (rub check),
  - heat soak time sa 3600 rpm,
  - generator voltage OK,
  - initial load hold timer, at LP hood < 52 C.
  - Dahil dito, nauuna ang model sa sheets ng 3 hanggang 11 minuto.
- **Ngayon:** tapos ang hakbang 1 ~ 5 kapag ang STEP CONTROL MD FINISH ng TCA521 ~ TCA525 ng sheets ay 1.
  - Source: 331DM09788 p.89 ~ 94. Ang OUT condition ay TCA511, at ang STEP CRITERIA OK ay TCA518.
  - Ang ginagawa pa ng model ay ang bahagi ng planta lang: reset, CRT presses, field, synchronizer.
- **Nanatili sa model ang hakbang 0 (HP warming, metal):**
  - Pinapatakbo lang ng sheets ang step 0 kapag pinindot ang susunod na hakbang (ORDER), at ang IN condition nito ay TURBINE TRIP.
  - Sa unang subok, kung saan pati step 0 ay hinihintay sa sheets, naipit ito sa step 0 nang 110 min.
- **Nanatili rin sa model ang hakbang 6 ~ 8:** load target ng operator, at shutdown.

## Sinubok (save point: Hot pre-roll, kopya ng stage 3 script na may log ng step bawat minuto)
| Hakbang | Model dati | Sheets | Model ngayon |
|---|---|---|---|
| 2 rub check tapos | m14 | m25 | m25 |
| 5 sync / initial load tapos | m41 | m44 | m44 |
| 45 MW | m100 | | m101, walang trip |
