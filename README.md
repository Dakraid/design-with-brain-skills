# design-with-brain-skills

Six MIT-licensed Agent Skills for principled UI, UX, and frontend design — evolving the best of Impeccable and Vercel's `frontend-design` around interaction clarity, visual psychology, composable data-shape architecture, interactive visual exploration, rigorous desktop/mobile verification, and Apple-style dimensional drawings (with flat tokenized color palettes and legends).

Works with any coding agent that supports the open Agent Skills specification (`SKILL.md` directories): **Claude Code**, **Claude Desktop**, **Google Antigravity**, **OpenAI Codex**, **Gemini CLI**, **ZCode**, **Kimi Code**, **OpenCode**, and **Pi (`pi-coding-agent`)**.

| Skill | Purpose | Runtime needs |
|---|---|---|
| `design-setup` | Detect UI frameworks/platforms, probe installed tools (`check_tools.sh`), wire Design Studio MCP across harnesses, and guide consent-based installs | Bash |
| `design-with-brain` | Primary design & engineering skill built on the **Three Pillars**, Visitor Modes (`Persuade / Operate / Read / Experience`), anti-rut visual world derivation, pre-edit anti-slop craft floor, 14 focused refinement playbooks, and native iOS/Android guides | None |
| `design-studio` | Interactive browser visual decks & structured interviews via bundled zero-dependency MCP server (`present / update / await_response`), combining live HTML prototypes + AI image comps, plus clean fallbacks to Artifacts, Figma, or local HTML decks | Node.js ≥ 18 (zero npm deps) |
| `design-blueprint` | Compile every designed or implemented UI into an **Apple-style dimensional drawing** (`1700×1060` HTML/SVG sheet: variable codes, formulas, optional flat palette colors assigned to `C#` variables with color-scheme legend, slot anatomy, exploded layer stack, state/breakpoint strips, tables) and optionally animate it into a ~10 s pen-drawn film | Static: none · Motion MP4: Playwright + `ffmpeg` |
| `design-critique` | Unanchored Dual-Assessment UX critique (isolated Design Director review + automated evidence), Cognitive Load & Cowan ≤4 audit, mode-renormalized Nielsen's 10 Heuristics, Persona Red-Flag Walkthroughs, and fresh-context Finish & Motion Reviews | None (pairs with `design-verify`) |
| `design-verify` | Automated + visual verification across desktop (`1440×900`) and mobile (`390×844`) viewports and every interactive state (overflows, clipping, occlusion, layering/z-index, contrast, CLS, hierarchy, touch targets, anti-slop floor) + zero-dep functional wiring regression guard | Chrome DevTools MCP **or** Playwright/Puppeteer; Node ≥ 18 for wiring guard |

## The Three Pillars

1. **Interaction & Workflow Shape (Destination & Route).** Every UI encapsulates a workflow made of smaller interactions. Know the user's destination and route the fastest, calmest path to it — balancing click friction (hidden nested menus/accordions) against information flood (Cowan's ≤4-item working-memory budget, progressive disclosure, inline over modals).
2. **Psychological & Communicative Aesthetics ("Pretty, Never Arbitrary").** Color, shape, motion, and depth communicate before copy is read: color signals emotion and priority (never hue alone — CVD-safe + WCAG AA), shapes communicate structural relationships (e.g., segmented controls signaling mutual exclusivity), motion gives clicks tactile weight and continuity, and shadows express spatial layering.
3. **System, Context & Data-Shape Architecture.** Fit the surrounding product and OS context, and design around recurring *data shapes* (e.g., `image + title + subtitle + meta` becomes one reusable composable primitive). Avoid both 25-flag god-components and one-off islands; promote patterns to shared system primitives under the Rule of 3+.

## Layout

```text
.agents/skills/                   canonical skills (Antigravity, Codex, Gemini CLI, OpenCode, Pi, ZCode, Kimi)
  design-setup/                   SKILL.md, scripts/check_tools.sh
  design-with-brain/              SKILL.md, references/{pillars,modes-and-worlds,craft-floor,playbooks,native-platforms,product-and-system}.md
  design-studio/                  SKILL.md, mcp/{server,ui,test}/, examples/demo.json
  design-blueprint/               SKILL.md, templates/, examples/, scripts/{render-motion.mjs,player.html}, references/
  design-critique/                SKILL.md, references/{critique-rubric,finish-and-motion-review}.md
  design-verify/                  SKILL.md, scripts/{verify_ui.mjs,wiring_guard.mjs}, references/audit-checklist.md
.claude/skills -> ../.agents/skills   (Claude Code)
.claude/settings.json             allows check_tools.sh, verify_ui.mjs, wiring_guard.mjs, render-motion.mjs
.claude-plugin/                   Claude Code plugin & marketplace manifests (auto-wires Design Studio MCP)
.mcp.json                         project-level Design Studio MCP config
package.json                      exposes `design-studio-mcp` bin (`npx -y github:Dakraid/design-with-brain-skills`)
.codex/config.toml                approval_policy = on-request, sandbox_mode = workspace-write
artifacts/                        template dirs: blueprints/, mocks/, critiques/, verify/
tests/selftest.sh                 automated smoke tests for frontmatter, scripts, MCP server, wiring guard & blueprints
LICENSE                           MIT License
```

Every `SKILL.md` follows the open Agent Skills specification (`name` equals its directory name, `license: MIT`, `description` ≤ 1024 characters, body under 500 lines) so `npx skills add` and every compliant agent discover and load it cleanly.

## Install

### With the `skills` CLI ([skills.sh](https://skills.sh), Node.js ≥ 22.20)

Run inside your target project (add `-g` to install globally for all projects):

