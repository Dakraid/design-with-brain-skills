---
name: design-blueprint
description: Compile any designed or implemented UI component, surface, responsive layout, or interaction flow into an Apple-style dimensional drawing (one self-contained HTML/SVG spec sheet with variable-coded dimensions, formulas, slot anatomy, optional flat palette colors assigned to component color variables with a color-scheme legend, exploded layer stack, state/breakpoint strips, and variable tables), and optionally animate it into a ~10 s pen-drawn motion film. Use after compiling a UI design or when asked for an anatomy, redline, spec sheet, or dimensional drawing.
license: MIT
---

# Design Blueprint (Apple-Style Dimensional Drawings)

Every compiled UI design can be distilled into a single, dense, calm technical drawing inspired by Apple's accessory dimensional drawings: one HTML title block at the top, one `1700×1060` SVG sheet underneath, notes top-left, views arranged cleanly across the sheet, zoomed detail views, a **color palette legend** (when colored), and variable tables down the right edge. Anyone handed this sheet can rebuild the design's exact **architecture, spacing, hierarchy, color token assignments, states, and responsive behavior** even when copy changes.

Output is **one self-contained HTML file** saved under `artifacts/blueprints/<slug>-sheet.html` (or published as an Artifact when running in a chat-only harness). Start from `templates/sheet-template.html` and the non-exhaustive starter examples in `examples/card-sheet.html` and `examples/dialog-sheet.html` — feel free to expand and adapt any view, variable group, or palette role to fit the design.

## The Five House Rules

1. **Flat, tokenized color (or crisp monochrome).** Keep the technical drawing backbone (sharp ink linework on clean light drafting paper `#fff`, line weights, dashes, and 45° hatches), and optionally apply **flat colors** mapped strictly to **component color variables** (`C1`, `C2`, `C3`, …).
   - Every flat color rendered on the drawing must belong to a declared palette variable and be called out on the drawing itself (e.g., `C1 · BG`, `C2 · FG`, `C3 · ACCENT`, `C4 · SURFACE`, `C5 · BORDER`, plus any additional semantic roles like hover/active/muted/success/warning/danger).
   - Include a **Color Palette Legend** on the sheet naming the intended color scheme (`LIGHT`, `DARK`, or dual `LIGHT / DARK` swatches), each swatch, code, semantic role, and exact value (`#hex` / `oklch(...)` / CSS variable).
   - Avoid arbitrary gradients or unmapped decorative colors on the technical drawing. Pure monochrome/grayscale remains valid whenever color is intentionally out of scope (`SCHEME: MONOCHROME`).
2. **Architecture, not content.** Draw structural slots, never real marketing copy or fake prose: lead box with diagonal X, `TITLE SLOT · FLEX`, `TRAIL / ACTION · HUG`, `CONTENT SLOT · FILL`, `META SLOT · FLEX · WRAPS`, `LABEL SLOT`, `VALUE SLOT`. Never dimension text width. Size semantics: `HUG` (sized by content), `FLEX` (takes remaining space, `min-width: 0`), `FILL` (full parent width).
3. **Variables and formulas, not raw numbers.** Every dimension and color on the drawing is a symbolic code; variable tables and the palette legend supply code, semantic name, and value/formula:
   - `H1 header-min = 2·S1 + H3 = 64`
   - `R2 r-inner = R1 − B − S6 = 11`
   - `E1 = BL + SP − Y`, `E2 = BL + SP`, `E3 = BL + SP + Y`
   - `C1 background = #ffffff`, `C2 foreground = #111111`, `C3 accent = #0b5fff`
4. **Unbranded by default.** Neutral sheet identifiers (`UI-CARD-001`, `UI-SHELL-001`, `"UI architecture reference"`) unless the user explicitly asks to include a brand mark or name.
5. **Never invent values.** Any value absent from the source or design spec stays `[TBD]` and is drawn proportionally as a schematic.

## Symbolic Code System (Non-Exhaustive — Expand Freely)

The prefixes and examples below are starting conventions, not a closed list — extend them with any roles or tokens the component or design system requires:

