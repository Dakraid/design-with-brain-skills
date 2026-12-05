# Craft Floor & Anti-Slop Ban List

Read this immediately before writing or editing UI code. A user-pinned brief overrides stylistic defaults below, **except** explicit accessibility/usability floors and structural bans. Apply silently — never announce this checklist to the user.

---

## 1. Non-Negotiable Quality Floor (Verify on Rendered Output)

Verify all items together in batched browser/simulator passes (`design-verify`), not on assumptions from source code:

- **Contrast:** Rendered text `≥4.5:1` (normal/placeholder), `≥3:1` (large text `≥24px` or `≥18.66px` bold, icons, control borders, focus rings). Never place neutral gray text on colored surfaces — tint from the surface or foreground hue.
- **Typography:** Ordinary web body floor `16px / 1rem` (also prevents iOS Safari input auto-zoom); functional UI text never `<11px`; legal fine print never `<10px`; prose measure `45–75ch`; wrapped prose line-height `≥1.3×`; max heading-to-body ratio clearly stepped (`≥1.25×` per adjacent level); display tracking stops at `-0.04em` (never `< -0.07em`); `text-wrap: balance` on headings, `text-wrap: pretty` on body copy; `font-variant-numeric: tabular-nums` on numbers, counters, prices, and tables.
- **Spacing & Rhythm:** More space *above* a heading than *below* it (`above ≥ 1.25× below` so headings bind to their own section). Vary spacing deliberately (tight within groups, generous between sections) rather than repeating one uniform padding everywhere. Bordered/filled containers maintain `≥8px` text inset; body prose keeps `≥16px` desktop / `≥12px` mobile margin from viewport edges.
- **Depth:** Shadows carry real directional offset + soft blur matching one light source. Declare elevation once per layer (border OR shadow OR tonal step — never hairline border + huge diffuse shadow "ghost cards"). Card corner radii stay modest (`8–16px`) with concentric inner radii (`R_inner = R_outer - border - inset`); pills (`999px`) belong to compact controls and tags.
- **Motion:** Content is visible in its default CSS state (never stuck at `opacity: 0` if JS fails or hasn't intersected). Natural deceleration (`cubic-bezier(0.16, 1, 0.3, 1)`), exits faster than entrances, hover lifts animate a child surface rather than shifting the hovered hit-target, and `prefers-reduced-motion` removes spatial travel while preserving state confirmation.
- **Interactive States & Ergonomics:** Every control handles `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`, and `empty`. Touch targets `≥44×44px` on web/iOS (`≥48×48dp` on Android), or WCAG 2.5.8 AA `≥24×24px` minimum with spacing clearance. Flex/grid children carry `min-width: 0` where text may truncate or wrap.
- **Browser Surfaces (The Craft Tell):** Style the surfaces browsers paint by default — `::selection`, `caret-color`, `:focus-visible` ring, `text-underline-offset`, custom scrollbar styling where appropriate, and `tabular-nums`. Unstyled browser defaults betray assembled templates immediately.
- **Copy & Truth:** Controls name specific verb + object (`Save invoice`, `Delete project`) — never `OK`, `Submit`, `Yes`, `No`. Errors state (1) what failed, (2) why if useful, and (3) how to recover. Real product language only; synthetic demo data clearly labeled wherever a visitor could mistake it for factual proof.
- **Zero Runtime Failures:** Zero uncaught JS exceptions, zero broken images (`naturalWidth === 0`), zero unintended horizontal viewport overflow, zero clipped popovers inside `overflow: hidden`, zero text occlusion/overlap.

---

## 2. Anti-Slop Refuse List

Unless explicitly requested by the user's brief, **refuse** these lazy defaults and AI tells. Recognizing one means rethinking the element structurally, not softening it.

### Page Scaffold Tells
- **Kicker / eyebrow labels above headings** (hard ban — no brief earns it back): tiny uppercase tracked tags or pill chips perched above headings. Delete the kicker and let the heading carry its own weight. (Exceptions: real document numbering like `Section 2`, `Step 1`, dates/bylines, breadcrumbs, form labels.)
- **Card-grid monoculture:** Repeating identical icon + heading + paragraph cards as the default page structure. Use whitespace, typography, tables, splits, or editorial lists instead.
- **Nested cards:** A bordered/shadowed card placed inside another bordered/shadowed card. Always wrong.
- **Hero-metric template:** Big vanity number + tiny label + decorative sparkline standing in for real product evidence.
- **Decorative section numbers (`01 / 02 / 03`)** when sequence carries no actual meaning for the reader.
- **Unnecessary modals** for tasks that need neither interruption nor protected focus.
- **Lopsided first-viewport columns:** One column running `>1.4×` viewport height while its sibling column finishes above the fold.

### Surface & Visual Tells
- **Side-tab accent bars** down the left/right edge of a rounded box (border-left, inset shadow, or stripe pseudo-element). Use a full border, subtle tint, or leading icon/label instead.
- **Thick top/bottom accent borders (`≥3px`)** on rounded boxes.
- **Gradient text** (`background-clip: text` gradients). Create emphasis through scale, weight, and placement.
- **Decorative glassmorphism & neon glows:** Zero-offset colored shadows, dark-mode neon halos, large low-alpha radial spotlight blobs behind text, or `backdrop-filter` blur used as decoration rather than a grounded overlay layer.
- **Hard offset shadows (`4px 4px 0`)** outside a genuinely committed neobrutalist visual world.
- **Monospace as a "tech" costume:** Reserve monospace for actual code, measurements, IDs, or tabular tokens — not marketing headings or body copy.
- **System display faces** (`Arial Black`, `Impact`, bare system-ui) as the expressive display voice of a Persuade/Experience page.
- **Unicode symbols or emoji standing in for an icon system.** Use a real icon set (or authored SVGs) with one consistent stroke weight, grid, and optical alignment.
- **Faked illustration in code:** Oversized multi-shape inline SVGs (`≥200×200px` with many primitives/fills), `feTurbulence` fake grain, or many-vertex `clip-path` polygons faking organic cutouts. Use real photography, generated raster plates, crisp intentional geometry, or omit.
- **Decorative CSS tiling crutches:** `repeating-linear-gradient` stripes or two-axis 1px grid overlays without a real canvas, blueprint, or chart underneath.
- **AI default palettes:** Purple/violet/indigo gradients on white, cyan-on-near-black glow themes, or unprompted warm cream + italic serif + terracotta monoculture.
- **Autonomous visual noise:** Infinite auto-scrolling marquees, decorative pulsing "live" status dots, fake blinking terminal cursors on non-editable headings, and reflex bounce/elastic animations.

### Copy & Slop-Voice Tells
- **Marketing buzzwords:** Never write `streamline your`, `empower your`, `supercharge your`, `unleash the power`, `leverage the power`, `built for the modern`, `trusted by leading`, `best-in-class`, `industry-leading`, `world-class`, `enterprise-grade`, `next-generation`, `cutting-edge`, `transform your business`, `revolutionize`, `game-changer`, `mission-critical`, `future-proof`, `seamless experience`, `drive engagement/growth/results`, `harness the power`, or `"<X> theater"`.
- **Aphoristic AI cadence:** Repeating `"Not a(n) X. Y."` or `"X. Just Y."` punchline pairs (`≥3` times on a page) or em-dash saturation (`≥1` per 500 characters).
- **Repeated literal filler:** Duplicating the exact same text across 3+ distinct slots inside one container.
