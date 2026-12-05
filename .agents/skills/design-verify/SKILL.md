---
name: design-verify
description: Thorough visual and automated verification of implemented UIs across desktop and mobile viewports and every interactive state using Chrome DevTools MCP, Playwright, or Puppeteer. Detects overflows, text clipping, element overlaps and occlusion, layering/z-index clipping traps, unreadable or low-contrast elements, dynamic layout shifts (CLS), visual and technical hierarchy issues, touch-target failures, AI slop tells, and dropped functional wiring. Use after building or editing any UI.
license: MIT
---

# Design Verify (Visual + Automated UI Verification)

Never certify a UI by reading source code alone. Every built or modified interface must be rendered, interacted with, and verified on **both desktop and mobile viewports** using real browser tooling.

## Tool Priority

Use the best browser automation available in your environment:
1. **Chrome DevTools MCP** (when connected): `navigate_page`, `resize_page`, `take_screenshot`, `take_snapshot`, `click`/`fill`/`hover`/`press_key`, `evaluate_script`, `list_console_messages`, `list_network_requests`, `emulate` (dark mode, reduced motion, coarse pointer), `lighthouse_audit`.
2. **Bundled Headless Verifier (`scripts/verify_ui.mjs`)** (Playwright or Puppeteer): runs 30+ automated visual/layout/contrast/CLS/anti-slop checks and saves full-page + above-the-fold PNG screenshots at desktop (`1440×900`) and mobile (`390×844`) — or custom viewports — in one command.
3. **Native Simulators / Emulators** (for `ios` / `android` / `adaptive`): `xcrun simctl io booted screenshot` + `appearance dark` + Dynamic Type; `adb exec-out screencap -p` + `cmd uimode night yes` + `font_scale 1.3`.

## Mandatory Verification Matrix

Every verification pass checks **all eight categories** across **desktop (`1440×900`, plus `1280×800` if dense) AND mobile (`390×844`)**, plus light & dark themes when supported:

1. **Overflows & Clipping:** Zero unintended horizontal page overflow (`scrollWidth > innerWidth`); zero clipped text inside fixed/overflow containers; zero `position: absolute` dropdowns/tooltips/menus sliced off by `overflow: hidden|clip` ancestors; adequate body margin from viewport edges (`≥16px` desktop, `≥12px` mobile).
2. **Overlaps, Occlusion & Layering (`z-index`):** Sample rendered text bounding boxes via `document.elementsFromPoint()` to verify no opaque sibling, sticky header, floating bar, or stacked layer overlaps readable text or blocks interactive controls. Verify modals/drawers/popovers stack above sticky headers and restore scroll/focus cleanly on close.
3. **Readability & Contrast:** Computed WCAG AA contrast (`≥4.5:1` body/placeholder text, `≥3:1` large text `≥24px` / `≥18.66px` bold and UI borders/focus rings) across default, hover, focus, and dark-mode states; zero `gray-on-color`; zero tiny prose (`<12px`) or undersized UI labels (`<11px`); wrapped prose `line-height ≥ 1.3`; measure `≤80ch`.
4. **Dynamic Layout Shifts (CLS) & Sizing:** Measure live CLS (`<0.1`) during initial load, font load, image load, and interactive toggles/accordions/tabs. Confirm images/embeds reserve space (`width`/`height` or `aspect-ratio`), no banners shove existing content unexpectedly, and zero elements remain stuck at `opacity: 0` at rest.
5. **Visual & Technical Hierarchy:** No skipped heading levels (`h1 → h3`); meaningful size step ratio (`≥1.25×`); more vertical space *above* headings than *below* (`above ≥ 0.75 × below`); first-viewport column balance (no column running `>1.4×` viewport while its sibling finishes above the fold); DOM & keyboard `Tab` focus order match visual order.
6. **Every Interactive State & Edge Case:** Actively click, type, hover, keyboard-tab, press `Escape`, and trigger every interactive control — testing `default`, `hover`, `focus-visible`, `active`, `disabled`, `open/closed` menus & dialogs, `loading`, `empty`, `error`, and overlong content (`100+` char strings). Verify no hover jitter (transform child surface, not hit target).
7. **Mobile & Touch Ergonomics:** Touch targets `≥44×44px` (`≥24×24px` WCAG 2.5.8 AA hard floor with spacing clearance); mobile inputs `≥16px` (prevents iOS Safari auto-zoom); zero hover-gated functionality; test tap + drag + scroll-across-control cleanly; verify RTL logical properties when `dir="rtl"` is present.
8. **Runtime, Media & Anti-Slop Floor:** Zero uncaught `pageerror`/console errors; zero broken images (`naturalWidth === 0`); check mechanical craft-floor tells (nested cards, side-tab bars on rounded boxes, kickers above headings, gradient text, hard offset shadows outside neobrutalism, dark neon glows, overused monoculture fonts, buzzword/aphoristic slop copy).

## Running the Bundled Scripts

### 1. Automated Multi-Viewport Visual & DOM Audit
```bash
node <skill-dir>/scripts/verify_ui.mjs <url-or-html-file> \
  --out artifacts/verify \
  --viewports 1440x900,390x844 \
  --json
```
Options:
- `--dark` — also test `prefers-color-scheme: dark`
- `--reduced-motion` — emulate `prefers-reduced-motion: reduce`
- `--strict` — exit non-zero on warnings as well as errors
- `--wait <ms>` — settle time after load before capturing & measuring (default `500`)

**Always open and visually inspect the captured PNG screenshots** (`desktop-1440x900-fold.png`, `desktop-1440x900-full.png`, `mobile-390x844-fold.png`, `mobile-390x844-full.png`) after running the script! Automation catches geometry and contrast; your eyes catch composition, alignment, visual weight, and taste failures.

### 2. Functional Wiring Regression Guard (Before & After Redesigns)
Before refactoring or redesigning an existing UI, snapshot its functional wiring (`href`s, forms, input names/types/required flags, buttons, `id`s, `data-testid`s, inline handlers) so nothing gets silently dropped:
```bash
# Before editing:
node <skill-dir>/scripts/wiring_guard.mjs --snapshot artifacts/verify/wiring-before.json src/index.html

# After editing:
node <skill-dir>/scripts/wiring_guard.mjs --diff artifacts/verify/wiring-before.json src/index.html
```
Exits `0` if every functional hook is preserved, `1` with an exact diff if any link, form field, button, test ID, or handler disappeared.

## Technical Audit Scoring

When asked for a formal technical audit (Accessibility, Performance/CWV, Theming, Responsive/Touch/RTL, Implementation Integrity — scored `0–4` per dimension, `/20` total), follow [references/audit-checklist.md](references/audit-checklist.md). Always state your exact evidence source (emulated Chromium viewport, Chrome DevTools MCP, real device, or simulator) and any untested gaps honestly.
