# Workbench example in the fusion-machine-anatomy skill

Open **index.html** directly. To create **WEST.html** run `node checks/pack.mjs` before the offline test. This is the WEST example. See [the adaptation guide](../../references/spm1-workspace.md) before using it for another device.

# WEST Tokamak · Phase 2

An offline study model of WEST at CEA Cadarache, France. Open **index.html** in a WebGL-enabled browser, keeping the CSS files, `vendor/`, `data.js` and `machine.js` beside it. **WEST.html** contains the same viewer in one portable file. No package install, account, network or server is needed to explore. Published source links need internet access. Optional hand input loads MediaPipe on demand and uses your camera locally. Voice uses the browser speech service, which may send audio off-device. Both require explicit activation. Typed commands work offline.

The workspace follows MinimaK SPM1 with Colour, Greyscale, Blueprint and Hologram. Use the cube menu to change the appearance. Start with the assembled machine. **Cutaway** opens the front. **Run guide** follows the heat path. **Divertor example** jumps directly to a plasma-facing unit. **Lawson** shows the ignition line and four other machines. WEST has no point there, because no source opened here gives its triple product. **Install** lists the drawn joints with counts from the model, and prints them or saves them as CSV. The joints are illustrative. Unknown values read "Awaiting owner data". **Documentation** downloads the tagged study reference as HTML.

Reference only. This schematic identifies subsystems. It cannot establish as-built dimensions, tolerances, operating limits, assembly steps or maintenance procedures.

## Explore the lower target

1. Choose **Cutaway** and switch off **Plasma**. Select **Lower divertor** in the list or pick a visible sector. Choose **Inspect component**.
2. Select a sector or use the arrows. **Take apart** separates the cooled target, attachments and support plate. The small arrows beside All show the illustrative sequence.
3. Choose **Inside a PFU** or click a row in the focused sector. Pick any of the 38 plasma-facing units from the selector. The section opens successive layers along the tube. The tungsten, soft copper and CuCrZr tube stay bonded. Select the twisted insert to read its sheet.
4. Esc returns one level at a time. Done leaves inspection. Choose **All components** to return to the search list. A retained sheet stays with its component until closed with ×.

## Controls

| Action | Mouse, touch or keyboard |
| --- | --- |
| Orbit | Drag, or focus the canvas and press the arrow keys |
| Pan | Right-drag, Shift-drag or Shift with arrows |
| Zoom | Wheel, pinch or + and − |
| Frame | Home icon or 0 |
| Find and inspect | / to search, select then I, double-click, or the arrow in the list |
| Vacuum vessel | H or the eye beside Cutaway hides or restores the wall without moving the camera. Shared links remember this setting. |
| Plasma | P in Cutaway |
| Explode and spread | E and [ or ] |
| Cycle pieces | Comma and period |
| Ghost other parts | G |
| Take apart | T for the lower target or illustrative ports |
| Sheets while inspecting | Click a sub-part to open its sheet. S shows or hides all sheets, L tidies them, Z zooms to a sub-part |
| Voice, hand control | V, X |
| Follow a connection | Use the link in the record. Backspace returns to the previous inspection |
| Share | Copy link. Local file links work on machines with the same path. For web links serve the static files together |
| Phone | Scroll down for the record. Diagram returns to the same view |

## What the sources establish

The model represents the 2021 full tungsten lower target. [CEA’s installation report](https://irfm.cea.fr/2021/09/west-s-habille-en-monobloc/) gives 456 units with 35 monoblocks each. The 12 sectors and 38 units per sector follow [the WEST research plan](https://irfm.cea.fr/wp-content/uploads/2024/12/WEST_research_plan_v1_2015_02-1.pdf#page=107). Earlier test articles have a different projected total. The sheet distinguishes the qualification dimensions from the tapered drawing.

Open Sources for the complete ledger and omissions. Select a published tag to open the corresponding document. Derived values include their arithmetic. Assumed values describe this drawing. Awaiting owner data denotes a gap. The plasma is a representative boundary, not a discharge simulation. Azimuths increase counterclockwise from the drawing’s +X axis viewed from above. They do not identify survey datums or official sector numbers.

The exterior is opened for study. The central stack, four external copper bands, six port assemblies, interfaces and mounting details are illustrative. Shields, iron return limbs, diagnostics and most plant services are omitted. The sector view uses simple outer surfaces. The single-unit view replaces these with bored solids and a longitudinal cutaway. Colours identify parts.

## Maintain the model

- `data.js` holds the evidence, sources, part records, glossary, connections, sheets, Lawson chart (`LAWSON`) and Install text (`INSTALL`). For a new device, replace both and read [the shared feature set](../../references/shared-features.md).
- `MACHINE_DOCS.VESSEL_VIEW` in `data.js` names the enclosure parts. Use `{ label: 'Outer vessel', parts: ['outerVessel'] }` for a drawn cryostat with that ID. Use `null` if no enclosure is drawn. This example labels the vacuum vessel because the cryostat is omitted.
- `machine.js` builds the geometry in centimetres, with Z up. Angle and dimensional approximations are identified in the code and records.
- `index.html` owns the camera, ink and lighting passes, interactions, links and window.__app.
- For a new device, replace the header SVG (`.coil-mark`), embedded tab icon and overview (`magnetDrawing` and its SVG viewBox). Adapt the artwork checks in `checks/west.js` and `checks/workspace.js` to the new geometry.
- The WEST example draws an illustrative pink edge with extra light near the lower divertor. For a different machine, follow the [plasma appearance guide](../../references/rendering.md#plasma-appearance). Adapt `plasmaMaterial()` and the WEST-specific pixel checks in `checks/plasma.js` together.
- `workspace.css` supplies the MinimaK layout. `west.css` adapts its inspector and technical sheets. `fonts.css` embeds Archivo and Red Hat Mono with their OFL licences.
- `vendor/` contains Three.js r160 and the MIT licence.
- `node checks/pack.mjs` regenerates the portable copy from the source files.

### Check locally

Use Node 18 or newer and Chrome, Chromium or Edge. Run one suite at a time without editing the files during a run. In PowerShell 7 or a POSIX shell, run the following from the project folder. Use UTF-8 output for the gate JSON.

```sh
node checks/check-data.mjs data.js --cite-file index.html --cite-file data.js --release
node checks/check.mjs . checks/smoke.json out/smoke
node checks/check.mjs . checks/parity.json out/parity
node checks/gate/matrix.mjs --themes lab,greyscale,blueprint,dark --states "home;cut:A.setMode('cut');plasma:A.inspect('plasma');inspect:A.inspect('lower');apart:A.setApart(true);unit:A.setUnit(19)" --links "#part=lower&piece=sector-at-300&unit=19&sheets=cooling-tube;#part=ports&apart=1&step=2;#hide=vessel&cut=0&theme=dark" > out/gate.json
node checks/check.mjs . out/gate.json out/gate
node checks/pack.mjs
node checks/check.mjs . checks/offline.json out/offline
```
