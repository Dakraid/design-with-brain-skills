# The Three Pillars of Principled Design

Before choosing a font, hex value, or shadow, resolve how the interface works, what its visual signals communicate, and how its pieces fit the surrounding system.

---

## Pillar 1: Interaction & Workflow Shape (Destination & Route)

A user interface rarely exists merely to be admired. It encapsulates and abstracts a workflow or process composed of smaller interactions. Designing UI/UX means knowing the user's **destination**, identifying the **stops** along the way, and routing the **fastest, clearest, most comfortable path** that still delights the eye.

### 1.1 Map the Workflow Before Drawing Screens
Write down the workflow skeleton before laying out pixels:
- **Entry context:** Where is the user coming from? What do they already know or hold in memory?
- **Destination:** What concrete outcome marks the task complete?
- **Frequency & stakes:** Is this done 50 times a day (optimize for speed, zero ceremony, keyboard access) or once a quarter with high consequence (optimize for clarity, preview, undo/confirmation)?
- **Critical path vs secondary branches:** Which 20% of actions account for 80% of usage?

### 1.2 The Friction vs. Flood Balance
Every layout decision trades **interaction cost (clicks, navigation depth, recall)** against **cognitive load (visual density, scanning cost, intimidation)**:
- **Too hidden (high friction):** Burying frequent actions inside nested menus, hover-only reveals, multi-level accordions, or extra modal steps makes the UI feel slow and hostile.
- **Too exposed (information flood):** Putting every option, filter, metric, and edge-case control on screen simultaneously forces endless scrolling, crowds the eye, and intimidates first-time and returning users alike.

Apply concrete ergonomic budgets:
- **Cowan's Working Memory Rule (≤4 items):**
  - `≤4` items per visual group: comfortable, instant scan.
  - `5–7` items: boundary zone — group with clear visual hierarchy or disclose progressively.
  - `8+` items: cognitive overload — restructure, paginate, search, or split.
- **Action budget per view/toolbar:** `1` clear primary action + `1–2` secondary actions visible; overflow rare/destructive actions into a well-labeled menu.
- **Navigation budget:** `≤5` top-level destinations (`2–5` on mobile tab bars); `≤4` sibling items per documentation branch before sub-grouping.
- **Progressive disclosure over modals:** Exhaust inline expansion, slide-over drawers, and smart defaults before interrupting the user with a blocking modal. Reserve modals for tasks that genuinely require interruption or protected focus (confirming irreversible actions, focused short creation flows).
- **Zero memory bridges:** Never require the user to remember a value from Screen A while acting on Screen B; carry relevant context inline.
- **Undo beats nag:** For reversible actions, execute immediately and offer clear Undo rather than "Are you sure?" confirmation dialogs.

### 1.3 Interaction Mechanics & Flow Hygiene
- **Direct manipulation where natural:** Inline editing, drag reordering (with keyboard equivalents), toggle switches that apply immediately when safe, search/filter with instant feedback.
- **State completeness is interaction design:** Every interactive surface owns its full lifecycle: `first-run / empty`, `loading`, `populated`, `partial / filtered`, `selected / active`, `editing / dirty`, `saving / pending`, `error / offline`, and `permission-denied`.
- **Minimize typing:** Prefer selection, smart defaults, autocomplete, and sensible presets over blank free-text fields, especially on mobile.

---

## Pillar 2: Psychological & Communicative Aesthetics ("Pretty, Never Arbitrary")

Aesthetics are functional. Too little visual craft feels barbaric, clunky, and untrustworthy; too much feels overstimulating, chaotic, and exhausting. Every visual property — color, shape, motion, depth, typography — carries psychological and structural meaning.

### 2.1 Color as Emotion, Hierarchy & Guidance
Color does real communicative work before a single word is read:
- **Emotional & semantic resonance:**
  - *Greens / calm teals* signal affirmation, safety, completion, healthy state.
  - *Reds / crimsons* signal urgency, danger, error, destructive intent — reserve them strictly so they never lose alarm value.
  - *Ambers / ochres* signal caution, pending attention, or degraded state.
  - *Neutral grounds* give the eye rest so accents carry genuine signal.
- **Commitment over confetti:** Spend strong color deliberately on a primary role or focal region rather than scattering 6 equal accents across every badge and icon. Never spend the primary-action color on purely decorative chrome.
- **Accessibility & color-vision deficiency (CVD):**
  - Never rely on hue alone to communicate state, error, or data category — always pair color with **label, icon, shape, pattern, or position**.
  - Maintain WCAG AA contrast floors on rendered pairs: `≥4.5:1` for body/placeholder text, `≥3:1` for large text (`≥24px` or `≥18.66px` bold) and interactive controls/borders/focus indicators.
  - Never place neutral gray text on a chromatic surface; tint secondary ink from the surface hue or foreground ink so contrast stays crisp and harmonious.
  - Check red/green pairings (deuteranopia/protanopia): distinguish by lightness, saturation, and icon shape, not hue alone.