| Prefix | Meaning | Non-Exhaustive Examples |
|---|---|---|
| `C#` | Component color variables | `C1` background, `C2` surface/well, `C3` foreground, `C4` muted foreground, `C5` accent, `C6` border, `C7` danger/error, `C8` success, `C9` focus ring |
| `S#` | Spacing / padding / gaps | `S1` container pad, `S2` inner pad, `S3` stack gap, `S4` min flex↔hug gap, `S5` icon gap, `S6` inset |
| `H#` / `Z#` / `I#` | Heights / squares / icon sizes | `H1` header-min, `H2` footer-h, `H3` control-h, `H5` input-h, `Z1` lead box, `I1` icon |
| `B`, `W`, `MW` | Border, width range, max-width | `B = 1`, `W = 420–680`, `MW = 1280` |
| `R#` | Corner radii | `R1` outer, `R2 = R1−B−S6` nested inner, `R3` control, `R4` pill (`h ÷ 2`) |
| `Y`, `BL`, `SP`, `E#` | Shadow offset/blur/spread & envelope | `E1` top, `E2` side, `E3` bottom |
| `T1`, `V1`, `MH` | Touch min, viewport margin, max-height | `T1 = 44` (web/iOS) or `48` (Android), `MH = 100vh − 2·V1` |
| `BP#`, `COL`, `G#` | Breakpoints, grid columns, gutters | `BP1 = 640`, `BP2 = 1024`, `COL = 12`, `G1 = 24` |
| `D#`, `M#` | Motion durations & timing curves | `D1 = 150ms`, `D2 = 280ms`, `M1 = ease-out-expo` |

## Sheet Architecture & Zone Map

1. **HTML Title Block (`.tb`, top):** `1.2px` ink border, `16px` radius, `0.8px` cell rules, plain uppercase Arimo/Helvetica lettering. Cells: big uppercase title + 1-line scope, `DWG NO.`, `REV`, `SHEETS`, `UNITS`, `SCALE`, `SCHEME` (e.g., `LIGHT`, `DARK`, `LIGHT / DARK`, or `MONOCHROME`), `SOURCE`; two-column `NOTES: (UNLESS OTHERWISE SPECIFIED)`; row of 6–8 headline key variables & formulas (can include flat color swatches for `C1/C2/C3`).
2. **SVG Drawing Sheet (`viewBox="0 0 1700 1060"`):** Inside an `overflow-x: auto` container (`width: 100%; min-width: 1100px`), rounded `16px` sheet border, footer bar underneath (`DATE | UI ARCHITECTURE REFERENCE` left, `NAME, ARCHITECTURE | 1` right). Prefer **one sheet**; add Sheet 2 (`SEE SHEET 2`) only when a single sheet cannot remain legible.
3. **Zone Layout:**
   - **Top-left:** Numbered `NOTES:` with boxed `[1]` markers mirrored next to corresponding features on the plan.
   - **Top-center:** Primary **Plan View** (`0.9–1.1:1` for components; `0.25–0.5:1` for full page/app shells) with flat palette fills where colored, `colorCallout` pointers (`C1`, `C2`, `C3`…), ordinate/chain dimensions top/bottom/left/right, radius callouts, dash-dot centerlines, boxed note numbers, and dashed `DETAIL B/C` circles.
   - **Mid-left (under notes):** Shadow envelope (`E1/E2/E3`) OR Viewport placement (`V1`, `MH`, scrim).
   - **Bottom-left:** **Exploded Axonometric** layer stack (`matrix(0.94s, 0.17s, −0.34s, 0.47s, tx, ty−z)`) showing `L0 Canvas → [L1 Scrim] → Shadow → Container (C1) → Inset Surfaces (C2) → Slots & Controls (C3/C5)` with left-aligned callouts.
   - **Bottom-center:** Zoomed **Detail Views** — nested corner (`4–4.5:1` showing shared center `R2 = R1 − B − S6`), radius quarter-arcs (`2.4:1`), plus whichever specialized view applies below.
   - **Right column (`x = 1426`):** **Color Palette Legend** (intended scheme + flat swatches + `C#` codes + roles + values) stacked cleanly with 3-column **Variable Tables** (`Code | Variable | Value`).

## Choosing Specialized Views (Non-Exhaustive — Expand as Needed)

The view recipes below are starting points; invent or combine additional views whenever a component or system demands it (e.g., data-table density matrices, segmented-control track mechanics, dark/light side-by-side comparison plates, chart-series palettes, or native safe-area overlays):
- **Component (Card, Row, Input, Button, Segmented Control):** Plan view (with `C#` color assignments) + body/well detail + nested corner + radius strip + **State Strip** (`DEFAULT → HOVER → FOCUS → ACTIVE → DISABLED → ERROR` with `D#` timing tokens and state color variables).
- **Overlay (Dialog, Sheet, Popover, Drawer):** Plan view + viewport placement (`V1`, `MH`, scrim) + scrim layer in exploded stack + header/field/footer action details.
- **Full Surface / App Shell:** Macro shell plan (`0.3–0.45:1`) with column grid (`COL`, `G1`), sticky/fixed region dividers (`HDR`, `NAV`, `MAIN`, `ASIDE`), **Breakpoint Strip** (`375 / 768 / 1280 / 1440` showing grid collapse & drawer reflow), and `DETAIL` callouts for key components.
- **Workflow / Interaction Architecture (Pillar 1):** **Interaction Flow Graph** showing screen/state schematics linked by trigger callouts (`ON CLICK [A1] → INLINE EXPAND`, `ESC → DISMISS`, hit-target rings `T1 ≥ 44`) and timing/transition table.
- **Physical Products:** Third-angle top/front/right views + hatched Section A–A + positions strip; units `mm`; published specs only (`CONFLICT` / `[TBD]`).

