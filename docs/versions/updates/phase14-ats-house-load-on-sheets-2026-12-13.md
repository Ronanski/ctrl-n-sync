# House load / load rejection: ang TCS sheets na ang governor (2026-12-13, YUI)

## Ano ang binago
- **Bago:** pagkatapos bumukas ang 52G (load rejection) o ang 52L (house load), may sariling kopya ang plant model ng governor:
  runback 60 s sa 4.2 %, droop 6 %, flow span 87.3 %, dead band 7.2 rpm, at ang CV / ICV split sa servo rate.
- **Ngayon:** ang TCS sheets na ang nagpapatakbo, gaya ng sa grid at sa roll (`anTbFlow`):
  - TCE182 DROOP CONTROL: ang GOVERNOR RUNBACK ay galing sa PLU OPERATED o sa 60 s HOUSE LOAD OPERATION. Kasunod nito ang FASV OPERATED, at ang LOW DROOP SELECT pagkalipas ng 8 s.
  - TCE196 GOV.SET: nasa runback position, IP START 4.2 %.
  - TCE206 FLOW CONTROL: speed droop at dead band.
  - TCE207 / TCE214 / TCE212: ang demand ng mga valve.
- **Nasa model pa rin ang PLU** (POWER LOAD UNBALANCE):
  - Hardware relay ito, at ang mabilis na pagsara ng mga valve ay sa solenoid (TG manual 5.3.2.4).
  - Ang TCS ay tumatanggap lang ng PLU OPERATED (TCE901-31).
- **Binura, dahil wala nang gumagamit:**
  - Sa `unit.js`: `droop`, `flowSpan`, `dbRpm`, `rbIP`, `rbT`, `tb.gs`, `tb.hlT`.
  - Sa `turbine.js`: `AN_TBV.cvServo`.
  - Nasa mga sheet ang mga value na ito: TCE206 at TCE196.

## Source
- TCE 331DM09784:
  - p.128 TCE182
  - p.136 TCE196
  - p.140 TCE206
  - p.141 TCE207
- TG manual 2-2 5.3.2.4: PLU.

## Sinubok (start: "Start at 150 MW", ang st150 save point)
| Test | Resulta |
|---|---|
| `tests/lanes/model/turbine-rejection.cjs` | PASS: peak 3711 rpm (103.1 %) sa 1.5 s, latched, 3608 rpm sa 60 s |
| `tests/scenarios/phase12-trips.cjs gen` | ALL PASS: FASV OPERATED 1, GOV.SET 4.20 % sa 30 s |

- Probe (TCE182 / TCE196 / TCE206 / TCE214 nets): ang ICV demand ay umaakyat sa 5 ~ 8 %, at ang speed ay bumabalik sa ~3610 rpm.

## Binago sa test
- **`phase12-trips.cjs`, kaso `gen`:** dati binabasa ng runback check ang `tb.gs` / `tb.hlT` ng model, na binura na.
  - Ngayon binabasa nito ang sheet: TCE182 FFR005 FASV OPERATED = 1, at TCE196 I005 GOV.SET = 4.2 % (value ng drawing).
  - Pareho pa rin ang inaasahang resulta.

## Nakita sa house load (52L open sa 150 MW, probe)
- Ang LOW DROOP SELECT ng TCE182 ay nag-o-on 8 s pagkatapos ng FASV OPERATED (drawing). Dahil dito, mas malaki ang bagsak ng speed sa house load kaysa sa lumang 6 % droop ng model:

| | Pinakamababang speed sa unang 120 s |
|---|---|
| Lumang governor ng model | 3579 rpm |
| Sheets | 3512 rpm (97.6 %) |

- Walang trip. Ayon sa TG manual STIE-14752, ang operator ang nagtataas ng speed gamit ang speed / load changer (CRT ng TCE196).
- Sinabi na ng lumang comment ng model na kulang ito sa model ("Not yet: the low droop").

## Dagdag: DCS CONTROL MODE sa house load
- Binura ang sariling pag-drop ng model sa DCS CONTROL MODE ON (I.0082) sa `elec.js`. May NO-SOURCE mark ito dati.
- Ang TCE180 sheet ang may-ari ng I.0082. Sa house load (52L open sa 150 MW), ang sheet mismo ang nagbababa nito sa 0 sa loob ng 0.5 s (probe).
- NO-SOURCE: 239 -> 238.
