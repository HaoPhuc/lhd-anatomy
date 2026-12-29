# LHD · Interactive anatomy

An offline 3D study of the Large Helical Device (LHD), the heliotron of the National Institute for Fusion Science (NIFS) in Toki, Japan. Open **index.html** in a browser with WebGL. Keep the CSS files, `vendor/`, `data.js` and `machine.js` beside it. **LHD.html** is the same page in one file. Create it with `node checks/pack.mjs`.

Nothing has to be installed. Links to sources need internet access. Hand input loads MediaPipe on demand and uses the camera locally. Voice input uses the speech service of the browser, which may send audio off the device. Both start only when you switch them on.

Reference only. This model explains how the machine is built up. It is not a construction drawing and gives no operating or maintenance instructions.

## What to look at

1. **Cutaway** is the first view. It opens the near vessel, shell and ports. The two helical coils stay whole, because each is one closed loop.
2. **See the two coils** in the header isolates them. Follow the copper coil with your eye: after one trip round the ring it meets itself again.
3. **Explode** moves away everything that can be separated. The helical coils cannot, so they stay in the centre. This is the main difference from Wendelstein 7-X, which has 50 separate bent coils.
4. **Run guide** goes from the two coils to the plain rings, the twisted plasma, the cutaway, Explode and the opened winding.
5. Choose **Helical coil, opened**, then **Take apart**, to see the cover, the three blocks of 150 turns and the steel can.
6. **Lawson** shows one published LHD point beside W7-X, JET and TFTR.

The plasma is drawn for one configuration: **magnetic axis at 3.60 m**, in vacuum.

NIFS announced on 25 December 2025 that the LHD experiments have ended. The study shows the machine as it was, and does not follow its dismantling or storage.

## Controls

| Action | Mouse, touch or keyboard |
| --- | --- |
| Orbit | Drag, or focus the picture and press the arrow keys |
| Pan | Right-drag, Shift-drag, or Shift with the arrow keys |
| Zoom | Wheel, pinch, or + and − |
| Home view | Home icon or 0 |
| Find a part, value or source | / |
| Inspect | Double-click, the arrow in the list, or select and press I |
| Cutaway | C |
| Explode, and its spread | E, then [ and ] |
| Plasma | P in Cutaway |
| Outer cryostat | H, or the eye beside Cutaway |
| Next and previous piece | Period and comma |
| Ghost the other parts | G |
| Take apart | T, for the opened helical coil |
| Keep a sheet beside the part | Click a sub-part. Click again to close it |
| Show or hide the kept sheets | S |
| Zoom to the sub-part | Z, or the target on its sheet |
| Magnifier | L while a part is inspected |
| Go back one level | Esc, and Backspace after following a connection |
| Install sheets | Install in the header. Print or save as PDF, or download a CSV file |
| Text size | Settings, up to 2× |
| Share the view | Copy link |

The cube menu changes the appearance: Colour, Greyscale, Blueprint or Hologram.

## Evidence

Every value has a tag. A source number (S1, S2, …) opens the document. **Derived** values show their arithmetic. **Assumed** values are drawing choices, or were read off a figure when a source stands beside the tag. **Awaiting owner data** means that no opened document gives the value. The source list is in `data.js` and under **Sources** on the page.

| Drawn from published numbers | Schematic, or read off a drawing |
| --- | --- |
| Path of both helical coils: the winding law with l = 2, m = 10, α = 0.1, 3.9 m and 0.975 m | Depth and rounded bottom of the coil can |
| 450 turns in 3 blocks of 150 and in 20 layers, conductor 12.5 × 18.0 mm | How many layers belong to each block |
| Radius, position, section height, turns and weight of the six poloidal coils | Their section width: a design of 1993. Their insides |
| Vessel wall 15 mm thick, 3.2 m outer circle | Vessel outline: read from two drawn sections, interpolated between them |
| Shell 100 mm thick | Coil arms, ribs and openings of the shell |
| Cryostat radius, wall thickness and well | Dome curve, base frames, and the 80° front opening |
| Angles and names of the ports of the plasma vessel | Their flanges. Diagnostics and pumps are not drawn |
| Which port each heating system uses | Size and shape of injectors, launchers and antennas |
| Ten folded support posts, 700 × 820 mm, 1150 mm high | Their plates |
| Plasma: traced by us from the coils, **approximate** | Plasma colour. The ragged edge layer is not drawn |
| Graphite divertor along the four legs | Number, size and exact line of the tiles |

Points to know when you use a number:

- **Plasma boundary.** `tools/boundary.mjs` follows vacuum field lines around the coils and keeps the last closed surface. There is no plasma pressure in it. The trace uses a coil radius of 1.000 m, as in the public filament file, because that file belongs to its currents. The coils are drawn at 0.975 m, as in the coil papers. The result is about 3 to 7 % larger than a published boundary for the same coil set.
- **Vessel gap.** The plasma comes within about 2 cm of the drawn vessel wall. Both outlines are approximate there.
- **Vessel volume.** The drawn vessel holds about 121 m³ without its ports. The published 200 m³ does not say what it includes.
- **Lawson point.** A very dense, fairly cool plasma: 5 × 10²⁰ m⁻³, 0.47 keV, 0.22 s. The survey took the ion density from the electron density. The highest temperatures of LHD belong to other plasmas.

### Where sources disagree

