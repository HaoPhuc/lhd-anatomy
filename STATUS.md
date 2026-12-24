# Status

Interactive 3D anatomy of LHD, the Large Helical Device (NIFS, Toki, Japan). Local only: nothing is published or pushed.

## Done

- Both helical coils and the plasma follow the published winding law (l = 2, m = 10, pitch modulation 0.1). The page opens in Cutaway so that the coils are in sight.
- One configuration: magnetic axis at 3.60 m. The plasma edge is a field-line trace made with `tools/boundary.mjs`, and the page calls it approximate.
- 15 components: plasma, helical divertor, helical coils, an opened length of winding, three pairs of poloidal coils, vacuum vessel, ports, support shell, posts, cryostat, neutral beams, microwave launchers and radio-wave antennas.
- Lawson chart with LHD (0.47 keV, 5e20 per m³, 0.22 s), from table II of arXiv:2505.03834. That paper gives no shot number.
- Independent review of the numbers against the sources. Its findings are fixed, except those listed under Blocked.
- `checks/geometry.mjs` tests the coils against the winding law, the clearances, and the main dimensions printed on the page.

## Last check run

2026-12-24, on the committed files:

| Check | Result |
|---|---|
| Data check, release mode | 9 sections passed, 0 warnings, 0 failures |
| `checks/geometry.mjs` | 40 of 40 |
| Parity (`checks/parity.json`, unchanged) | 68 of 68 |
| Smoke, 10 scenarios | 175 of 175 |
| Layout gate, 20 scenarios in each of the 4 themes | 809 of 809 in each |
| Packed offline copy | 42 of 42 |

Settled screenshots were viewed at 1440 × 900 and 390 × 844 in all four themes.

## Blocked

A permission check stopped one command, and none of it ran. These are still open:

- `README.md` is still the text of the workbench example and describes another machine. Do not rely on it.
- `AGENTS.md` and `THIRD-PARTY.md` do not exist yet.
- `hub/render.mjs` and `hub/views.json` do not exist, so the hub images are not rendered. `hub/hub-entry.json` already names those image files.
- The Plasma boundary sheet does not say that the trace uses filaments at a radius of 1.000 m, as in the public filament file. The coils are drawn at 0.975 m.

## Not tested

Firefox, Safari, a real phone, voice and hand input, and printed sheets.

## Open questions about the machine

- Coil minor radius: 0.975 m in the design papers, 1.000 m in the public filament file.
- Perpendicular injector 5: port 10-O in one NIFS document, 1-O in another.
- Cryostat height 8.8 or 9.1 m, and volume 580 or 900 m³.
- Outer vertical coil: 45 or 50 t. Its width comes from a 1993 design.
- Cold mass 822 or 850 t.
- How the 20 layers divide over the three winding blocks is assumed.
- The vessel shape is known at two sections only. The model interpolates between them.
- The drawn vessel holds about 121 m³ without ports. The published volume is 200 m³, and its source does not say what that includes.
- Not found in a public source: divertor tile layout, bolts, seals, joint hardware and mirror sizes.
- The traced plasma is about 3 to 7 % larger than the boundary in the FOCUS example files. Those files were used for the currents and as a comparison.
