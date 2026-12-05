---
name: design-with-brain
description: Principled UI, UX, and frontend design suite evolving Impeccable and Vercel's frontend-design around three pillars (interaction and workflow shape, psychological and communicative aesthetics, and system/data-shape architecture). Use when designing, shaping, building, redesigning, refining, or systematizing any web, desktop, or native iOS/Android interface. Combines visual exploration (Design Studio MCP + AI image generation), anti-slop craft, thorough browser verification, and Apple-style dimensional drawing blueprints.
license: MIT
---

# Design With Brain

Design interfaces that earn their place: clear workflows first, communicative aesthetics second, composable system architecture underneath, verified in a real renderer, and compiled into Apple-style dimensional drawings.

## The Three Pillars

Every design decision passes through these three lenses in order. Never start with CSS, palettes, or decoration before resolving Pillar 1. See [references/pillars.md](references/pillars.md) for the complete framework.

1. **Interaction & Workflow Shape (Destination & Route).** A UI is not a poster; it encapsulates a workflow composed of smaller interactions. Know the user's destination and route the fastest, calmest path to it. Every extra click, nested menu, or hidden accordion taxes frequent tasks; dumping every control at once floods working memory (Cowan's ≤4-item rule). Balance speed, clarity, and progressive disclosure deliberately.
2. **Psychological & Communicative Aesthetics ("Pretty, Never Arbitrary").** Too little craft feels barbaric and clunky; too much overstimulates and irritates. Color, shape, motion, and depth are communication channels, not mere taste:
   - *Color* guides emotion and priority (affirming, alerting, calm, focused) while remaining accessible to color-vision deficiencies (never color alone).
   - *Shape & Grouping* encode structural relationships (e.g., segmented controls signal mutual exclusivity inside one shared group; proximity groups before borders do).
   - *Motion* gives physical weight and continuity to clicks and state transitions without blocking the user.
   - *Depth & Shadow* establish spatial layering and elevation hierarchy rather than decorative glow.
3. **System, Context & Data-Shape Architecture.** A design lives inside a surrounding product and codebase. Match its context so nothing sticks out like a rusty nail, and model components around recurring *data shapes* (e.g., `media + title + subtitle + meta` becomes one composable primitive). Avoid monolithic god-components and one-off islands alike; promote patterns to shared system primitives once they repeat 3+ times with the same intent.

## Visitor Modes

Choose the mode from the **requested surface**, not the company or product. A developer tool's landing page is `Persuade`; a fashion house's documentation is `Read`. Full rules live in [references/modes-and-worlds.md](references/modes-and-worlds.md).

| Mode | Visitor's Success | World's Reach |
|---|---|---|
| **Persuade** | Decides and acts (landing pages, pricing, launches) | Owns and structures the page; real proof + working primary action in first viewport. |
| **Operate** | Completes a task (apps, dashboards, editors, settings) | Type, palette, density, and *one* signature move only — never reinvent standard nav or controls. |
| **Read** | Understands deeply (docs, articles, guides, changelogs) | Owns the frame (masthead, rail, openers, tables/code); serves a calm 60–75ch reading column. |
| **Experience** | Enters the work itself (portfolios, galleries, showcases) | The artifact leads from pixel one; interface chrome recedes. |

On native `ios`, `android`, or `adaptive` platforms, HIG and Material Design 3 govern structure, navigation, and gestures across all modes; read [references/native-platforms.md](references/native-platforms.md).

## End-to-End Lifecycle

Follow this loop proportionally to scope. A small local refinement skips world ideation; a new surface or redesign runs the full loop.

### 1. Ground in Reality
- Inspect existing code, tokens, components, and visual truth (`PRODUCT.md`, `DESIGN.md`, sibling screens, live screenshots).
- Missing `DESIGN.md` does **not** mean greenfield — coherent incumbent code is visual authority.
- **Refinement preserves; redesign replaces.** Never polish a look the user asked to replace, and never smuggle a redesign into a narrow refinement.
- If `PRODUCT.md` is missing on a new surface or redesign, capture durable product truth (users, job, mechanism, constraints, real evidence vs labeled demo data) per [references/product-and-system.md](references/product-and-system.md).

### 2. Shape the Interaction & Data Model (Pillars 1 & 3)
- Ask 2–3 high-leverage clarifying questions only for unresolved gaps (use `design-studio` interview mode when 3+ decisions are open).
- Map the workflow before sketching chrome: entry state, primary destination, click/step budget, frequency of each action, progressive disclosure boundaries, and every real state (`default`, `hover`, `focus`, `active`, `disabled`, `loading`, `empty`, `error`, overflow/extreme content).
- Identify recurring data shapes and reusable components before creating new one-off markup.

