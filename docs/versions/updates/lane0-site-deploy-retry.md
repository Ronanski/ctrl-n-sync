# Site deploy: hiwalay na build at deploy job, may isang ulit (lane 0, CI)

## Ano ang nagbago
- **`.github/workflows/site.yml`**: dalawang job na, gaya ng sariling Pages workflow ng GitHub. Ang `build` ang gumagawa ng page at nag-a-upload; ang `deploy` (needs: build) ang nagpa-publish.
- **Bakit**: sa iisang job, hinahanap ng deploy-pages ang artifact kalahating segundo lang pagkatapos ng upload. 136 bagsak laban sa 576 pasado (mga 1 sa 5). Sa huling 100 na bagsak: 96 na "No artifacts named github-pages were found" (hindi pa updated ang listahan ng artifact) at 4 na "Deployment failed, try again later" (sa Pages mismo). Pasado ang upload sa lahat ng mga ito. Ang huli: 3e0ae40, 2026-12-08 12:36 AM PHT.
- **Ulit**: kapag bumagsak ang unang deploy, maghihintay ng 30 s at susubok ulit nang isang beses. Kapag bumagsak din ang ikalawa, pula ang job gaya ng dati.
- Pareho ang laman ng site, ang kondisyon (main lang, public lang) at ang `pages` concurrency.

## Sinuri
- YAML: nababasa (dalawang job, deploy needs build). Hindi pa natakbo sa GitHub: tatakbo ito sa unang Checks na pasado sa main pagkatapos ng merge.
