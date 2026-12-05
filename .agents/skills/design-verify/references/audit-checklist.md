# Technical Audit Rubric (Web & Native — `/20`)

Score each of the 5 dimensions `0–4` (**Total `/20`**: `18–20` Excellent, `14–17` Good, `10–13` Acceptable, `6–9` Poor, `0–5` Critical). Always group systemic patterns, highlight what already works well, filter false positives, and state exact evidence sources and untested hardware gaps.

---

## Web Audit (5 Dimensions)

1. **Accessibility (`0–4`)**
   - Rendered contrast (`≥4.5:1` normal, `≥3:1` large & controls); non-color state cues.
   - Intentional `prefers-reduced-motion` (removes spatial motion while preserving state visibility; flag destructive global `0.01ms` wipes or flashing).
   - Semantic landmarks, heading outline, ARIA roles/labels/states, full keyboard traversal, visible `:focus-visible`, zero focus traps, form labels/errors/required cues, meaningful `alt` text.
2. **Performance (`0–4`)**
   - Core Web Vitals (`LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`).
   - No layout thrashing (interleaved DOM read/write loops), no casual layout-property animations (`width`/`height`/`top`/`left`), no resting/blanket `will-change`, no unoptimized/lazy LCP hero images, virtualized huge lists.
3. **Theming & Tokens (`0–4`)**
   - Semantic tokens used consistently instead of scattered hard-coded literals; first-class dark mode with deliberate elevation and contrast; zero stale styles on theme toggle; browser surfaces themed (`::selection`, scrollbars, carets).
4. **Responsive, Touch & RTL (`0–4`)**
   - Zero unintended horizontal overflow across `390px`–`1440px+`; survives `200%` text zoom; content-driven breakpoints & container queries.
   - Touch targets (`44×44px` target, `24×24px` WCAG 2.5.8 AA hard floor with spacing clearance); `16px+` mobile inputs; touch-gesture hygiene (`touch-action`, `pointercancel`, `lostpointercapture`, `blur` cleanup, no mouse-only handlers).
   - **RTL (when `dir="rtl"` declared; flag RTL-script `lang` like `ar/fa/ur/he` missing `dir`):** Use logical properties (`margin-inline-start`, `padding-inline`, `border-inline-end`); keep direction-agnostic centering (`left: 50%; transform: translateX(-50%)`) intact; visually verify directional icons. Deduct 1 point for pervasive rendered RTL breaks.
5. **Implementation Integrity (`0–4`)**
   - Zero runtime JS/console errors, zero broken images, zero dropped functional wiring (links/forms/handlers), zero craft-floor slop tells, clean modular component structure without god-components or duplicated islands.

---

## Native Audit — iOS / Android / Adaptive (5 Dimensions)

1. **Accessibility (`0–4`):** VoiceOver / TalkBack labels, traits, state announcements, logical focus traversal, Dynamic Type / `sp` text scaling (zero fixed `pt`/`px` locks), `44pt` iOS / `48dp` Android touch targets, Reduce Motion / Remove Animations, light & dark contrast.
2. **Performance (`0–4`):** Fast cold start, virtualized long lists (`List`/`LazyColumn`/`FlatList`), smooth `60/120Hz` scroll/gestures, minimal redundant recompositions/re-renders, right-sized cached images.
3. **Appearance & Theming (`0–4`):** Semantic system colors / M3 roles (no raw hexes), first-class dark appearance, static fallback for Android Dynamic Color, system materials / tonal elevation over hand-rolled blur/shadows.
4. **Platform Conformance (`0–4`):** Intact OS gestures (iOS edge-swipe back, Android Predictive Back), strict safe-area/cutout/IME inset respect, platform-native nav & controls (no web-shaped controls or hover affordances), SF Symbols / Material Symbols.
5. **Adaptivity (`0–4`):** Size-class / Window-Size-Class restructuring on tablet/iPad Split View/Android multi-window (never stretched phone UIs), orientation safety, IME keyboard avoidance, foldable posture awareness.
