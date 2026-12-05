# Fresh-Context Finish Review & Motion Review

Builders systematically overestimate how closely their rendered UI matches the direction contract or approved comp. Both reviews run in a **fresh, read-only context** (spawn a separate subagent whenever available; never inherit the build thread's optimistic narration). If single-context fallback is unavoidable, disclose it in line 1 (`⚠️ DEGRADED: single-context`).

---

## Part 1: Fresh-Context Finish Review

### Strict Reading Order (Prevents Anchoring)
1. Open the rendered captures (`desktop.png`, `mobile.png`, plus any interactive-state captures) and any approved comp **first**.
2. Inventory what you actually see in the pixels in your own words *before* reading the builder's direction contract.
3. Only then compare against the contract, `PRODUCT.md`, `DESIGN.md`, and `design-verify` report.

### 7 Ordered Checks
- **Check 0 — Evidence Validity (Hard Gate):** Every required viewport screenshot (`desktop.png`, `mobile.png`, plus any named width/state) must exist, be non-blank, start at document top, show settled entrance states (no mid-fade invisibility), and match the claimed viewport. **Any failure aborts Checks 1–6 immediately** → return `disposition: recapture` with the exact recapture list.
- **Check 1 — Completeness & Persistence:** Core brief requirements present and findable within seconds; `PRODUCT.md` / direction contract / comp approval honored; all interactive states working (no dead buttons or placeholder stubs).
- **Check 2 — Visual & Structural Fidelity (3 Mandatory Rows):**
  Evaluate every salient region (`match | acceptable adaptation (cite reason) | missing | contradicted | added without approval`), always including:
  - **`TYPE`:** Lettering character, scale contrast, width, weight, line wrapping, optical alignment.
  - **`MATERIAL`:** Surface honesty — flat CSS/SVG approximating a painted/photographic/textured comp region, or faked CSS bevels/emboss/grain = `contradicted`.
  - **`GROUND`:** Sampled background value and temperature — catch accidental drift toward warm cream on light or generic blue-black slate on dark.
  - **Rebuild Trigger:** If `MATERIAL` is contradicted on the focal subject or structure is systemically flattened, stop ordering CSS patches and issue `disposition: rebuild`.
- **Check 3 — Craft Ceiling:** Did the build spend the committed visual world's native devices (framing, depth, lettering, purposeful signature interaction) or retreat to a timid approximation?
- **Check 4 — Contract & Memory Test:** Verify every promise in the direction contract (`THESIS`, `INTERACTION & DATA SHAPE`, `OWN-WORLD`, `STORY`, `FIRST VIEWPORT`, `SIGNATURE`). If a visitor left after one viewport, would they remember a concrete mechanism or only a vague mood?
- **Check 5 — Truth & Media Integrity:** Synthetic demo data labeled honestly; zero invented commercial claims; every raster asset visibly rendered (never buried under opaque gradients or replaced by oversized inline SVGs / organic clip-path hacks).
- **Check 6 — Craft Floor & Anti-Slop Scan:** Visually inspect screenshots against `design-with-brain/references/craft-floor.md` (no kickers/eyebrows, nested cards, side-tab bars, ghost cards, hard offset shadows outside neobrutalism, glyph/emoji icons, gradient text, or clipped overlays).

### 4-Word Disposition & Fixed Output Contract
Return **zero praise, zero fluff** — only the disposition line + 5 structured sections:
- `disposition: recapture` — Check 0 failed (return only `recapture` list; nothing reviewed binds).
- `disposition: rebuild` — Systemic or focal `MATERIAL`/structural failure (re-derive regions/assets; never patch around it; requires fresh full review after).
- `disposition: fix` — `material_fixes` non-empty (max 8 ordered items, fidelity & blocking UX before polish).
- `disposition: ship` — Zero `material_fixes` and zero `missing`/`contradicted` rows.

Sections: `persistence`, `fidelity`, `ceiling`, `material_fixes`, `keep`.

### Verdict Pass (After a Fix Batch)
Do **not** open a brand-new defect hunt. Re-open the exact recaptured screenshot paths (builder text ≠ evidence) and score every prior `material_fix` as `resolved | partial | unresolved` plus at most 3 newly introduced regressions. Any `partial` or `unresolved` item forbids `ship`. If a user supplies their own screenshot contradicting a `ship` verdict, their evidence outranks automated captures and triggers a fresh full review.

---

## Part 2: Fresh-Context Motion Review

Use whenever a surface adds authored entrance choreography, View Transitions, drawers/dialogs, layout morphs, or interactive physics.

### Required Evidence
Capture two filmstrips covering the **exact same interaction and region** (frames: `before`, `first animated`, evenly spaced `middle` frames, `last animated`, `settled` — testing entrance and exit separately):
1. Normal motion (`reducedMotion: false`)
2. Reduced motion (`prefers-reduced-motion: reduce`)

### 4 Ordered Checks
- **Check 0 — Evidence:** Both filmstrips parse, cover the same interaction/dimensions, and are non-blank. Missing reduced-motion evidence = `recapture` (never pass unmeasured checks).
- **Check 1 — Continuity (Hunt 5 Named Failure Shapes):**
  1. `entrance-replay`: Existing unchanged content replays its entrance animation on state update.
  2. `crossfade-dip`: Old + new opacity sums `< 0.95` or `> 1.05` across mid-frames (visible dark/bright flash).
  3. `orphan-linger`: Old-only or new-only elements outlast the surrounding transition awkwardly.
  4. `end-paint-swap`: Top-layer z-order visibly pops/swaps when transition layers settle.
  5. `start-jump` / `end-jump`: Shadows, borders, or layout boxes snap off at start or pop on abruptly at end.
- **Check 2 — Timing & Craft:** Verify durations against craft targets (`100–150ms` tactile, `150–300ms` state, `300–500ms` overlay/view, `500–800ms` single focal entrance), exits faster than entrances, natural deceleration (no reflex bounce), bounded stagger, and stable hover hit-targets. Cite exact frame indices & timestamps.
- **Check 3 — Reduced Motion Honesty:** Shorter duration alone is **not** reduced motion — verify *spatial travel* is removed/minimized while opacity, color, and clear state feedback remain intact.

Return `disposition: ship | fix | recapture` with sections: `continuity`, `craft`, `reduced_motion`, `material_fixes` (citing frame indices/timestamps), `keep`.