### 3. Derive the Visual Direction (Pillar 2)
- Read [references/modes-and-worlds.md](references/modes-and-worlds.md).
- **Brief wins:** honor user-pinned palettes, fonts, materials, or eras explicitly.
- **Break the rut:** quarantine the category default, its obvious opposite, and literal clichés. Derive distinct visual directions grounded in real cultural/material referents, varied color strategies (`Restrained`, `Committed`, `Full palette`, `Drenched`), and intentional typography — never converging on AI defaults (purple gradients, cream+serif monoculture, neon-on-black, Inter/Space Grotesk autopilot).
- State the physical use scene (who, where, ambient light) before picking light vs dark.

### 4. Explore Visually with the User
- Give the user real visual options before committing to full implementation whenever layout, direction, or workflow shape is materially open.
- Invoke the `design-studio` skill to present 2–4 genuinely distinct alternatives (not palette swaps) as interactive live HTML prototypes AND/OR AI-generated visual comps.
- **Use both when both are available:** interactive code prototypes verify interaction shape, responsive flow, and state transitions; AI image generation explores bold composition, atmosphere, and bespoke visual plates. If Design Studio MCP is unavailable, fall back cleanly to platform Artifacts, Figma, or a local HTML deck opened in the browser.
- Record the locked direction contract (Thesis, Own-World, Story, First Viewport, Signature Interaction, Data Shapes) in a surface brief before building. Never leak contract notes into production DOM or comments.

### 5. Build with Full Commitment
- **Mandatory pre-edit gate:** read [references/craft-floor.md](references/craft-floor.md) immediately before writing or editing UI code.
- **Comp-led builds:** map comp regions truthfully (raster plates for figures/illustrations/textures; semantic code for text/controls/data), produce clean high-res assets first (never ship comp crops or oversized SVG approximations), verify hero/first-viewport fidelity before building below the fold.
- **Code-led builds:** commit every atom (nav, buttons, inputs, focus rings, scrollbars, text selection, tabular numerals) to the chosen grammar; prove the mechanism in the first viewport; label synthetic demo data honestly.

### 6. Verify Visually, Interactively & Critically
- Invoke `design-verify` on the running build across **both desktop (1440px) and mobile (390px)** viewports plus every interactive state using Chrome DevTools MCP, Playwright, or Puppeteer. Check overflows, text clipping, element occlusion/overlaps, layering/z-index traps, unreadable/low-contrast text, dynamic layout shifts (CLS), visual & technical hierarchy, touch targets, and wiring regressions.
- Invoke `design-critique` for fresh-context Finish Review (and Motion Review when animated) or full Dual-Assessment UX critique before shipping. Fix material defects in batches and re-verify once.

### 7. Compile the Blueprint & System Docs
- **Compiled Dimensional Blueprint:** invoke `design-blueprint` to document each finished component or surface as an Apple-style dimensional drawing (`artifacts/blueprints/<slug>-sheet.html`) — variable-coded spacing/radii/heights/envelopes, optional flat palette colors assigned to component color variables (`C#` + color-scheme legend), slot architecture without copy, exploded layer stack, state/breakpoint strips, and variable tables (plus optional ~10 s pen-drawn motion film when requested).
- **Post-hoc `DESIGN.md`:** for new worlds or approved system changes, record `DESIGN.md` (and optional `design.json` sidecar) *after* the build from shipped truth per [references/product-and-system.md](references/product-and-system.md). Never canonize craft-floor violations into the design system.

## Specialized Craft Routing

When the user asks for a focused refinement, audit, or enhancement, load the matching reference directly:

| Intent / Request | Reference |
|---|---|
| Deep Pillars 1–3 rationale (workflow, psychology, data shapes) | [references/pillars.md](references/pillars.md) |
| Visitor modes, anti-rut ideation, comp-led plates & region maps | [references/modes-and-worlds.md](references/modes-and-worlds.md) |
| Pre-edit quality floor, mechanical checks, and anti-slop bans | [references/craft-floor.md](references/craft-floor.md) |
| Typography, color, layout, motion, copy, delight, distill, bolder/quieter, harden, onboard, adapt, optimize, overdrive, polish | [references/playbooks.md](references/playbooks.md) |
| Native iOS (HIG) & Android (Material 3) design and verification | [references/native-platforms.md](references/native-platforms.md) |
| `PRODUCT.md`, surface briefs, `DESIGN.md`, Rule-of-3+ extraction | [references/product-and-system.md](references/product-and-system.md) |
| Visual decks, mockups, interviews, Design Studio MCP | `design-studio` skill |
| Apple-style dimensional drawings (flat palette or monochrome) & motion films | `design-blueprint` skill |
| Unanchored UX critique, heuristics, personas, finish/motion review | `design-critique` skill |
| Automated + visual desktop/mobile verification & wiring guard | `design-verify` skill |
| Tooling check, MCP wiring for all harnesses, project setup | `design-setup` skill |
