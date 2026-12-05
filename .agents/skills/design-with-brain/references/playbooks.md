# Focused Craft & Refinement Playbooks

Before executing any refinement playbook, write a 2–3 line thesis stating **what single job this pass owns** and confirm whether you are **preserving the incumbent visual world** (default) or explicitly replacing it (routes to full visual-world derivation). Never smuggle a redesign into a refinement pass.

---

## 1. Typography (`typeset`)
- **Scale & measure:** `16px / 1rem` web body floor; `45–75ch` prose measure (narrower lines allow tighter leading; wider lines demand taller leading); clearly stepped scale (`≥1.25×` between adjacent roles); `tabular-nums` on tables, KPIs, prices, and timestamps.
- **Dark-mode perceptual compensation:** Light text on dark grounds blooms optically — compensate on all three axes: slightly taller `line-height`, a touch more `letter-spacing`, and +1 weight step if strokes thin out.
- **Paragraph rhythm:** Pick *either* vertical spacing *or* first-line indent — never both.
- **Line wrapping:** `text-wrap: balance` on headings and short centered text; `text-wrap: pretty` on body copy to prevent single-word orphans; verify manual `<br>` breaks across breakpoints.
- **Optical alignment:** When using `text-box: trim-both cap alphabetic`, apply it to an inner `<span style="display:block">`, never directly on an `inline-flex` button. Match webfont fallbacks with `size-adjust = webCapHeight / fallbackCapHeight`.

## 2. Color (`colorize`)
- **Design by role, not swatches:** Canvas ground, secondary surface (sidebar/toolbar/well), elevated surface, primary/secondary/muted ink, primary action, focus ring, selection tint, border/hairline, semantic states (`success`, `warning`, `error`, `info`), and categorical/sequential data scales.
- **OKLCH for new palettes:** Vary perceptual lightness cleanly and **reduce chroma near white and black** so light tints and dark surfaces stay calm rather than neon-muddy.
- **Concentration over confetti:** Let the strongest hue own one intentional region or functional role; never spend primary-action color on decorative badges.
- **Never gray on color:** Derive secondary text on tinted or saturated surfaces from the surface's own hue or foreground ink. Prefer opaque semantic colors over stacked translucent overlays.
- **Dark mode:** Compose surface steps and contrast deliberately — never invert light mode mechanically.
- **Accessibility:** Computed WCAG AA (`4.5:1` text, `3:1` large text & UI controls) plus non-color cues (icon/shape/label) for every state.

## 3. Layout & Rhythm (`layout`)
- **Squint test:** Blur the rendered screen — primary focal point, secondary structure, and primary action must read in exact intended order.
- **Proximity before containers:** Group related items with tight internal spacing and generous external separation before reaching for boxes, borders, or cards.
- **Spacing scale:** 4px base grid (captures 4/8/12/16/20/24/32/48/64 steps an 8-only scale misses); prefer `gap` over child margin hacks; contrast tight intervals with generous breathing room so spacing isn't monotonous.
- **Heading rhythm:** Always give headings more space above than below (`above ≥ 1.25× below`) so every heading binds unmistakably to its own content.
- **Structural responsiveness:** Reorder, collapse, or reflow by task priority; keep DOM and keyboard focus order aligned with visual order; keep container-query-aware modules portable.

## 4. Motion (`animate`)
Write a 4-part **Motion Thesis** first: (1) Focal Moment, (2) Continuity, (3) Feedback, (4) Budget.
- **Choose material by meaning:** Continuity → View Transitions / FLIP / shared-element morph; focus/depth → bounded blur/backdrop/shadow; reveal → clip-path/mask/occlusion; feedback → crispest unmistakable state delta.
- **Timing table:**
  - `100–150ms`: immediate tactile feedback (press, toggle, checkbox, selection)
  - `150–300ms`: routine state changes (tabs, menus, tooltips, accordion expand)
  - `300–500ms`: layout/overlay/view transitions (drawers, modals, route morphs)
  - `500–800ms`: single authored focal entrance (`Persuade`/`Experience` only; zero page-load theater on `Operate`)
- **Physics:** Natural deceleration (`cubic-bezier(0.16, 1, 0.3, 1)`), **exits faster than entrances**, cap total sibling stagger, never use reflex bounce/elastic.
- **Hover anti-flicker:** Never translate the hovered hit-target itself (causes cursor-edge jitter); transform an inner child surface (`.card:hover .card-surface { transform: translateY(-2px) }`). Add `transition-delay` on `:hover` only for optional hover previews so mouse-out is instant.
- **Runtime & a11y:** Default CSS state is visible (`opacity: 1`). Never animate layout geometry (`width/height/top/left/margin`) casually. Apply `will-change` only during active motion and pause offscreen loops. Under `prefers-reduced-motion: reduce`, remove or shrink *spatial* travel while preserving opacity, color, and state confirmation (never nuke transitions blindly to `0.01ms` if it hides feedback).

