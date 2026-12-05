---
name: design-setup
description: Set up a repository and coding agent for the design-with-brain skill suite (design-with-brain, design-studio, design-blueprint, design-critique, design-verify). Detects frontend and native UI stacks, probes Node, Design Studio MCP, Playwright/Puppeteer/Chrome DevTools MCP, ffmpeg, and mobile simulators, wires MCP configs across Claude Code, Claude Desktop, Antigravity, Codex, Gemini CLI, ZCode, Kimi Code, OpenCode, and Pi.dev, and guides consent-based installs. Use before the first design workflow in a repo or when visual/browser tooling is missing.
license: MIT
---

# Tooling Setup for `design-with-brain`

Prepare a repository and coding harness so visual exploration (`design-studio`), browser verification (`design-verify`), and dimensional drawing motion renders (`design-blueprint`) work cleanly — installing **nothing** without explicit user consent.

## 1. Detect Stack & Tooling (Read-Only)

Run the bundled read-only probe script:

```bash
<skill-dir>/scripts/check_tools.sh [REPO_DIR]
```

It detects UI frameworks and platforms (React/Next/Vue/Svelte/Astro/Angular/Tailwind/Electron/HTML, iOS/Xcode, Android/Gradle, React Native, Flutter) and prints one row per capability (`ok`, `MISSING` with exact install hint, or `n/a`). It modifies nothing.

## 2. Choose Capabilities to Enable

| Capability | Powered Skill(s) | Minimum Requirement |
|---|---|---|
| Principled design, critique & static dimensional blueprints | `design-with-brain`, `design-critique`, `design-blueprint` | Nothing extra (works out of the box) |
| Interactive visual decks & interviews in browser | `design-studio` | Node.js ≥ 18 (zero npm packages) + MCP registration |
| Automated desktop/mobile verification & screenshots | `design-verify` | Chrome DevTools MCP **or** Playwright **or** Puppeteer |
| Functional wiring regression guard | `design-verify` | Node.js ≥ 18 (zero npm packages) |
| AI visual comps & bespoke plates | `design-with-brain`, `design-studio` | Harness native image-gen tool or MCP (optional; pairs with code prototypes) |
| Dimensional drawing ~10 s MP4 motion films | `design-blueprint` | Node.js ≥ 18 + Playwright + `ffmpeg` |
| Native simulator/emulator visual checks | `design-verify` | macOS `xcrun simctl` (iOS) / `adb` (Android) |

Recommend enabling **Design Studio MCP** and **either Chrome DevTools MCP or Playwright** first; treat `ffmpeg` and native simulators as optional unless needed.

## 3. Confirm Dev Server & Build Commands

Inspect `README.md`, `package.json` scripts, Storybook config, `Makefile`, or native project files. Confirm the dev server URL/port, build command, and any Storybook/preview entry point, then record what worked in `artifacts/DESIGN_SETUP.md` (stack, dev command, URL, available visual/browser tools, and platform). Ask instead of guessing when multiple apps/packages exist or startup fails.

## 4. Wire Design Studio MCP (and Chrome DevTools MCP)

Design Studio's zero-dependency stdio MCP server ships directly inside this repository and inside the installed `design-studio` skill at `<skills-root>/design-studio/mcp/server/mcp.mjs` (Node ≥ 18, zero npm dependencies). You can point any harness at that local path **or** invoke it directly via `npx -y github:Dakraid/design-with-brain-skills`:

- **Claude Code:**
  ```bash
  claude mcp add design-studio -- node "<skills-root>/design-studio/mcp/server/mcp.mjs"
  # Optional browser verification MCP:
  claude mcp add chrome-devtools -- npx -y chrome-devtools-mcp@latest
  ```
- **Claude Desktop / Antigravity / Gemini CLI / ZCode / Kimi Code** (add to `mcpServers` in host JSON config, e.g. `claude_desktop_config.json`, `~/.gemini/settings.json`, or harness MCP settings):
  ```json
  {
    "mcpServers": {
      "design-studio": {
        "command": "node",
        "args": ["<skills-root>/design-studio/mcp/server/mcp.mjs"],
        "env": { "STUDIO_WAIT_SECONDS": "45" }
      }
    }
  }
  ```
- **OpenAI Codex** (`~/.codex/config.toml` or `.codex/config.toml`):
  ```toml
  [mcp_servers.design-studio]
  command = "node"
  args = ["<skills-root>/design-studio/mcp/server/mcp.mjs"]
  env = { STUDIO_WAIT_SECONDS = "45" }
  ```
- **OpenCode** (`opencode.json`):
  ```json
  {
    "mcp": {
      "design-studio": {
        "type": "local",
        "command": ["node", "<skills-root>/design-studio/mcp/server/mcp.mjs"],
        "environment": { "STUDIO_WAIT_SECONDS": "45" }
      }
    }
  }
  ```
- **Pi (`pi-coding-agent`):** Loads `.agents/skills/` natively; register the MCP server in your Pi MCP extension/config using the same `node <skills-root>/design-studio/mcp/server/mcp.mjs` stdio command, or use `design-studio`'s local HTML deck fallback cleanly.

> **Timeout note:** Harnesses other than Claude Code often cap MCP calls at 60–120 s. Setting `STUDIO_WAIT_SECONDS=45` keeps `present`/`update` well under client limits while `await_response` resumes smoothly.

## 5. Install Missing Tools (Ask Before Every Install)

Ask once per missing tool, stating what will be installed, where it goes, and approximate size:

| Tool | Who runs it | Command (leaves tracked files untouched) |
|---|---|---|
| Node.js ≥ 18 / `ffmpeg` / `adb` | User (system package manager / root) | `brew install node ffmpeg` / `pacman -S nodejs ffmpeg` / `apt install nodejs ffmpeg` |
| Playwright + Chromium (~150–300 MB) | Agent after consent | `npm install --no-save playwright && npx playwright install chromium` (or reuse system Chrome via `CHROMIUM_PATH=...`) |
| Puppeteer (alternative) | Agent after consent | `npm install --no-save puppeteer` |
| Chrome DevTools MCP | Agent/User via harness MCP config | `npx -y chrome-devtools-mcp@latest` |

If an install fails due to offline sandbox or missing permissions, never work around it: report the exact command and error, and note which fallback workflows (Artifacts, local HTML decks, static dimensional blueprints) work immediately without it.

## 6. Output Directories & Verification

The suite writes durable artifacts under `artifacts/` in the target repo:
- `artifacts/blueprints/` — Apple-style dimensional drawings (`*-sheet.html`, optional `*.mp4`)
- `artifacts/mocks/` — Design Studio specs, HTML prototypes, and AI comp PNGs + `.meta.json` sidecars
- `artifacts/critiques/` — timestamped UX critique snapshots
- `artifacts/verify/` — desktop/mobile verification screenshots and wiring snapshots

Ask whether the user wants `artifacts/` committed. To keep temporary verification screenshots out of git without editing `.gitignore`:
```bash
printf '%s\n' artifacts/verify/ >> .git/info/exclude
```

Re-run `check_tools.sh` to confirm chosen tools report `ok`, then summarize what is ready, what uses fallbacks, and any remaining user-side steps.
