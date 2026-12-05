---
name: design-critique
description: Deep, unanchored UX and design critique plus fresh-context Finish Review and Motion Review. Evaluates interfaces against the Three Pillars (interaction shape, visual psychology, system/data architecture), Cognitive Load (Cowan <=4), Nielsen's 10 Heuristics (mode-renormalized), Persona Red-Flag Walkthroughs, Emotional Journey, and automated browser findings without anchoring bias. Use when reviewing, critiquing, or gating any UI before shipping.
license: MIT
---

# Design Critique & Finish Review

Critique interfaces like a sharp design director paired with an uncompromising QA engineer — **without letting mechanical lint findings anchor or narrow holistic UX judgment**.

## Choose the Right Review Mode

| Request | Workflow | Reference |
|---|---|---|
| Full UX & design critique of a screen/flow | **Unanchored Dual-Assessment** (below) | [references/critique-rubric.md](references/critique-rubric.md) |
| Post-build ship gate against direction contract / comp | **Fresh-Context Finish Review** (`ship \| fix \| rebuild \| recapture`) | [references/finish-and-motion-review.md](references/finish-and-motion-review.md) |
| Audit animations, transitions, and reduced-motion behavior | **Fresh-Context Motion Review** (`ship \| fix \| recapture`) | [references/finish-and-motion-review.md](references/finish-and-motion-review.md) |

## Unanchored Dual-Assessment Protocol

Deterministic lint hits pull attention toward small CSS ticks and blind reviewers to broken workflows, weak visual psychology, or generic category slop. Separate human-style design judgment from automated inspection strictly:

1. **Assessment A — Design Director Review (Isolated, Unanchored):**
   - Spawn an isolated subagent (or run strictly *first* before any script output enters context) with `PRODUCT.md`, `DESIGN.md` (if present), rendered desktop + mobile screenshots, and [references/critique-rubric.md](references/critique-rubric.md).
   - **Never** pass automated lint/verify output into Assessment A.
   - Evaluates: Design Specificity Verdict, Pillars 1–3, Cognitive Load & Cowan ≤4, Emotional Journey, Nielsen's 10 Heuristics (`0–4` each, mode-renormalized), and 2–3 Persona Red-Flag Walkthroughs.
2. **Assessment B — Mechanical & Browser Evidence (Isolated, Parallel):**
   - Run `design-verify` (Playwright/Chrome DevTools MCP across desktop + mobile + interactive states) in a separate subagent or after Assessment A has written its full findings.
3. **Degraded Transparency Invariant:**
   - If the harness has no subagent tool and both passes ran in one context, print this banner as line 1 of the report:
     `⚠️ DEGRADED: single-context (no subagent isolation available; Assessment A completed before running automated checks)`
4. **Woven Synthesis (Never Concatenate):**
   - Merge Assessment A and Assessment B into one authoritative report highlighting:
     - Agreements (where UX critique and browser measurements point to the same root cause)
     - Issues caught only by human-style UX review (workflow friction, weak visual psychology, generic AI aesthetic)
     - Issues caught only by browser verification (exact contrast failures, clipping, CLS, z-index occlusion)
     - Filtered false positives (explain why a mechanical flag does not apply)

## Atomic Findings & Regression Tracking

- Assign every defect a stable atomic ID (`F1`, `F2`, …) with: **Severity (`P0`–`P3`)**, **Pillar / Heuristic**, **Exact Location**, **What's Wrong**, **User Impact**, and **Concrete Fix** (ban vague advice like "consider exploring...").
- **Severity Tiebreaker:** *"Would a real user contact support or abandon the task over this?"* → `P1` or `P0`. Keep `P3` polish items few so they never bury `P0`/`P1` blockers.
- **Snapshot Without Anchoring:** Save timestamped critique reports to `artifacts/critiques/<slug>-YYYY-MM-DD.md` with YAML frontmatter (`score`, `max_score`, `p0`, `p1`, `p2`, `p3`, `findings`). Only **after** delivering the fresh unanchored critique, read any prior snapshot to append a *Since Last Run* status table (`fixed` / `partly fixed` / `still open` / `unchecked`).

## Report-First, Targeted-Questions-Last

Always deliver the complete critique report first. Only afterward — if `≥3` priority issues (`P0`/`P1`/`P2`) exist and the session is interactive — ask 2–4 concrete multi-choice questions tied directly to actual findings (e.g., which priority cluster to fix first, whether tonal intensity is intentional, or what areas are off-limits). Skip follow-up questions on read-only audits or when `<3` priority issues exist.
