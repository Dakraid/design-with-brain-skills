# Product Truth, Surface Briefs, DESIGN.md & Extraction

Keep **product truth**, **page strategy**, and **visual system rules** strictly separated so none corrupts the others.

---

## 1. `PRODUCT.md` — Durable Product Truth

`PRODUCT.md` owns *who, why, mechanism, real evidence, constraints, platform, and accessibility*. It **never** contains palettes, fonts, visual worlds, component styles, visitor modes, or CTA copy.

### Discovery Discipline
1. Scan the repository first (README, copy, routes, roles, brand assets, frameworks, platform configs) and treat findings as hypotheses.
2. Ask at most 2–3 focused questions per round to fill only genuine gaps — never ask aesthetic/style questions here.
3. **Truth vs. Demonstration Rule:**
   - *Uninventable:* Pricing, customer logos, testimonials, real metrics/benchmarks, compliance claims, or capabilities the product does not have.
   - *Authorable:* Realistic demonstration/illustrative data authored at full fidelity for greenfield surfaces, explicitly labeled synthetic wherever a visitor could mistake it for real proof, paired with a handoff list of what to replace before launch.

### Canonical `PRODUCT.md` Sections
- **Platform:** `web` | `ios` | `android` | `adaptive`
- **Stack:** (greenfield only)
- **Users:** Specific audience, roles, frequency, technical/domain fluency
- **Product Purpose:** Core problem solved and primary job-to-be-done
- **Positioning:** What is true here that a competitor could not truthfully copy-paste
- **Operating Context:** Real physical scene, ambient light, devices, adjacent tools/rituals
- **Capabilities & Constraints:** Binding technical, legal, performance, localization, or data limits
- **Brand Commitments:** Only truly binding non-negotiable brand assets/rules
- **Evidence on Hand:** Real copy, data, imagery, and explicit absences
- **Product Principles:** 3–5 durable strategic (non-visual) product principles
- **Accessibility & Inclusion:** Target conformance level (e.g., WCAG AA), RTL/i18n needs, keyboard/assistive constraints

---

## 2. Surface Brief — Route / Feature Direction Contract

Store page-specific decisions in a short surface brief (e.g., `artifacts/briefs/<slug>.md`) *before* building. Never copy contract prose into shipped HTML, JSX, comments, `data-*` attributes, or metadata.

Include six crisp blocks (~150 words total):
1. **THESIS:** The single interaction + visual idea this surface owns, and the category default it refuses.
2. **INTERACTION & DATA SHAPE:** Visitor mode (`Persuade|Operate|Read|Experience`), destination & click-budget route, recurring data shapes/components, and critical states.
3. **OWN-WORLD:** Palette strategy, typographic voices, surface/depth grammar, and psychological signals — specific enough to recognize with all copy stripped.
4. **STORY:** What the visitor understands, believes, and does.
5. **FIRST VIEWPORT:** Exact composition, spatial scale, and working primary action visible above the fold.
6. **SIGNATURE & FINISH:** The one signature interaction/motion moment, plus the exit gate (`design-verify` desktop+mobile pass, fresh-context finish review, compiled `design-blueprint` dimensional drawing, and post-hoc `DESIGN.md` if system changed).

---

## 3. `DESIGN.md` — Post-Hoc Visual System Ground Truth

Write or update `DESIGN.md` **after** the build ships, derived from actual implemented code and verified tokens — never defend a speculative pre-build rulebook against shipped reality.

### Guardrails
- **Ask before overwriting** an existing `DESIGN.md`: show the current file and ask the user whether to **refresh**, **merge**, or **overwrite**. Ordinary local extensions preserve the incumbent `DESIGN.md` and report pre-existing drift without silently rewriting it.
- **Never canonize defects:** Never document a craft-floor violation (kickers, ghost cards, glyph icons, hard offset shadows outside neobrutalism, system display faces) into `DESIGN.md` just because it appeared once. List uncanonized defects separately for cleanup.
- **Never ban native devices:** Never write rules forbidding techniques the committed visual world intentionally uses.
- **Reused tokens only:** One-off local values stay local and never pollute `DESIGN.md`.

### Dual-Layer Structure
1. **Normative YAML Frontmatter** (machine-readable primitives: `name`, `description`, `colors`, `typography`, `rounded`, `spacing`, `components` — max 8 sub-props per component: `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`; variants as sibling keys like `button-primary-hover`). Preserve canonical color syntax (OKLCH/hex).
2. **8 Canonical Sections (in exact order; omit unused):**
   1. `Overview` (Creative North Star metaphor, visual personality, anti-references)
   2. `Colors` (grouped by functional role: Primary / Secondary / Neutral / Semantic; descriptive names + WHERE/WHY each is used)
   3. `Typography` (display, body, mono roles, scale, line-height, measure, optical rules)
   4. `Layout` (grid, spacing scale, cadence, responsive strategy)
   5. `Elevation & Depth` (surface tiers, shadow/border philosophy, dark-mode layering)
   6. `Shapes` (radii, concentric formulas, grouping devices like segmented controls)
   7. `Components` (key composable primitives + slot anatomy + interactive states, cross-referencing compiled `artifacts/blueprints/*.html` dimensional drawings!)
   8. `Do's and Don'ts`
- **Write with Named Rules:** Embed 1–3 memorable **Named Rules** per section (`**The Flat-By-Default Rule.** Cards carry a 1px hairline border; shadows are reserved strictly for floating overlays.`). Named rules stick far better for both humans and coding agents than generic bullet lists.
- **Optional Sidecar (`artifacts/design.json`):** Store structured OKLCH tonal ramps (8 steps, ~15%–95% L with reduced chroma at extremes), shadow/motion/breakpoint tokens, and self-contained component HTML/CSS reference snippets when machine consumption is helpful.

---

## 4. Incremental System Extraction (The Rule of 3+)

Extract tokens, components, typography presets, or motion patterns into the shared design system **only when used 3+ times with the same semantic intent**:
1. Inspect existing design-system conventions, folder structure, and token naming.
2. Audit duplicates across routes — keep elements separate if they merely *look* alike today but carry different semantic intent.
3. Design a clean, composable API (slots + purposeful variants, never 20-flag god-components) with accessibility baked in (ARIA, keyboard nav, focus management, disabled/error states).
4. Migrate all 3+ call sites, delete dead code, compile an Apple-style dimensional blueprint (`design-blueprint`), and update `DESIGN.md`.
