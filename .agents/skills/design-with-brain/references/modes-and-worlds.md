# Visitor Modes, Visual Worlds & Comp-Led Craft

## 1. Visual Authority (Decide What Is Already True)

Before inventing a visual direction, inspect existing code, tokens, assets, and `DESIGN.md`:
- **Established world:** Inherit it. Missing `DESIGN.md` does not erase a coherent identity already in code — document it instead of replacing it.
- **Local extension:** A new section, modal, or component inside an existing surface inherits that surface completely. Never run a visual-world ideation round for a local addition.
- **Incomplete brand:** Keep confirmed brand assets/tokens and expand only the missing visual grammar with the user.
- **Redesign:** Keep product truth, content, functional wiring, accessibility, and binding brand commitments, but treat the old aesthetic as anti-reference. Replace the visual world cleanly — never split the difference into timid polish on the discarded look.
- **Greenfield:** Derive a fresh visual world grounded in the product's mechanism and audience.

---

## 2. Visitor Modes & Expression Boundaries

Choose mode per **surface**, not per company.

| Dimension | Persuade & Experience | Operate (Apps / Dashboards / Tools) | Read (Docs / Guides / Editorial) |
|---|---|---|---|
| **Primary job** | *Persuade:* Visitor understands, trusts, and acts. *Experience:* Visitor enters the artifact itself. | Visitor completes tasks accurately and repeatedly. | Visitor finds, comprehends, and retains information. |
| **World's reach** | Owns and structures the whole page; material covers ground and primary regions. | **4 levers only:** Typography, Palette, Density, and *one* Signature Move. Never reinvent navigation or control semantics. | Owns the **frame** (masthead, rail, ground, openers, tables/code); serves a calm, uninterrupted reading column. |
| **First viewport** | Working primary action + concrete proof (or the artifact itself on Experience). Never a decorative poster with no real UI. | Working product shell first: nav, workspace, primary data with real states (alert/degraded/empty), plus the signature move. | Document orientation first: breadcrumb/nav location, clear title + opening answering the reader's question, calm column, visible wayfinding (TOC/prev-next). |
| **Typography** | Expressive display face + refined body pair; bold scale contrast (`3–4×` headline-to-body ratio). | 1 well-tuned sans family often suffices; fixed `rem` scale (`1.125–1.2` ratio); tabular numerals (`font-variant-numeric: tabular-nums`) for data. | Reading-grade serif or humanist sans at `16px+`, `60–75ch` measure; monospace strictly for code, parameters, and technical tokens. |
| **Color** | Permission for `Committed` (30–60% saturated field), `Full palette`, or `Drenched` surfaces. | `Restrained` floor (tinted neutrals + dedicated sidebar/panel neutral + disciplined accent + semantic states). | Calm low-fatigue ground + high-contrast ink; accent reserved for wayfinding, active TOC, and callout semantics. |
| **Motion** | One orchestrated focal entrance + purposeful scroll/hover moments. | Zero page-load choreography; `150–250ms` tactile state feedback and continuity transitions only. | Minimal, crisp state/disclosure motion; zero distraction while reading. |
| **Classic failure** | Painted poster without working UI, or generic split-hero + 3-card template wearing world colors as stickers. | "Product slop": cockpit/terminal costumes, display fonts in form labels, invented mystery controls, or flat grey + 1 accent pretending to be minimalism. | Indistinguishable generic docs when logo is covered, OR noisy visual world bleeding into the prose column. |

### Operate-Specific Structural Rules
- Support all 7 interactive states (`default`, `hover`, `focus`, `active`, `disabled`, `loading`, `error`).
- Prefer skeletons matching real layout geometry over centered spinners.
- Overlays (menus, tooltips, popovers, dialogs) must escape clipping containers via `<dialog>`, Popover API, `position: fixed`, or portals so `overflow: hidden/auto` ancestors never slice them.
- Moving KPIs show recent trend/context rather than isolated big numbers.

---

## 3. Anti-Rut Visual World Derivation

AI-generated interfaces converge relentlessly on four clichés:
1. Warm cream paper ground + high-contrast serif display + terracotta/signal-red accent.
2. Near-black slate + neon cyan/purple accent + glowing borders.
3. Broadsheet hairlines + italic display serif + tiny tracked mono eyebrows.
4. Flat saturated ink + hard black offset boxes (`4px 4px 0`) + condensed display type.

Any of these is valid *only* when explicitly pinned by the user's brief. When the aesthetic axis is open, use this process to break convergence:

### Step A: Define the Frame & Quarantine the Rut
1. Write 1 sentence for the product's unique mechanism, 1 sentence for the audience's physical scene (who, where, ambient light — let this decide light vs dark, never category habit), and what the first viewport must prove.
2. Name and quarantine:
   - **(a) Category default** (what every competitor ships)
   - **(b) Predictable opposite** (the knee-jerk reaction to it)
   - **(c) Literal pun** on the product name or brief metaphor (at most 1 candidate may touch this)

