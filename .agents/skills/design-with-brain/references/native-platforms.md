# Native Platform Design (iOS & Android)

On native platforms (`ios`, `android`, or `adaptive`), **Apple Human Interface Guidelines (HIG)** and **Material Design 3 (M3)** govern structure, navigation, system gestures, and controls across **all** visitor modes (`Persuade`, `Operate`, `Read`, `Experience`). Brand expression lives in color roles, display typography accents, shape personality, imagery, and motion timing — never by fighting OS ergonomics.

---

## 1. iOS / iPadOS (Human Interface Guidelines)

### Platform Slop Test
Fail immediately if the screen reads like a "ported website": custom top nav bars ignoring safe areas, disabled left-edge swipe-to-go-back, web-shaped CSS buttons, hover-dependent affordances, hand-rolled toggle switches/date pickers, or bespoke card stacks where inset grouped lists belong.

### Core Laws
- **Navigation & Structure:**
  - Strict safe-area compliance (notch, Dynamic Island, status bar, home indicator, software keyboard).
  - Tab Bar holds `2–5` top-level *sections* (never actions or modal triggers).
  - Navigation Stack handles drill-down hierarchy; **never break left-edge swipe back**.
  - Sheets handle dismissible sub-tasks (clear Cancel/Done, swipe-to-dismiss unless guarding unsaved data); reserve full-screen covers for truly immersive flows.
  - Large Titles on top-level screens collapsing smoothly inline on scroll; deep detail views stay inline.
  - Settings and form collections use inset grouped lists.
- **Targets & Typography:**
  - **`44×44 pt` minimum** touch target with breathing room.
  - Support **Dynamic Type** system text styles (`Body` = `17 pt` default, `11 pt` absolute floor) — never hardcode fixed `pt` sizes that break accessibility scaling.
  - Use SF Pro / SF Compact for UI chrome; reserve brand faces for deliberate display moments.
- **Color, Materials, Icons & Motion:**
  - Use semantic system colors (`label`, `secondaryLabel`, `systemBackground`, `secondarySystemBackground`, `separator`, `tint`) with first-class Dark Mode.
  - Commit to **one tint color** strictly for interactive elements.
  - Use native system materials (blur/vibrancy) instead of hand-rolled glassmorphism.
  - Use **SF Symbols** (matching optical weight and Dynamic Type scaling).
  - Use native push/sheet transitions; crossfade when `Reduce Motion` is enabled.

### Verification Recipe (Simulator)
```bash
xcrun simctl io booted screenshot desktop-or-phone.png
xcrun simctl ui booted appearance dark
# Test both iPhone and iPad size classes, plus large Dynamic Type accessibility sizes.
```
Always state whether evidence came from Simulator vs physical hardware, and note untested device gaps.

---

## 2. Android (Material Design 3)

### Platform Slop Test
Fail immediately if the screen reads like "an iOS app wearing Android skin": bottom tab bar stretched untouched across a tablet, custom back arrows breaking system Predictive Back, Cupertino switches/action sheets, or fixed `px` text ignoring system `font_scale`. (Even cross-platform Material apps running on iOS still owe iOS its OS guarantees: safe areas, Reduce Motion, and edge-swipe back.)

### Core Laws
- **Navigation & Structure:**
  - Adaptive Material navigation by **Window Size Class**: Compact (bottom nav bar, `3–5` destinations) → Medium (Navigation Rail) → Expanded (Navigation Drawer or Rail).
  - **Predictive Back** gesture must always work cleanly.
  - Draw edge-to-edge while respecting status bar, navigation bar, display cutout, and IME keyboard insets.
  - Top App Bar + **at most one Floating Action Button (FAB)** reserved for one unmistakable primary action.
- **Targets & Typography:**
  - **`48×48 dp` minimum** touch target with **`≥8 dp`** separation between adjacent targets.
  - Follow M3 type roles (`Display / Headline / Title / Body / Label` × `Large / Medium / Small`) in **`sp` units — never `px`**.
  - Pair Roboto (or clean system sans) with themed brand display typography where appropriate.
- **Color, Elevation, Components & Motion:**
  - Use M3 color roles (`primary`, `onPrimary`, `surface`, `surfaceContainer*`, `secondaryContainer`, `outline`, `error`) with first-class Dark theme and **Dynamic Color (Material You)** paired with a curated static fallback.
  - Prefer **tonal surface elevation** over heavy arbitrary drop shadows.
  - Use **Material Symbols** consistently.
  - Use **Snackbars** for transient/actionable feedback (not legacy toasts); reserve dialogs for interrupting decisions.
  - Follow Material motion patterns (container transform, shared axis, fade through); switch to crossfade/instant cut under `Remove Animations`.

### Verification Recipe (Emulator / ADB)
```bash
adb exec-out screencap -p > phone-light.png
adb shell cmd uimode night yes        # capture dark, then restore: uimode night no
adb shell settings put system font_scale 1.3   # capture scaled, then restore original value
# Verify compact phone, expanded tablet, and foldable (folded / unfolded / tabletop) postures.
```

---

## 3. Cross-Platform Idiom Translation & Adaptivity

Never adapt between phone, tablet, foldable, or OS by scaling pixels or sniffing device model strings — restructure by **Size Class / Window Size Class** (which automatically handles iPad Split View and Android multi-window).

| Concept | iOS (HIG) | Android (Material 3) |
|---|---|---|
| Top-level nav | Tab Bar (`2–5` sections) / Sidebar on iPad | Nav Bar (`3–5`) → Nav Rail / Drawer on tablet |
| Back navigation | Left-edge swipe + leading chevron | System Predictive Back + top app bar arrow |
| Primary creation | Nav bar action or prominent button | Single FAB (when one clear primary action exists) |
| Binary / choice controls | System Switch, Segmented Control, Native Pickers | Material Switch, Filter/Choice Chips, Pickers |
| Contextual choices | Action Sheet / Context Menu | Modal Bottom Sheet / Menu / Dialog |
| Transient feedback | Subtle banner / inline confirmation | Snackbar (with Undo when reversible) |
| Elevation & chrome | System Materials + semantic separators | Tonal Surface Elevation + outline roles |
| Iconography & type | SF Symbols + SF Pro + Dynamic Type | Material Symbols + Roboto + `sp` roles |
| Web → Native migration | **Reconform, never reflow:** replace web nav, HTML form chrome, hover states, and `px` type entirely. |
