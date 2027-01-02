# Status

Interactive 3D anatomy of LHD, the Large Helical Device (NIFS, Toki, Japan). Live at https://lhd-anatomy.vercel.app/, from the public repository https://github.com/HaoPhuc/lhd-anatomy. The Fusion Anatomy Hub lists it.

## Done

- Both helical coils and the plasma follow the published winding law (l = 2, m = 10, pitch modulation 0.1). The page opens in Cutaway so that the coils are in sight.
- One configuration: magnetic axis at 3.60 m. The plasma edge is a field-line trace made with `tools/boundary.mjs`, and the page calls it approximate.
- 15 components: plasma, helical divertor, helical coils, an opened length of winding, three pairs of poloidal coils, vacuum vessel, ports, support shell, posts, cryostat, neutral beams, microwave launchers and radio-wave antennas.
- Lawson chart with LHD (0.47 keV, 5e20 per m³, 0.22 s), from table II of arXiv:2505.03834. That paper gives no shot number.
- Independent review of the numbers against the sources. Its findings are fixed.
- `checks/geometry.mjs` tests the coils against the winding law, the clearances, and the main dimensions printed on the page.

## Last check run

2027-01-02, after the move to the shared viewer package `@haophuc/fusion-anatomy-frame` 2.2.0:

| Check | Result |
|---|---|
| Data check, release mode | 9 sections passed, 0 warnings, 0 failures |
| `npm run geometry` | 40 of 40 |
| Parity | 76 of 76 |
| Smoke, 13 scenarios | 196 passed, 0 failed, 0 warnings |
| Layout gate, 43 scenarios | 3718 of 3718 |
| Packed offline copy | 51 of 51 |

The frame-rate test warns in some runs. The first inspect of the opened winding length after loading freezes for about 1.1 to 1.4 s (old page: about 0.2 s). For the helical coils it is the other way round (old page: about 1 s, new: 0.2 s). Later glides run at the same speed on both.

The old and the new page were compared side by side in pictures.

## Next

- A merge into `main` updates the live site, so the owner decides.
- The pictures in `hub/` were made before the move. `npx fusion-frame pictures lhd` makes new ones, and names the two-coil picture `lhd-detail.webp` where `hub/hub-entry.json` still says `lhd-coils.webp`. Settle that name before copying new pictures to the hub.

## Not tested

Firefox, Safari, a real phone, voice and hand input, and printed sheets.

## Open questions about the machine

- Coil minor radius: 0.975 m in the design papers, 1.000 m in the public filament file. The page states both.
- Perpendicular injector 5: port 10-O in one NIFS document, 1-O in another.
- Cryostat height 8.8 or 9.1 m, and volume 580 or 900 m³.
- Outer vertical coil: 45 or 50 t. Its width comes from a 1993 design.
- Cold mass 822 or 850 t.
- How the 20 layers divide over the three winding blocks is assumed.
- The vessel shape is known at two sections only. The model interpolates between them.
- The drawn vessel holds about 121 m³ without ports. The published volume is 200 m³, and its source does not say what that includes.
- Not found in a public source: divertor tile layout, bolts, seals, joint hardware and mirror sizes.
- The traced plasma is about 3 to 7 % larger than the boundary in the FOCUS example files. Those files were used for the currents and as a comparison.