## Measuring Implemented UI Accurately

Before drawing an implemented component or page:
1. Read the actual source tokens, CSS/Tailwind rules, theme variables, and component files.
2. When a live URL/Storybook/HTML page is available, render in Playwright or Chrome DevTools MCP, wait for `document.fonts.ready`, and measure real `getBoundingClientRect()` + `getComputedStyle()` (`padding`, `gap`, `border-radius`, `border-width`, `min-height`, `flex-shrink`, `box-shadow`, `background-color`, `color`, `border-color`, `outline-color`).
3. Survey recurring instances across the codebase so the variables express the **reusable system**, not a single one-off instance.

## Drawing Kit Helpers (`templates/drawing-kit.js`)

The self-contained inline kit (also packaged in `templates/drawing-kit.js`) provides:
- `begin(svgId)` — clears SVG, generates unique arrow marker + 45° hatch pattern, draws rounded sheet border.
- `dimH(x1, x2, y, e1, e2, label, { below, dx, dy, c })` & `dimV(y1, y2, x, e1, e2, label, { side, c })` — auto-places arrows outside spans `<28px`.
- `callout(px, py, ex, ey, label, dir, cls)`, `colorCallout(px, py, ex, ey, code, swatchHex, dir)` (dot + leader + flat swatch chip + color variable code), `rad(cx, cy, r, corner, label, len)`, `nb(x, y, n)`, `detailRef(cx, cy, r, label, lx, ly)`.
- `rr(x, y, w, h, r, cls, parent, fill)` — optional flat palette fill override via inline `style` while keeping technical stroke weight.
- `xbox(x, y, w, h)`, `slotLabel(x, y, w, h, label, align)`, `title(x, y, title, subtitle)`.
- `notes(list)`, `table(x, y, title, rows)` (returns next `y`), and `paletteLegend(x, y, entries, { scheme, title, widths })` (draws the flat-color legend with single or light/dark dual swatches, returns next `y`).
- `stateStrip(x, y, states, opts)` — draws side-by-side interactive state frames (monochrome or flat palette-assigned) with transition arrows & timing codes.
- `breakpointStrip(x, y, frames, opts)` — draws proportional responsive viewport schematics (`375 / 768 / 1280 / 1440`) with column ticks.

**SVG pitfalls to avoid:**
- Hatched shapes must use `.hs` (no CSS `fill` property) so `fill="url(#hatN)"` is never overridden.
- When applying a flat palette fill over a `.obj` / `.well` / `.hug` class, set `style="fill:<color>"` (CSS class rules override SVG `fill="..."` attributes). Keep technical lines (`#111`) and dimension text legible over any dark flat fill (use a contrasting knockout stroke or callout leader outside dark regions).
- Inside transformed groups (exploded axonometric), apply `vector-effect="non-scaling-stroke"` so stroke weights stay uniform.
- Stagger labels in tight dimension chains with `{ dx, dy }`.

## Pre-Delivery Verification Gate

Before delivering any blueprint:
1. Confirm **every code** on the drawing (geometry AND color `C#` codes) appears in a variable table or the Color Palette Legend, and every derived formula closes arithmetically.
2. Confirm **palette discipline**: every flat color used on the sheet maps to a declared `C#` variable in the legend with its intended color scheme (`LIGHT`, `DARK`, or `LIGHT / DARK`), zero real brand copy (unless requested), and zero text-width dimensions.
3. Render the HTML sheet once in Playwright or Chrome DevTools MCP at `1800px` wide, inspect the screenshot for overlapping labels, contrast/legibility over flat fills, clipped arrows, or elements crossing the sheet border, fix in one pass, and save to `artifacts/blueprints/<slug>-sheet.html`.

## Animating the Blueprint (~10 s Film)

To animate a finished blueprint like a pen drawing itself while a camera glides across the paper (header close-up → plan pullback → exploded layer lift → full sheet reveal), read [references/motion-choreography.md](references/motion-choreography.md) and render via `scripts/render-motion.mjs` (Playwright + ffmpeg, zero paid dependencies) or a Motion artifact.
