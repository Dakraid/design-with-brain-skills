---
name: design-studio
description: Interactive visual exploration and structured decision studio (Design Studio MCP tools present, update, await_response) plus fallbacks for Artifacts, Figma, and local HTML decks. Use to show 2-4 distinct UI directions, live interactive HTML prototypes, AI-generated visual comps, dimensional drawings, architecture diagrams, or structured design interviews before building.
license: MIT
---

# Design Studio

Give the user real visual designs, interactive mockups, and structured choices before locking into implementation. Design Studio combines two modes on one live browser page:

- **Visual Deck** (`type: "slide"`, or choice options with `previewHtml` / `previewBlocks`): side-by-side cards carrying interactive HTML/CSS/JS prototypes, AI-generated visual comps (`image` blocks), dimensional blueprints, Mermaid diagrams, code/diffs, tables, or Chart.js charts.
- **Structured Interview** (`single`, `multi`, `text`, `info`): multi-question discovery with recommendations, `weight: "critical" | "minor"`, context panels, and per-option feedback.

While the page stays open, the user can **Ask** about any option or request **More options**; you answer live via `update` without reloading the tab. Treat the studio as a collaborative working session, not a static form.

## Dual Visual Exploration (Code + Image Generation)

Use the strongest visual medium available — and **use both together when both exist**:

1. **Interactive Code Prototypes (`previewHtml` / `html` blocks):** Prove **Pillar 1 (Interaction & Workflow Shape)** — clickable nav, segmented controls, tabs, inline vs modal disclosure, realistic data shapes, and fluid responsive reflow. Scripts run inside sandboxed opaque-origin iframes.
2. **AI Image Generation Comps (`image` blocks):** Prove **Pillar 2 (Visual World & Atmosphere)** — composition, art direction, photography, texture, and bespoke visual plates (3 distinct compositions; never feed Comp 1 as reference into Comps 2 & 3; keep prompts 150–300 words with real product content and zero browser chrome).
3. **Both Together (Preferred):** Combine an AI visual comp (`{ type: "image", src: "artifacts/mocks/opt-a.png" }`) AND a clickable interactive HTML micro-prototype (`{ type: "html", content: "..." }`) inside `previewBlocks` on the same card — or run a workflow-shape code slide followed by a visual-world comp slide.
4. **Equal-Fidelity Rule:** Every sibling option on a slide must carry equal visual fidelity (never pit one lush AI comp against two plain text boxes).

## When to Use (and When Not To)

- **Use** whenever layout, workflow shape, navigation model, visual direction, or component architecture has 2+ genuinely distinct viable approaches.
- **Use** when 3+ discovery or PRD/plan decisions are open (combine interview questions first, visual slides second).
- **Skip** for a single quick yes/no question (ask in chat) or a narrow bug fix with settled constraints.

## Building a Spec

```json
{
  "title": "Workspace settings redesign",
  "description": "Lock workflow shape first, then visual direction.",
  "questions": [
    {
      "id": "workflow",
      "type": "slide",
      "question": "How should users navigate and edit settings?",
      "weight": "critical",
      "context": "Goal: minimize clicks for frequent profile/notification tweaks without flooding billing controls.",
      "options": [
        {
          "label": "Left rail + instant-save sections",
          "recommended": true,
          "aside": "1 click to any section.\nNeeds mobile drawer/tabs.",
          "previewHtml": "<div style='display:grid;grid-template-columns:130px 1fr;min-height:200px;font-family:system-ui'>...</div>"
        },
        {
          "label": "Searchable single stream + sticky jump bar",
          "aside": "Ctrl+F finds everything.\nCan feel long with 12+ groups.",
          "previewBlocks": [
            { "type": "image", "src": "artifacts/mocks/stream-comp.png", "caption": "Visual comp" },
            { "type": "mermaid", "content": "graph LR\n  Search-->Section-->InlineSave" }
          ]
        }
      ]
    },
    {
      "id": "save_model",
      "type": "single",
      "question": "Save behavior for routine toggles?",
      "options": ["Autosave with Undo toast", "Explicit Save bar per section"],
      "recommended": "Autosave with Undo toast",
      "conviction": "slight"
    }
  ]
}
```

### Spec Rules
- Pass `spec` directly or write a JSON file under `artifacts/mocks/` and pass `spec_path` (relative image paths resolve against its directory).
- Order questions **foundational → aesthetic** (workflow & data shape → component structure → visual world).
- Use `2–4` genuinely distinct options (alternatives a stakeholder rejects for real reasons, **never** palette swaps of the same template). Include one grounded/familiar pick alongside bolder directions.
- `id`: unique `snake_case`. `aside`: 2–4 crisp trade-off lines (`\n`-separated). `conviction: "slight"` shows the Recommended badge without pre-selecting.
- Omit `columns` unless wide diagrams/code need `columns: 1`.
- Supported blocks (`caption` optional on all): `html`, `image`, `mermaid`, `code` (`lang: "diff"` supported), `markdown`, `table` (`{headers, rows, highlights}`), `chart` (Chart.js config).
- Keep `previewHtml` fluid (cards narrow at 2–3 columns), inline CSS/JS, and test interactive affordances cleanly.

## Live Session Loop & Timeout Hygiene

Every MCP call returns the session ID and local URL (`http://127.0.0.1:<port>/s/<id>?t=<token>`):
- **`SUBMITTED`**: Act on `answers`, `notes`, and `optionFeedback` (including notes on unpicked options). Use `update` with `add_questions` for a follow-up round in the same tab.
- **`Ask`**: Investigate code if needed, then answer with `update {"session", "reply": {"questionId", "markdown"}}` (supports ```` ```mermaid ```` fences; combine with `add_options`/`replace_options` if warranted).
- **`More options`**: Push exact requested count via `update {"session", "add_options": ...}` following the user's steering direction.
- **`No response yet`**: Call `await_response {"session"}`. **Important for harnesses with 60–120s MCP tool timeouts** (Claude Desktop, Codex, Gemini CLI, OpenCode, Antigravity): pass `wait_seconds: 45` (or `0` to hand the URL to the user and resume on their reply) so the client never kills a long-blocking call.
- **`Cancelled / tab closed`**: Do not act on draft answers; ask in chat how to proceed.

## Fallbacks When Design Studio MCP Is Not Active

Never skip visual exploration merely because the MCP server is not registered:
1. **Harness Artifacts / Interactive Widgets:** Render side-by-side HTML prototypes or comparison boards directly in the host's Artifact/widget viewer, and display generated images inline.
2. **Figma MCP (if connected):** Push/inspect frames and share component previews directly.
3. **Local HTML Comparison Deck:** Write a self-contained `artifacts/mocks/<slug>-deck.html` combining interactive `<iframe>` prototypes + generated comp images + trade-off cards, give the user the file path (or local dev URL), and ask for their pick in chat.

To install or wire the zero-dependency Design Studio MCP server (Node 18+, zero npm packages) in any harness, run the `design-setup` skill.
