"""Phase 14 row 78 (YUI 2026-12-12): wall thickness and outer-wall lag of the HP first stage inner casing and the reheat bowl, from
first principles. The casing thickness and material are NOT in the repo docs (turbine section 310PK03-994 prints no casing size; read
/mnt/project-files/rin-turbine-section-2026-11-28.md). So the wall is sized the way a designer sizes it: the hoop stress of the design
pressure at the allowable stress (ASME VIII-1 UG-27 thin cylinder, t = P r / (S E - 0.6 P)), over the span of allowable stress of the
Cr-Mo / CrMoV steels used at 540 ~ 550 C (TEXTBOOK range, the material is not in the docs). Then the outer wall follows the inner wall by
conduction through the wall: first mode of a slab heated on one face, the other face adiabatic, tau = 4 t^2 / (pi^2 alpha), and the
quasi-steady inner - outer difference under a ramp R of the inner face is R t^2 / (2 alpha).
Inputs and sources:
  HP first stage: radius = HP stage 1 blade tip 920 mm / 2 (DERIVED, scaled section, +-10 mm); pressure = the first-stage pressure
    122.3 ata (CALC, src/analog/engine/turbine.js AN_TB) less atmosphere, taken against atmosphere = the thickest wall (upper bound).
  Reheat bowl: radius = IP stage 12 blade tip 1270 mm / 2 (DERIVED, scaled); pressure = the hot reheat line design 45 kg/cm2 g, 550 C
    (FHI line HR-1-013, rin-doc-reads.md).
  alpha = 7e-6 m2/s, the steel diffusivity of the TCS rotor model (src/analog/engine/tcs.js tauMetal note).
  E = 0.8 casting quality factor (ASME VIII-1 UG-24, TEXTBOOK).
  Ramp = FHI Fig 1 110 C/h (the start-up rate the plant is designed for).
  Limit = TCA531 FG *1 / *2 (allowed inner - outer, 184 C at 0 C to 116 C at 600 C)."""
import math
alpha, E, R = 7e-6, 0.8, 110 / 3600
lim = lambda T: 184 + (116 - 184) * T / 600
for name, r, P_ata, T in [("HP first stage", 0.46, 122.3 - 1.033, 541), ("reheat bowl", 0.635, 45 * 0.980665 / 1.0332, 550)]:
    P = P_ata * 0.0980665  # MPa
    for S in (50, 80, 120):
        t = P * r / (S * E - 0.6 * P)
        tau = 4 * t * t / (math.pi ** 2 * alpha)
        dT = R * t * t / (2 * alpha)
        print(f"{name:15s} S {S:3d} MPa: t {t*1000:5.1f} mm  tau {tau:6.0f} s  dT at 110 C/h {dT:5.1f} C  limit at {T} C {lim(T):5.1f} C")
