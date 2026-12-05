# Critique Rubric (Assessment A — Design Director Review)

Evaluate from rendered desktop + mobile captures, real interactions, and product truth (`PRODUCT.md` / `DESIGN.md`). Never dilute scores to be polite; most real production apps score `50–80%`.

---

## 1. Design Specificity Verdict (Lead With This)

Answer first in 2–3 blunt sentences:
- If you covered the logo and swapped the nouns, could this screen belong to any generic competitor?
- Does the workflow shape, visual psychology, and component grammar clearly belong to *this* product and visitor mode (`Persuade | Operate | Read | Experience`)?

---

## 2. Three-Pillar Audit

### Pillar 1 — Interaction & Workflow Shape
- Is the user's primary destination unmistakable and reachable in minimal steps?
- Are common actions buried inside nested menus/accordions/modals, OR are rare controls flooding the primary workspace?
- Are all real states handled (`empty`, `loading`, `error`, `disabled`, `overflow`, `interrupted`)?

### Pillar 2 — Psychological & Communicative Aesthetics
- Does color guide priority and emotion accurately without relying on hue alone (color-vision deficiency safe)?
- Do shapes and grouping (e.g., segmented controls, proximity, concentric radii) communicate structural relationships?
- Do shadows/elevation and motion clarify layering and tactile responsiveness without decorative noise or overstimulation?

### Pillar 3 — System, Context & Data-Shape Architecture
- Does the surface fit its surrounding product/OS context instead of sticking out like a rusty nail?
- Are recurring data shapes modeled as clean, composable components rather than one-off islands or 20-flag god-components?

---

## 3. Cognitive Load & Cowan's Working-Memory Rule (≤4)

Score each of the 8 checks (`pass | fail`). Rating: `0–1 fail = Low`, `2–3 = Moderate`, `4+ = Critical`.
1. **Single primary focus** per viewport/section.
2. **Chunking (`≤4` items/group):** `≤4` comfortable, `5–7` boundary (needs visual grouping or disclosure), `8+` overloaded.
3. **Visual grouping** via proximity before borders/cards.
4. **Clear hierarchy** (passes the Squint Test).
5. **One decision at a time** at key commitment points.
6. **Minimal visible actions:** `1` primary + `1–2` secondary actions visible (rest in labeled overflow); `≤5` top-level nav items.
7. **Zero cross-screen memory bridges** (never force users to memorize values from an earlier screen).
8. **Progressive disclosure** keeps advanced/rare options out of the primary flow.

Call out any of the **8 Named Cognitive Violations** explicitly:
*Wall of Options*, *Memory Bridge*, *Hidden Navigation*, *Jargon Barrier*, *Visual Noise Floor*, *Inconsistent Pattern*, *Multi-Task Demand*, *Context Switch*.

---

## 4. Emotional Journey (Peak-End Rule)

Trace the user's emotional arc across entry → core work → peak/high-stakes moment (payment, publish, delete, submit) → completion:
- Where are emotional valleys (anxiety, confusion, dead-end uncertainty)?
- Does the UI provide calm reassurance, clear previews, and reversible safety (Undo) at high-stakes moments?

---

## 5. Nielsen's 10 Usability Heuristics (0–4 Scale, Mode-Renormalized)

Score each applicable heuristic `0` (broken) to `4` (genuinely excellent). Mark genuinely inapplicable heuristics `n/a` with a 1-line reason (e.g., #7 Efficiency and #10 Help on a concise `Persuade` landing page). Renormalize denominator to `4 × scored_count` and read bands by percentage:
- **90%+ Excellent** · **70–89% Good** · **50–69% Acceptable** · **30–49% Poor** · **<30% Critical**

1. **Visibility of System Status** (immediate feedback, active state, progress, sync/save clarity)
2. **Match Between System & Real World** (domain language, familiar metaphors, logical order)
3. **User Control & Freedom** (Escape dismiss, Back safety, Undo, clear Cancel)
4. **Consistency & Standards** (internal component reuse + host OS/web conventions)
5. **Error Prevention** (smart defaults, constraints, disabled invalid paths, clear consequence warnings)
6. **Recognition Rather Than Recall** (visible labels, persistent context, clear affordances)
7. **Flexibility & Efficiency of Use** (keyboard shortcuts, batch actions, quick jump for experts)
8. **Aesthetic & Minimalist Design** (signal-to-noise ratio, restraint, purposeful craft)
9. **Error Recognition, Diagnosis & Recovery** (what failed + why + concrete recovery, preserving input)
10. **Help & Documentation** (contextual, scannable, non-intrusive guidance at point of need)

**Next-Point Attribution:** For every heuristic scored `<4`, name the exact finding IDs whose resolution earns the next point (e.g., `2/4 — fix F2, F5 → 3`).

---

## 6. Persona Red-Flag Walkthroughs

Pick 2–3 matching personas from the matrix below (plus 1 domain-specific persona from `PRODUCT.md` when available) and trace their exact failure points:

| Persona | Profile & Goals | Red Flags to Hunt |
|---|---|---|
| **Alex (Impatient Power User)** | Skips tutorials, keyboard-first, wants batch actions, `Esc` dismiss, `<60s` core flow | Unskippable onboarding, slow blocking animations, single-item actions where batch fits, redundant confirmation modals |
| **Jordan (Confused First-Timer)** | Reads literally, hesitates before clicking, expects clear cause-and-effect | Icon-only nav without labels, unexplained jargon, ambiguous next step, silent save/no confirmation |
| **Sam (Accessibility-Dependent)** | Screen reader, keyboard-only, 200% zoom, high-contrast sensitivity | Click-only `div`s, invisible focus rings, color-only meaning, unlabeled inputs, broken custom ARIA, unextendable timers |
| **Riley (Deliberate Stress Tester)** | Tests 0 items, 1000 items, 120-char names, emoji, RTL, paste, Back button, refresh mid-flow, multi-tab | Silent failures, raw stack/code leaks, clipped text, lost form input on refresh/error, broken empty states |
| **Casey (Distracted Mobile User)** | One-handed thumb zone, interrupted mid-flow, slow network, hates typing | Top-corner-only primary actions, lost state on tab switch, free-text where pickers fit, `<44px` crowded targets, heavy unlazy assets |

**Interface-to-Persona Defaults:**
- Landing / Marketing: `Jordan, Riley, Casey`
- Dashboard / Admin / Editor: `Alex, Sam` (plus `Riley` for dense data)
- Checkout / E-commerce: `Casey, Riley, Jordan`
- Onboarding / First-run: `Jordan, Casey`
- Forms / Wizards: `Jordan, Sam, Casey`

---

## 7. Severity & Atomic Finding Format

- **`P0` Blocking:** Prevents completing a core task, causes data loss, or completely breaks rendering/accessibility.
- **`P1` Major:** Severe friction, broken primary interaction, WCAG AA violation, or major visual/layout breakage.
- **`P2` Minor:** Real annoyance or craft/consistency defect with an available workaround.
- **`P3` Polish:** Subtle refinement (keep few so high-severity findings dominate).

Every finding uses:
```markdown
- **F1 [P1 · Pillar 1 / H3 User Control]** `src/components/SettingsModal.tsx` (Desktop & Mobile)
  - **Issue:** Closing the modal after editing discards changes silently with no warning or Undo.
  - **Impact:** Users lose 2–3 minutes of configuration edits on an accidental outside click.
  - **Fix:** Autosave routine toggles with a 5 s Undo toast, or guard dirty close with an inline "Discard / Keep editing" prompt.
```