| Item | Values | On the page |
| --- | --- | --- |
| Minor radius of the helical coils | 0.975 m in papers, 1.000 m in the public filament file | Coils 0.975 m, trace 1.000 m, both stated |
| Port of beam injector 5 | 10-O in the text of the guide, 1-O in its drawing and in the port drawing | 1-O, with a note |
| Height of the cryostat | 8.8 m to the dome, 9.1 m overall | Both |
| Volume of the cryostat | 580 m³ and 900 m³ | Both |
| Weight of one outer poloidal coil | 45 t and 50 t | Both |
| Mass of the cold parts | 822 t and 850 t | Both |
| Magnetic axis | 3.75 m in early papers, 3.60 m in later work | 3.60 m drawn |

## Open data gaps

- The vessel outline between the two published sections.
- Number, size and exact position of the divertor tiles, and the layout of the first wall panels.
- Final section width of the poloidal coils, their leads and joints.
- How the 20 layers divide into the three blocks.
- Dimensions of the antennas, launcher mirrors and beam injectors.
- Bolts, seals, lifting points and procedures. Install shows them as "Awaiting owner data".
- Shot number behind the Lawson point.

## Files

| File | Content |
| --- | --- |
| `data.js` | Sources, values, part records, guide, Lawson chart, glossary, omissions |
| `machine.js` | Geometry in centimetres, Z up |
| `index.html` | Viewer: camera, drawing passes, interaction, links, test API `window.__app` |
| `workspace.css`, `device.css`, `fonts.css` | Layout, adaptations, embedded Archivo and Red Hat Mono (OFL) |
| `vendor/` | Three.js r160 with its MIT licence |
| `tools/` | Magnetic field of the coils, and the trace of the plasma boundary |
| `checks/` | Data check, geometry check, browser checks, packer |
| `hub/` | Entry and transparent pictures for the Fusion Anatomy Hub |

## Checks

You need Node 22 or newer and Chrome, Chromium or Edge. Run one browser suite at a time and do not edit files during a run.

```sh
node checks/check-data.mjs data.js --cite-file index.html --release
node checks/geometry.mjs
node checks/check.mjs . checks/smoke.json out/smoke
node checks/check.mjs . checks/parity.json out/parity
node checks/gate/matrix.mjs --states checks/gate/states.json --links "#part=section&apart=1;#part=section&apart=1&step=2;#part=section&apart=1&sheets=block-h-m,coil-can;#hide=outerVessel&theme=dark;#explode=1;#install=kit;#install=section" > out/gate.json
node checks/check.mjs . out/gate.json out/gate
node checks/pack.mjs
node checks/check.mjs . checks/offline.json out/offline
```

`checks/geometry.mjs` needs no browser. It writes the winding law out again from the paper and compares both drawn coils with it. It also checks that no coil cuts through the vessel, that the plasma stays inside the vessel and turns with the coils, that nothing stands in a port, and that the main sizes printed on the page match the model.

`parity.json` tests the features that every machine of the hub shares. Its three files come from the hub's workbench, so do not edit them here.

Set `CHECK_FLAGS=--use-angle=d3d11` on Windows to use the graphics card. In Windows PowerShell 5.1, write the matrix output with `| Out-File -Encoding ascii out/gate.json`. `node hub/render.mjs` makes the hub pictures again. It also needs Python with Pillow.

## Publish

The folder is the site. Any static host works, also under a subfolder. There is no build command. Hand and voice input need HTTPS.

## Credits

Three.js: MIT. Archivo and Red Hat Mono: OFL. Details are in [THIRD-PARTY.md](THIRD-PARTY.md). This project is independent of NIFS.

<!-- fusion-anatomy-machines:start -->
## All Fusion Anatomy machines

This repository is one machine in the [Fusion Anatomy Hub](https://github.com/HaoPhuc/fusion-anatomy-hub). Shared viewer code lives in [fusion-anatomy-frame](https://github.com/HaoPhuc/fusion-anatomy-frame), and the build skill is [fusion-machine-anatomy](https://github.com/HaoPhuc/fusion-machine-anatomy).

- [C-2W](https://github.com/HaoPhuc/c-2w-anatomy)
- [DIII-D](https://github.com/HaoPhuc/diii-d-anatomy)
- [EU-DEMO](https://github.com/HaoPhuc/eu-demo-anatomy)
- [FuZE](https://github.com/HaoPhuc/fuze-anatomy)
- [GDT](https://github.com/HaoPhuc/gdt-anatomy)
- [ITER](https://github.com/HaoPhuc/iter-anatomy)
- [JET](https://github.com/HaoPhuc/jet-anatomy)
- [JT-60SA](https://github.com/HaoPhuc/jt-60sa-anatomy)
- **[LHD](https://github.com/HaoPhuc/lhd-anatomy) (this repository)**
- [Magnum-PSI](https://github.com/HaoPhuc/magnum-psi-anatomy)
- [MAST Upgrade](https://github.com/HaoPhuc/mast-u-anatomy)
- [MinimaK SPM1](https://github.com/HaoPhuc/minimak-spm1-anatomy)
- [NIF](https://github.com/HaoPhuc/nif-anatomy)
- [OMEGA](https://github.com/HaoPhuc/omega-anatomy)
- [Polaris](https://github.com/HaoPhuc/polaris-anatomy)
- [RFX-mod](https://github.com/HaoPhuc/rfx-mod-anatomy)
- [SPARC](https://github.com/HaoPhuc/sparc-anatomy)
- [SSPX](https://github.com/HaoPhuc/sspx-anatomy)
- [STEP](https://github.com/HaoPhuc/step-anatomy)
- [Wendelstein 7-X](https://github.com/HaoPhuc/wendelstein-7x-anatomy)
- [WEST](https://github.com/HaoPhuc/west-tokamak-anatomy)
- [Z Machine](https://github.com/HaoPhuc/z-machine-anatomy)
- [ZETA](https://github.com/HaoPhuc/zeta-anatomy)

<!-- fusion-anatomy-machines:end -->
