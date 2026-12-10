# Roku glass rendering comparison

The rig compares three fixed modes on Roku and the web simulator:

- **Platform match**: a declarative ShapeSpec in the simulator and its generated
  bundled 9-patch on Roku.
- **Live alpha**: translucent rectangles over the controlled background.
- **Opaque control**: solid rectangles for checking output and capture conditions.

Use Left/Right to move between buttons, OK to apply a mode, and Back to return
to the Springboard. There is no continuous animation.

## Generated asset provenance

The Roku raster is not hand-authored. Its tracked source is the declarative
ShapeSpec in `assets/meta/roku-glass-asset-source.json`. Generate and bundle it
with the installed Hosanna Tools command:

```sh
npx hst app-config:compile \
  --input assets/meta/roku-glass-asset-source.json \
  --platform roku \
  --generated-dir src-generated/app-config/roku-glass-rendering \
  --shape-delivery runtime \
  --font-delivery embedded \
  --bundle-id roku-glass-rendering \
  --bundle-config-key rokuGlassRendering \
  --bundle-output-dir asset-bundles \
  --asset-url-root /asset-bundles \
  --rebuild \
  --verbose
```

The command generated:

- `asset-bundles/roku-glass-rendering/asset-bundle.json`;
- `asset-bundles/roku-glass-rendering/shapes/8b43721c5b7056cb7d2d7ee1.9.png`;
- bundle version
  `sha256:c7f4252c45821d41ecbe40cc89896a3fda952c383818cbb67837e2d66552a93f`.

`app.config.roku.json` carries the compiler-produced `compiledShapes` contract
and exact manifest descriptor. `.hosanna-tools/run.json` selects that variant
only for Roku. Do not edit the PNG or manifest by hand; change the ShapeSpec,
rerun the command, and copy the newly compiled descriptor into the Roku variant.

## Roku and simulator comparison

Use the same commit, FHD 1920×1080 output, display picture mode, and capture
method in the simulator and on Roku. Restore the checkout's ignored configuration using the
repository-supported secrets flow before launching. Discover and launch the
real targets with Hosanna Tools:

```sh
npm run dev:server

npx hst target:list --platform roku --target device --json
npm run roku:build
npx hst run roku dev device --device "<roku-target>" --no-build
```

The dev build compacts only the HST-resolved `app.config.roku.json` before
deployment. This keeps the inherited configuration below Roku's file-reading
limit without changing the generated raster or its manifest. The source
variant and ShapeSpec remain formatted, declarative JSON.

Inspect:

- tint, luminance, and perceived background diffusion through every color band;
- bright/dark halos, premultiplied-alpha fringes, and corner/stroke shape;
- banding, seams, stretching, or uneven opacity in the Roku 9-patch;
- background-word visibility across white, black, cyan, amber, and violet;
- foreground text legibility and panel boundary clarity;
- focus reachability, selected labels, flicker, or stale presentation.

Then capture **Live alpha** and **Opaque control** in the simulator and on Roku without
changing any other setting. If the opaque control differs, investigate device
output or capture conditions first. If only live alpha differs, the runtime
translucency path is implicated. If only Platform match differs, inspect bundle
delivery, 9-patch stretching, alpha, and tint matching.

## Pass criteria and coverage limit

Confirm that all three modes are reachable, render the intended surface, and
preserve identical background geometry and content. Record simulator and Roku
captures from the revision under test. Browser rendering alone does not prove
Roku alpha blending, raster delivery or device output.