### Step B: Derive 5–7 Concrete Cultural/Material Candidates
Ask: *"What would this look like as a physical object?"* and *"What did its world look like before the web?"*
- Draw from real graphic traditions, printed artifacts, signage, architecture, bookbinding, field guides, timetables, textile/packaging craft, industrial enclosures, studio photography, or editorial publications the audience recognizes intuitively.
- **Diversity gate:** Candidates must span **≥3 distinct material families** (print/editorial, tactile industrial, architectural spatial, photographic/cinematic, data-tabular, etc.).
- **Anti-tool-costume rule:** On `Operate` and `Read` surfaces, never dress the UI up as a physical instrument the user operates (fake oscilloscopes, cockpit switches, faux CRT terminals).
- **Color strategy first:** Commit to `Restrained`, `Committed`, `Full palette`, or `Drenched` before picking hex/OKLCH values.
- **Typography with POV:** On `Persuade`/`Experience`, avoid training-data defaults (`Inter`, `Roboto`, `Arial`, `Space Grotesk`, `Space Mono`, `Fraunces`, `Playfair Display`, `Cormorant`, `Lora`, `Crimson`, `Newsreader`, `Syne`, `IBM Plex`, `DM Sans/Serif`, `Outfit`, `Plus Jakarta Sans`, `Instrument Sans/Serif`, `Geist`, `Mona Sans`, `Recoleta`) unless explicitly pinned or justified by a need no other face satisfies.

### Step C: Challenger Fusion & Discipline Donations
Test at least one unexpected external referent ("challenger") fused onto the real product facts (product clarity always wins conflicts):
- Evaluate candidates on **Audience Identification** and **Product Clarity**.
- Even when a bold challenger loses, extract its **Discipline Donation** — the structural rigor it had that your lead lacked (e.g., total palette commitment, fearless typographic scale, zero-card structural honesty) — and elevate the lead direction without copying superficial motifs ("transfer discipline, never clothes").

### Step D: Equal-Fidelity Decision Presentation
Present 2–4 genuinely distinct directions in `design-studio` (interactive HTML previews and/or AI-generated comps — never mix a lush rendered image against a plain text card):
- Every option carries equal anatomy: **Thesis**, **Interaction Shape**, **Palette & Materials**, **First Viewport**, **Signature Interaction**, **Data/Component Impact**, and **Honest Risk**.
- Include a **Top Grounded Pick** alongside bolder directions so familiar & effective remains an honest choice.
- Optionally include one quiet **Category Canon** fallback (playing the industry standard straight at high craft) without letting it dilute the bold options.

---

## 4. Visual Exploration & Comp-Led Discipline

When presenting visual explorations to the user, follow the dual-tool principle:
- **Code prototypes (`design-studio` `previewHtml`):** Best for proving Pillar 1 (workflow shape, navigation, interactive toggles/tabs/forms, responsive reflow, exact typography and spacing).
- **AI image generation comps:** Best for exploring bold composition, art direction, atmosphere, photography, and bespoke visual plates on `Persuade` and `Experience` surfaces.
- **Both together (preferred when available):** Show interactive wire/code structure alongside visual mood/hero comps in the same Design Studio deck so the user validates *interaction shape* and *visual direction* together!

### Prompting & Self-Checking AI Comps
- Generate 3 genuinely distinct compositions (never feed Comp 1 as an image reference into Comps 2 & 3 — vary from words so layouts don't collapse into one).
- Match target aspect ratio: portrait for mobile/native, landscape for desktop web.
- Keep prompts tight (150–300 words): surface type + real product name (edge-to-edge, no browser/device frame or desk mockup), visitor job + real domain content/numbers, structural reading order, 1-line frame/nav note, and 2–4 sentences of concrete visual law.
- **4 Self-Checks before showing a comp:**
  1. *Not a poster:* Contains real, usable UI structure — not a photo with text pasted on.
  2. *Subject present:* The actual product/content is visibly demonstrated.
  3. *Mode legible:* You can tell `Persuade` vs `Operate` vs `Read` vs `Experience` without a caption.
  4. *Depth over noise:* One dominant move + calm supporting material at readable sizes.

### Comp-as-Measured-Contract (When Building from an Approved Comp)
Never let code quietly flatten an approved visual comp:
1. **Map every salient region** and assign medium truthfully:
   - *Raster (`plate` / `image` / `texture`):* Figures, products, machinery, perspective/shaded illustrations, woven paper/cloth/grain textures. **Never** approximate painted or organic artwork with oversized inline SVG (`≥200×200px` multi-shape assemblies), CSS gradients, or many-vertex `clip-path` polygons.
   - *Semantic code (`text` / `control` / `chrome` / `chart`):* Real typography, interactive controls, flat geometry, runtime charts, crisp small icons (`<64px`).
2. **Split by independent variation:** Separate swappable content (photos/product shots), moving/interactive parts, and structural frames (e.g., transparent frame overlay + swappable inner photo).
3. **Produce clean plates before page code:** Never ship a raw crop of the comp; regenerate plates at `≥1.5×` target size with UI text/shadows/radii removed (CSS draws chrome; transparent PNGs verified on both light and dark grounds). Store prompt/origin provenance beside each asset (`<asset>.meta.json`) and delete orphaned assets immediately.
4. **Build Hero-First:** Place plates and measure typography/cap-height/fold at desktop width (`1280–1440px`) and verify hero fidelity before building below-the-fold sections.
5. **Failure vocabulary:** Distinguish `missing` (add), `contradicted` (re-derive structure/medium), `drift` (tune size/spacing/color numerically), and `displaced` (pushed below fold — shrink what sits above it).
