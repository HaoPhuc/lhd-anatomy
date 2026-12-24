# AGENTS.md

For every agent that works on this repository. Read it before the first edit.

## What this is

An interactive 3D study of the Large Helical Device (LHD) in Toki, for university students. It is a study reference and not a simulation. Every number is sourced or tagged, and everything is reference only. `README.md` lists what is published and what is schematic.

The point of the page is the difference between a heliotron and a modular stellarator: two endless helical coils, not a set of separate bent coils. Keep that clear in Cutaway, Explode and the Run guide.

## Standing decisions

| Date | Decision |
| --- | --- |
| 2026-12-24 | One configuration: magnetic axis at 3.60 m, vacuum. It is named on the page |
| 2026-12-24 | Both helical coils stay whole and in place in Cutaway and in Explode |
| 2026-12-24 | The page opens in Cutaway, because the closed machine hides the coils |
| 2026-12-24 | Unknown values stay empty with `awaiting`. Geometry that is not public is labelled schematic |
| 2026-12-24 | No copied photos, drawings, CAD or coil files |
| 2026-12-24 | Local commits only. The user decides about a GitHub repository, pushing and publishing |

## Rules

- Commit, push, open a pull request or publish only when the user asks for that step.
- Every value row in `data.js` has a tag: a source id, `derived` with its arithmetic, `assumed`, `awaiting` (value `null`) or `verify`. The release check fails while a `verify` tag remains. A value read off a figure carries the source and `assumed` together.
- Open a source and find the value before you cite it. Where sources disagree, show both and never average.
- Source ids follow the order of the `sources` object in `data.js`. Code and data use its keys, so ids may move. Only the documents name numbers.
- The filament file and the boundary of the public coil set (`fil`) are under the GPL. Only its coil currents are used here, as facts, and its boundary for comparison. Do not copy points or modes from it.
- No names, e-mail addresses or local paths in commits, code or docs.
- Give the check counts when you say that something works, and say what was not checked.

## How the drawing works

- `D` in `machine.js` holds the dimensions. Units are centimetres, Z up. The model is turned by −72° from the azimuth of the NIFS plan drawing, so that the open side faces the viewer.
- `law` is the winding law: θ = −(5φ + 0.1 sin 5φ), R = 390 + 97.5 cos θ, z = 97.5 sin θ. Coil H2 is half a turn of θ away. `law.point(coil, φ, r, side)` gives any point of the coil section.
- `section(φ, grow)` is the vessel outline. Three drawn positions of a coil fix a short Fourier series in the coil angle. Coil H1 always comes first, so that point number j stays on the same side at every angle.
- `boundary(t, φ)` is the plasma edge from `D.plasma.modes`, which `node tools/boundary.mjs` prints.
- `skin()` builds a thick wall and cuts openings through it. `hole()` and `tangential()` are the port shapes, and every wall uses the same ones.
- `mode: 'front'` on a mesh, or `front` on a piece, hides it in Cutaway. `apart` moves a piece in Explode, `ex` moves a sub-part in Take apart.
- The cryostat front stays open in every view. `H` hides the whole cryostat (`VESSEL_VIEW`).
- `UI` in `data.js` holds the texts of the page that belong to this machine, and the guide. `LAWSON` holds the chart. `INSTALL` covers only the opened winding.
- `plasmaProfile()` in `index.html` stores the traced edge as a texture in a frame that turns with the coils. `plasmaMaterial()` draws the light. The violet colour is an illustration.

## Checks

The commands are in `README.md`. Run one browser suite at a time and never while files change. `checks/geometry.mjs` tests the shape without a browser, `checks/lhd.js` tests the page against the machine. If you change a dimension, change a check only when the source changed.

The test API is `window.__app`. The data is `window.MACHINE_DOCS`. `STATUS.md` holds the last check counts and what is left to do.