## 5. UX Copy (`clarify`)
Audit the entire user path, not isolated strings. Order every message: (1) single fact needed now, (2) next action, (3) context that changes the decision, (4) calm tone. Say each idea once.
- **Actions:** Specific verb + object (`Export CSV`, `Archive workspace`) — never `Submit`, `OK`, `Yes`, `No`. Destructive actions name object + consequence (`Delete 4 invoices permanently`); prefer Undo over nagging modals.
- **Forms:** Persistent visible labels (placeholders are format examples only); state format/eligibility rules *before* submission; inline non-blaming validation beside the field.
- **Errors:** State (1) what failed, (2) why (when helpful), (3) exact recovery action. Never leak raw error codes as primary text; never joke about money, deletion, privacy, or blocked work.
- **States:** Loading copy names the real operation (no fake progress bars); empty states distinguish first-use, user-cleared, no-results, filtered-out, no-permission, and failure; routine success stays brief.
- **Terminology & i18n:** Maintain one consistent noun per concept (no literary synonym cycling); write complete translatable sentences with reorderable placeholders (never string concatenation); match accessible names to visible labels.

## 6. Bolder vs. Quieter (`bolder` / `quieter`)
- **Bolder (Amplify bland design):**
  - Scope is sovereign: touch only the named target; turn the existing visual system's strongest devices up to full commitment before inventing new tokens.
  - **Commit, then clarify:** Make ONE decisive move completely, then quiet everything around it (making everything louder makes the page flatter).
  - **Skeleton test:** Strip all copy — if hierarchy, contrast, and structural framing don't already communicate purpose and importance, the boldness is just oversized text.
- **Quieter (Calm loud/overstimulating design):**
  - Subtlety requires precision; quiet ≠ lifeless grayscale.
  - Desaturate accents to 70–85%, let tinted neutrals hold 90% of the canvas, step heavy weights down (`900→600`, `700→500`), widen whitespace, thin or remove redundant borders, flatten stacked elevation, kill decorative glows/blurs, and halve motion distances (`40px → 12–18px`). Preserve clear hierarchy and affordances.

## 7. Distill (`distill`)
Ruthlessly eliminate every obstacle between the user and their single primary task across six axes:
1. **IA:** One primary action, progressive disclosure for secondary options, merge redundant controls, say each idea once.
2. **Visual:** 1–2 brand colors + neutrals + semantic states; 1–2 type families, 3–4 sizes, 2–3 weights; remove nested cards and unnecessary containers.
3. **Layout:** Prefer calm linear flow over fragmented multi-column grids; cut low-value sidebars; unify alignment axis.
4. **Interaction:** Fewer choices (Cowan ≤4), smart defaults, inline editing over modals, eliminate dead steps.
5. **Copy:** Active voice; cut filler, hedging, and redundant section intros.
6. **Code:** Delete dead CSS, flatten wrapper div trees, collapse bloated component variants.

