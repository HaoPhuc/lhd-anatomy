# Third-party material

The viewer comes from the package `@haophuc/fusion-anatomy-frame`, which carries [Three.js](https://threejs.org/) r160 (MIT) and the Archivo and Red Hat Mono fonts (SIL Open Font License 1.1) with their licence texts. The build copies them into `dist/` and into `dist/LHD.html`.

MediaPipe is not included. The page loads it from jsDelivr and Google only when a visitor turns on hand input.

The other sources in `data.js` are cited for facts. No photograph, drawing or CAD file from them is included. Outlines of the vessel, coil case, shell and cryostat were redrawn from positions read off a NIFS drawing.

## Coil currents

`tools/boundary.mjs` uses the coil currents of a public LHD coil set that ships as an example with the FOCUS code (GPL-3.0). The currents are stated as numbers. No file, code, coil point or boundary term from FOCUS is included. The coils of the trace come from the published winding law, and the plasma boundary was traced here.
