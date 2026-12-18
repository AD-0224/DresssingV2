---
name: webgl2-compositor
description: >-
  Guides ImageLab's imperative WebGL2 GLSL ES 3.00 ping-pong compositor, 35 blend
  modes, 42 live GPU filters, linear RGBA16F Camera RAW develop, Cook-Torrance GGX
  PBR 3D relighting, layer-Z backlighting, 2.5D cast shadows, depth-of-field bokeh,
  fog, 2.5D parallax, mask byte-preservation, and Canvas2D fallback.
---

# WebGL2 Compositor Skill

## 1. Architecture, Coordinate Convention & Performance

- Artboard space is top-left `(0, 0)` with `+X` right and `+Y` down; `invertAffine3x3` maps artboard pixels to layer UVs (`0..1`) without unintended Y-inversion.
- Ping-pong `RGBA8` FBOs run at artboard dimensions (capped at `2048px` during interactive preview, full native size on export; shadow FBOs `fboShadow0`/`fboShadow1` cap at `512px`).
- Cache all GLSL uniform locations per `WebGLProgram` in `uniformCache` (`getUniformLoc`) instead of calling `gl.getUniformLocation` every draw.
- Keep string-keyed texture cache (`${layerId}:src|mask|norm|depth|seg|text`). On `webglcontextlost`, null out FBOs/programs/VAO/`liveMaskTex`, clear `uniformCache`, and recreate cleanly on `webglcontextrestored`.
- Maintain `Canvas2D` fallback (`renderCanvas2D` and `exportCompositedBlob`) honoring `scaleX`/`scaleY` flips and `rotation`.

## 2. Cook-Torrance GGX PBR, Layer-Z & 2.5D Cast Shadows (`shaders.ts`, `pbrMath.ts`)

- Decode camera-space normal maps via `decodeLayerNormal` / `normalMath.ts` (`uNormalRotMat` transforms layer flips/rotations into artboard screen space; smoothstep validity guards protect fringe/black/flat pixels).
- Shade in linear color space with **Trowbridge-Reitz GGX** (`α = max(0.045, roughness²)`), height-correlated **Smith-GGX** visibility, **Schlick Fresnel** (`F0 = mix(0.04, albedo, metallic)`), soft-wrapped Burley diffuse, hemisphere ambient specular fill for metals, roughness-aware Fresnel `rim` lights, and calibrated **Narkowicz ACES** tone mapping.
- Map `layer.zDepth` (`1` back .. `0` front) into lighting space via `computeLayerBaseZ(zDepth, layerDepthSpread)` (`pbrMath.ts`): lights behind a foreground plane dim front illumination (`frontVis`) and emit silhouette backlighting (`backRim`).
- Render `SHADOW_FRAG` (jittered 9-tap Vogel disk) for visible upper occluders strictly between receiver and light into `fboShadow0`/`fboShadow1`, skipping lights located between receiver and occluder.
- Support `compareUnlit` (`\` hold shortcut) to bypass relighting, DoF, and fog for instant before/after inspection.

## 3. Depth FX, Channel Inspection & Mask Byte-Preservation

- Support clean inspect channels (`alpha`, `normals`, `depth`, `mask`, `segmentation` with `gl.NEAREST`), `uInspectOpacity` ghost overlay, `Edge Diag`, and per-map `PerceptionUvTransform`.
- Depth-of-field bokeh uses a 16-tap golden-angle Vogel disk gather weighted by Circle of Confusion `abs(depth - uFocusDepth) * uAperture * uMaxBlurPx` with `uArtboardSize` texel scaling.
- `compositeMaskedRgba` in `src/lib/maskComposite.ts` must guarantee every pixel with `maskAlpha === 0` keeps original `(R, G, B, A)` bytes bit-identical.

## 4. Learned Visual & Shader Craft Gates (Pass-1 Mandatory)

- **2K-Canvas Resolution-Scale Rule:** Never hardcode fixed 1px/pixel-space frequencies in filters or shaders (`CRT`, `Glitch`, `Oil Paint`, `Watercolor`, `Emboss`, `Hatch`, `Starburst`, `Film Grain`). Always multiply spatial strides/pitches by `fboScale` (matching Filter Gallery previews 1:1 to full-res canvas), expose a resolution-aware `Scale` / `Width` slider with perceptual `curve` (`1.5–1.8`), and verify that effects read clearly at 50% zoom on a 2000px+ photo — not only at 100% on a small test square.
- **Physical Photography Polarity:** Match real-world optics on Pass 1 — photographic f-stop aperture (`f/0.95` blurrier → `f/22` sharper via `3.2 / fStop`), higher `Sensitivity` = more detected contour lines, bidirectional tone (`-` darker/deeper, `+` brighter/lifted), and matte `0.0` default specular on new 3D lights so defaults never look plasticky.
- **Sampler Budget & Parity:** Keep `LAYER_FRAG` strictly within `<= 16` `sampler2D` uniforms (`TEXTURE15` = `uSceneDepthTex` for 3D `depth-intersect`). Keep linear 16-bit Camera RAW math 1:1 identical between `LAYER_FRAG` (`RGBA16F`) and CPU `evaluateRawDevelopPixel` (`src/lib/raw/rawMath.ts`).

## 5. Tactile Flow & Visual Teaching

- **Protect Creative Flow:** Keep interactive drags, brush strokes, and light moves at 60–120 FPS on GPU so the tool disappears between the maker's thought and the canvas.
- **Deep Enough to Teach:** Inspect channels (`normals`, `depth`, `segmentation`) and instant `\` unlit comparison let makers see how light, geometry, and material physically behave—quietly teaching look-dev craft while holding the final 10% of rendering polish.