## 8. Delight (`delight`)
Write a 1-sentence **Delight Thesis**: what the user feels and why it belongs uniquely to *this* product (if a competitor could copy it unchanged, it's generic whimsy).
- Reveal character through useful interaction, humane micro-copy, tactile physics, or thoughtful craft that **survives the 100th use**.
- Never block or slow a task, never fake computation/progress, never auto-play audio without opt-in, and never trivialize errors.

## 9. Harden (`harden`)
Stress-test every edge case before shipping:
- **Extreme content:** 0 items, 1 item, 1000+ items (virtualize), 100+ char unbroken names, single-char strings, multi-byte emoji, CJK, RTL, huge numbers.
- **Overflow armor:** `min-width: 0; min-height: 0` on flex/grid children; `overflow-wrap: break-word`; `-webkit-line-clamp` / single-line ellipsis where appropriate; `16px` minimum input font size on mobile (prevents iOS Safari focus zoom).
- **Internationalization (i18n) & RTL:**
  - Budget **30–40% text expansion** (never fixed-width buttons or labels).
  - Use CSS logical properties (`margin-inline-start`, `padding-inline`, `border-inline-end`); keep direction-agnostic centering (`left: 50%; transform: translateX(-50%)`) intact.
  - Preserve ZWNJ (`U+200C`) for Persian/Kurdish words; treat Persian/Arabic Yeh (`ی`/`ي`) and Kaf (`ک`/`ك`) equivalently in search/validation; format numbers/dates/plurals via `Intl.NumberFormat`, `Intl.DateTimeFormat`, and real pluralization rules.
- **Errors & concurrency:** Handle offline/slow/timeout with retry and explicit HTTP states (`400`, `401`, `403`, `404`, `429`, `500`); preserve user input on validation failure; isolate widget errors so one failure doesn't crash the screen; disable in-flight submits to stop double-submits; cancel stale requests with `AbortController`; debounce search (~300ms), throttle scroll (~100ms); clean up listeners/timers on unmount.
- **Interrupted gestures:** Handle `pointercancel`, `lostpointercapture`, multi-touch second-finger interference, release outside control, and window `blur` cleanly so drags never stick.

## 10. Onboard (`onboard`)
Optimize for **Time to First Value ("aha moment")**, teaching the 20% that unlocks 80% of value:
- **Show, don't lecture:** Teach inside the real workspace with working sample data/templates — never trap users in unskippable modal slideshows. Always skippable and replayable.
- **5-Part First-Use Empty State:** (1) What lives here, (2) Why it helps, (3) Primary CTA + sample/template starter, (4) Grounded visual cue, (5) Optional help link.
- **Tailor the 5 empty-state types:** First-use (full 5 parts), User-cleared (lightweight + easy create), No-results (suggest query tweak / clear filters), No-permissions (explain why + request path), Error (what happened + retry).
- **Guided tours:** Max 3–7 interactive steps focused on *workflow outcome* ("Create your first board"), not chrome narration ("This is the toolbar"). Namespace completion persistence by `userId` + `version` (`onboarding:v1:<userId>`).

## 11. Adapt — Web (`adapt`)
Rethink the experience for device, viewport, input modality, and posture — never just shrink desktop pixels:
- Mobile-first (`min-width`), content-driven breakpoints (`~640 / 768 / 1024px`) + Container Queries + fluid `clamp()` (where appropriate; fixed `rem` on dense `Operate` UIs).
- **Mobile:** Single column, thumb-zone primary actions, bottom sheets/nav, `44×44px` targets, `16px+` body/inputs, swipe + progressive disclosure (`<details>`), responsive tables→cards, `viewport-fit=cover` + `env(safe-area-inset-*)`.
- **Tablet:** 2-column / master-detail, orientation-adaptive, hybrid touch + pointer.
- **Desktop:** Capped `max-width` (don't stretch prose across ultrawides), persistent side nav, keyboard shortcuts, multi-select, denser upfront data.
- **Input queries:** Adapt with `@media (pointer: coarse)` and `@media (hover: none)` — never gate core functionality on hover.
- **Print & Email:** Print strips nav/chrome, sets clean page breaks, B&W-safe ink, expands hidden info; Email uses `≤600px` single-column inline styles with zero hover reliance.
- **Responsive media:** `srcset`/`sizes` for resolution switching, `<picture>` for art-direction crops; never hide heavy `<img>` with `display: none` expecting skipped download.

## 12. Optimize (`optimize`)
Measure before and after (Lighthouse, Chrome DevTools Performance trace, real throttling). Target Core Web Vitals without compromising accessibility:
- **LCP < 2.5s:** Right-sized AVIF/WebP hero media (`80–85%` quality, `srcset`), **never** `loading="lazy"` on above-the-fold LCP images, preload critical fonts/hero image, inline critical CSS.
- **INP < 200ms:** Break up long main-thread tasks, defer non-critical JS, offload heavy compute to Web Workers.
- **CLS < 0.1:** Explicit `width`/`height` or `aspect-ratio` on all media/embeds, never inject banners above already-rendered content without reserved space.
- **Rendering & fonts:** Batch DOM reads before writes (zero layout thrashing); use `content-visibility: auto`, CSS `contain`, and virtual lists for large datasets; ship WOFF2 + `font-display: swap|optional` + subsetting + minimal weights.

## 13. Overdrive (`overdrive`)
When a surface warrants an extraordinary, memorable technical leap — **always propose 2–3 concrete directions with feel + browser/perf trade-offs and get user approval before coding**:
- *Sensory (`Persuade`/`Experience`):* WebGL/WebGPU shaders (gated on adapter check + WebGL2/CSS fallback), scroll-linked timelines (`animation-timeline: scroll()`), authored SVG filter pipelines.
- *Fluidity (`Operate`):* View Transitions API morphs, `@starting-style` entry animations, spring-physics direct manipulation, virtualized 100k-row grids, optimistic streaming UI.
- *Speed:* Web Workers, `OffscreenCanvas`, WASM compute for zero-hesitation interaction.
- **Non-negotiable:** Progressive enhancement via `@supports`/feature detection, `≥60fps` (simplify below 50fps), lazy-init near viewport, pause offscreen, and pass the **Removal Test** (removing it diminishes real experience, not hollow spectacle).

## 14. Polish (`polish`)
Final quality pass before shipping. Never disguise a broken concept as polish — call it out honestly.
- **Classify every drift before fixing** (fix at the narrowest right level): (1) Missing reusable token, (2) One-off copy that should use a shared component, (3) Conceptual/IA mismatch with sibling screens, (4) Local implementation defect.
- **5-Step Triage Order:**
  1. Broken tasks, data loss, misleading state, keyboard/a11y blockers.
  2. Missing loading, empty, error, success, disabled, or permission states.
  3. Flow, hierarchy, responsive breakage, and design-system drift.
  4. Optical alignment, spacing cadence, icon consistency, motion seams, CLS.
  5. Clean source diff (remove debug logs, dead styles, duplicate helpers).
