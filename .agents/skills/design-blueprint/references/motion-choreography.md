# Dimensional Drawing Motion Choreography

Animate any finished dimensional drawing sheet into an ~10–12 s film that reads like a technical pen drawing the sheet while a camera glides over the paper.

## Pure-Function Scene Contract

Start from `templates/scene-dialog.js` and `templates/motion-base.css`. Never start from a blank canvas.
- Register one scene via `kit.scene('drawing', { init(kit), render(t) })`.
- `render(t)` must be a **pure function of `t`** (never read previous frame state) so the headless renderer can scrub to any frame or export `--still <t>` stills deterministically.
- Use `viewBox="0 0 1900 1060"` (wider than the 1700 static sheet so the final wide frame fills 16:9 `1920×1080` with zero side gutters; shift right-column tables and color legend to `x = 1606`).

## 5-Beat Reference Choreography

Scale time with `t = t / 0.85` (13 s timeline plays in ~11 s; tune that one constant to pace any film between 8–15 s):

1. **0.0 – 2.3 s · Header Close-Up (`z ≈ 4.4 → 4.2`):** Open tight on the component's signature corner. Outer border draws first, then lead mark, X-box, title slot, divider, and header dimensions (`S1`, `Z1`, `S5`, `H1`). Gentle drift keeps the frame alive.
2. **2.3 – 4.2 s · Pull Back to Plan (`z ≈ 1.7`, log-zoom):** Camera pulls back smoothly using `Math.exp(lerp(Math.log(z0), Math.log(z1), p))`. Remaining plan geometry, flat palette fills (fading in *after* strokes), slots, centerlines, chained dimensions, color/radius callouts, boxed notes, and detail circles draw in sequence.
3. **4.2 – 7.2 s · Exploded Layer Lift:** Camera eases left over the exploded view. Copies of container → inset wells → slots morph from the flat plan matrix `[k, 0, 0, k, PX, PY]` to the axonometric matrix `[0.94s, 0.17s, -0.34s, 0.47s, TX, TY - z]`.
   - **Critical rule: Strokes first, fills after** (fade fills in over `[a + 0.55, a + 1.25]`) so flat fills never flash across the plan while lifting.
   - Update `--u = 1 / Math.sqrt(|det M|)` each frame so strokes keep constant visual weight during scale.
4. **7.2 – 9.2 s · Pull Back to Full Sheet (`z → 1.0`):** Sheet border draws, followed by notes, Color Palette Legend, variable tables, and detail views in crisp `0.3–0.5 s` bursts.
5. **9.2 s – End · Living Hold (`z 0.998 → 0.988`):** Subtle slow push so the final frame never looks frozen.

## Rendering the Film

### Headless (Any Agent / OS — Playwright + ffmpeg, Zero Licenses)
```bash
# Inspect key beats first as PNG stills (fast):
node <blueprint-skill>/scripts/render-motion.mjs \
  --scene artifacts/blueprints/my-scene.js \
  --css <blueprint-skill>/templates/motion-base.css \
  --still 5.9 --out /tmp/beat-59.png

# Encode full 1080p 60fps MP4:
node <blueprint-skill>/scripts/render-motion.mjs \
  --scene artifacts/blueprints/my-scene.js \
  --css <blueprint-skill>/templates/motion-base.css \
  --out artifacts/blueprints/my-drawing.mp4 --duration 11 --fps 60
```
Set `CHROMIUM_PATH=/path/to/chromium` to reuse an existing Chromium binary.

### Motion Artifact (Claude.ai / Compatible Hosts)
Write the pure `scene` module + `motion-base.css` directly into the host's Motion artifact store (`film/meta`, `film/script`, `modules/scenes.json`, `modules/base.css`, `modules/scene-drawing.js`).

## Quality Checklist Before Exporting MP4
Verify stills at key beats (`0, 1.2, 2.4, 3.3, 4.6, 5.0, 5.9, 6.6, 8.0, 10.0, 11.0 s`):
- One thing leads at a time (dimensions draw *after* geometry; labels *after* leaders; flat palette fills fade in *after* strokes).
- Zero elements popping in without drawing/fading, zero fill flashes during lift, zero labels clipped mid-camera move.
- Clean technical drafting paper (`#fff` ground, `#111` ink) with either monochrome grays or flat palette colors tied directly to the sheet's `C#` Color Palette Legend; ease-in-out strokes/camera, ease-out fades; no bounce, no music unless asked.