### 2.2 Shape, Grouping & Visual Grammar
Individual shapes can be taste; *relationships between shapes* are communication:
- **Enclosure & exclusivity:** A **segmented control** (shared outer pill/track, single active raised thumb) instantly tells the user "these options belong to one parameter and are mutually exclusive" — far clearer than three separate buttons.
- **Proximity before containers:** Space groups elements faster and cleaner than boxes and borders. Only draw a card or border when the element genuinely needs containment, interaction hit-area definition, or separation from a busy background.
- **Consistent radius hierarchy:** Concentric corners obey geometry (`R_inner = R_outer - border - inset`). Pills (`radius = height / 2`) belong to compact controls, tags, and chips — not giant cards.
- **Visual weight = importance:** Size, weight, contrast, and isolation allocate attention. Run the **Squint Test**: blur the screen — primary focal point, secondary structure, and action must still read in exact intended order.

### 2.3 Motion as Tactile Weight & Continuity
Motion lets users *feel* interactivity and understand spatial changes:
- **Tactile feedback (`100–150ms`):** Immediate response on press, toggle, or selection gives physical weight to clicks so the interface feels alive rather than dead glass.
- **State continuity (`150–300ms`):** Smooth transitions show *where* an element went or came from (drawer sliding from its trigger edge, item expanding inline, shared-element morph), reducing cognitive re-orientation.
- **Authored focal moments (`300–800ms`):** Reserve entrance choreography for Persuade/Experience surfaces; Operate surfaces skip page-load theater so users act immediately.
- **Restraint & physics:** Use natural deceleration (`cubic-bezier(0.16, 1, 0.3, 1)`), make exits faster than entrances, never bounce by reflex, and honor `prefers-reduced-motion` by removing spatial travel while keeping opacity/state confirmation intact.

### 2.4 Shadows, Surface & Spatial Depth
Shadows and surface tone communicate *elevation and layering*, not decoration:
- **Directional depth:** Real shadows carry vertical offset and soft diffused blur reflecting a consistent light source. Zero-offset neon halos are decorative glow, not depth.
- **Declare elevation once:** Choose *either* a crisp border *or* a tonal shift *or* a directional shadow per surface layer. Stacking a 1px border under a wide soft diffuse shadow creates a muddy "ghost card."
- **Layer hierarchy:** Ground canvas → recessed wells/sidebars → flat/bordered cards → floating popovers/menus → modal scrim + elevated dialog. On dark themes, communicate elevation primarily via subtle lightness steps and crisp top-edge highlights rather than heavy black shadows.

---

## Pillar 3: System, Context & Data-Shape Architecture

Good design integrates seamlessly into its technical and visual environment and mirrors the structure of the underlying domain data.

### 3.1 Context Integration (Never a Rusty Nail)
Before designing a screen or component, audit its neighbors:
- **Visual coherence:** Inherit established color tokens, type ramp, spacing rhythm, corner radii, icon stroke weight, and motion timing unless executing an explicit redesign.
- **Platform & environment fit:** Respect host OS conventions (macOS/Windows/Linux desktop chrome, iOS HIG, Android Material 3, browser scrollbars/selection/focus rings, light/dark system preferences, print/email contexts).
- **Behavioral coherence:** Reuse the product's existing patterns for filtering, saving, confirmation, keyboard shortcuts, and error reporting so users transfer skills across screens.

### 3.2 Data-Shape-Driven Component Design
UI architecture is inseparable from **data shape and form**. Ask: *What data structures recur across this product, and how are they scanned, compared, or acted upon?*
- **Spot canonical data shapes:** If the product repeatedly renders `{ thumbnail, title, subtitle, owner/meta, action }`, design **one** composable media-row / entity-card primitive with clean slots — not five diverging one-offs for projects, files, members, templates, and webhooks.
- **Avoid the two anti-patterns:**
  - *Monolithic god-components* (`<SuperCard showA showB isCompact hasFooterVariant3 ... />` with 25 boolean flags that fight each other).
  - *Island one-offs* (copy-pasted markup with slightly different padding, radii, and truncation rules on every route).
- **Prefer composable slots & clear variants:** Build small, focused primitives (`Surface`, `Row`, `Slot`, `ActionBar`, `EmptyState`, `StatusBadge`) that compose cleanly around data shapes.
- **Rule of 3+ for extraction:** Keep a specialized pattern local on its first and second use; extract it into the shared design system once it appears **3+ times with the same semantic intent**. Two components that happen to look similar today but represent different semantic intents stay decoupled.
- **Design for real data ranges:** Test every component against realistic *minimum* (empty, 1 item, short 3-char label), *typical*, and *maximum* (100-char unbroken strings, 4-line titles, 1000+ rows, missing images, RTL/CJK/emoji, 30–40% i18n text expansion) shapes.