```bash
npx skills add Dakraid/design-with-brain-skills                 # interactive skill & agent picker
npx skills add Dakraid/design-with-brain-skills --skill '*' -y  # install all six skills
npx skills add Dakraid/design-with-brain-skills --list          # inspect available skills
```

A fork, any other Git URL, or a local checkout path works in place of `Dakraid/design-with-brain-skills`. Because the zero-dependency Design Studio MCP server, verification scripts, and blueprint templates live *inside* `.agents/skills/<name>/`, `npx skills add` installs a completely self-contained suite with all executable bits preserved.

### Claude Code Plugin (Skills + Auto-Wired Design Studio MCP)

```bash
claude plugin marketplace add Dakraid/design-with-brain-skills
claude plugin install design-with-brain@design-with-brain
```

Or test locally without installing: `claude --plugin-dir ~/Source/design-with-brain-skills`.

### Manual Global Install (Symlinks)

```bash
repo=~/Source/design-with-brain-skills
mkdir -p ~/.agents/skills ~/.claude/skills
for s in design-setup design-with-brain design-studio design-blueprint design-critique design-verify; do
  ln -sfn "$repo/.agents/skills/$s" ~/.agents/skills/$s
  ln -sfn ../../.agents/skills/$s ~/.claude/skills/$s
done
```

## Per-Harness Notes & MCP Wiring

The zero-dependency **Design Studio MCP** server is bundled directly inside this repository at `.agents/skills/design-studio/mcp/server/mcp.mjs` (Node.js ≥ 18, zero npm packages) and also exposed as a root `bin` (`design-studio-mcp`) via `package.json`. You can wire it either by local installed path (`node <skills-dir>/design-studio/mcp/server/mcp.mjs`) or directly via `npx -y github:Dakraid/design-with-brain-skills` (or run `design-setup` to generate exact snippets):

- **Claude Code:** Reads `.claude/skills/` and `.mcp.json` automatically (or install via `.claude-plugin/`). Add MCP globally with:
  `claude mcp add design-studio -- node <skills-dir>/design-studio/mcp/server/mcp.mjs`
  (or `claude mcp add design-studio -- npx -y github:Dakraid/design-with-brain-skills`)
- **Claude Desktop:** Zip any folder under `.agents/skills/` and upload under *Settings → Capabilities → Skills*, and add `design-studio` under `mcpServers` in `claude_desktop_config.json` with `"env": { "STUDIO_WAIT_SECONDS": "45" }`. Pair with Claude Artifacts for inline interactive previews and dimensional drawing sheets.
- **Google Antigravity:** Discovers `.agents/skills/` automatically (invoke via `/design-with-brain`, `/design-studio`, etc.). Register `design-studio` in your MCP config (`STUDIO_WAIT_SECONDS=45`); pairs cleanly with Antigravity's built-in Chrome DevTools MCP, browser subagent, and image generator.
- **OpenAI Codex:** Loads `.agents/skills/` automatically (invoke with `$design-with-brain`, `$design-setup`, etc.). `.codex/config.toml` sets `workspace-write`. Add `[mcp_servers.design-studio]` in `~/.codex/config.toml` with `STUDIO_WAIT_SECONDS = "45"`.
- **Gemini CLI:** Install via `npx skills add` or place under `.agents/skills/` / `~/.gemini/skills/`. Add `design-studio` under `mcpServers` in `~/.gemini/settings.json` (`STUDIO_WAIT_SECONDS=45`).
- **ZCode:** Install via `npx skills add` (or symlink into its skills directory) and add the standard stdio `design-studio` entry to `mcpServers` (`STUDIO_WAIT_SECONDS=45`).
- **Kimi Code:** Install via `npx skills add` (or `.agents/skills/`) and register the stdio `design-studio` server in its MCP settings (`STUDIO_WAIT_SECONDS=45`).
- **OpenCode:** Discovers `.agents/skills/` (or install via `npx skills add`). Add `design-studio` under `"mcp"` in `opencode.json` (`"type": "local"`, `"command": ["node", "<skills-dir>/design-studio/mcp/server/mcp.mjs"]`).
- **Pi (`pi-coding-agent`):** Loads `.agents/skills/` natively. Invoke skills interactively in the TUI or headless (`pi -p "Use design-verify on http://localhost:3000"`). Register the stdio MCP server in your Pi MCP setup, or let `design-studio` fall back automatically to self-contained HTML decks in `artifacts/mocks/`.

## Setting Up a Target Repository

Ask your agent to run `design-setup`, or run the read-only probe directly:

```bash
.agents/skills/design-setup/scripts/check_tools.sh /path/to/your-app
```

It reports your UI stack, Node version, Playwright/Puppeteer/Chrome availability, `ffmpeg`, and native simulator tools (`xcrun simctl` / `adb`) without installing or changing anything.

## Self-Tests

Run the repository smoke-test suite:

```bash
./tests/selftest.sh
```

It verifies:
1. Every `SKILL.md` frontmatter (`name` == directory, `license: MIT`, `description` ≤ 1024 chars, ≤ 500 lines) and internal markdown reference links.
2. `design-setup/scripts/check_tools.sh` stack detection across synthetic web and native repos.
3. All 5 Design Studio MCP stdio + HTTP/SSE + security + dynamic `agentName` tests (`node --test`).
4. `design-verify/scripts/wiring_guard.mjs` snapshot & dropped-hook detection.
5. `design-verify/scripts/verify_ui.mjs` CLI syntax/help (and live Chromium smoke test when Playwright/Puppeteer is installed).
6. `design-blueprint` drawing kit syntax, flat color-palette legend support, and headless motion renderer CLI.

## License

[MIT License](LICENSE).
