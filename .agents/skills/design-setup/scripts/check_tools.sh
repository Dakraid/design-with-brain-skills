#!/usr/bin/env bash
# MIT License — Read-only environment & tooling probe for design-with-brain-skills.
# Detects UI frameworks/platforms and reports installed visual, browser, and rendering tools.
set -uo pipefail

if [[ ${1:-} == -h || ${1:-} == --help ]]; then
  cat <<'USAGE'
Usage: check_tools.sh [REPO_DIR]     (default: current directory)

Detects UI frameworks/platforms in REPO_DIR and checks availability of:
  - Node.js >= 18 (for Design Studio MCP and wiring guard)
  - Playwright / Puppeteer / Chrome-Chromium (for design-verify & blueprint motion)
  - ffmpeg (for dimensional drawing MP4 motion films)
  - Native mobile tools (xcrun simctl on macOS, adb for Android)

Read-only: installs and modifies nothing.
Exit status: 0 if core tools (Node >= 18 + at least one browser driver) are ready, 1 otherwise, 2 on usage error.
USAGE
  exit 0
fi

cd "${1:-.}" || exit 2

files=$(git ls-files -co --exclude-standard 2>/dev/null) || files=$(find . -maxdepth 4 -type f \
  -not -path '*/.git/*' -not -path '*/node_modules/*' -not -path '*/.venv/*' -not -path '*/dist/*' -not -path '*/build/*')
has() { grep -qE "$1" <<< "$files"; }

has_node_pkg() {
  local dir=$PWD pkg=$1
  while true; do
    if [[ -d "$dir/node_modules/$pkg" ]]; then
      return 0
    fi
    [[ $dir == "$(dirname "$dir")" ]] && return 1
    dir=$(dirname "$dir")
  done
}

find_chromium() {
  if [[ -n ${CHROMIUM_PATH:-} && -x ${CHROMIUM_PATH} ]]; then echo "$CHROMIUM_PATH"; return 0; fi
  for bin in chromium chromium-browser google-chrome google-chrome-stable brave-browser msedge; do
    if command -v "$bin" >/dev/null 2>&1; then command -v "$bin"; return 0; fi
  done
  if [[ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]]; then
    echo "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; return 0
  fi
  return 1
}

row() { printf '%-8s %-12s %-28s %s\n' "$@"; }

echo "repo: $PWD"
echo ""
echo "== Detected UI Stack"
detected=0
detect_stack() { echo "  - $1"; detected=$((detected + 1)); }

if has '(^|/)package\.json$'; then
  pkg_all=$(find . -maxdepth 3 -name package.json -not -path '*/node_modules/*' -exec cat {} + 2>/dev/null || true)
  grep -q '"next"' <<< "$pkg_all" && detect_stack "Next.js (React)"
  grep -q '"react"' <<< "$pkg_all" && ! grep -q '"next"' <<< "$pkg_all" && detect_stack "React"
  grep -q '"react-native"\|"expo"' <<< "$pkg_all" && detect_stack "React Native / Expo"
  grep -q '"vue"\|"nuxt"' <<< "$pkg_all" && detect_stack "Vue / Nuxt"
  grep -q '"svelte"' <<< "$pkg_all" && detect_stack "Svelte / SvelteKit"
  grep -q '"astro"' <<< "$pkg_all" && detect_stack "Astro"
  grep -q '"@angular/core"' <<< "$pkg_all" && detect_stack "Angular"
  grep -q '"tailwindcss"' <<< "$pkg_all" && detect_stack "Tailwind CSS"
  grep -q '"electron"' <<< "$pkg_all" && detect_stack "Electron"
  grep -q '"@storybook/' <<< "$pkg_all" && detect_stack "Storybook"
fi
has '\.(html|htm)$' && detect_stack "HTML / Static Web"
has '\.(css|scss|sass|less)$' && detect_stack "CSS / Preprocessor"
has '(^|/)Package\.swift$|\.xcodeproj/|\.xcworkspace/|\.swift$' && detect_stack "iOS / macOS (Swift)"
has 'AndroidManifest\.xml$|build\.gradle(\.kts)?$|\.kt$' && detect_stack "Android (Kotlin/Gradle)"
has '(^|/)pubspec\.yaml$' && detect_stack "Flutter"
((detected == 0)) && echo "  - (greenfield or unrecognized UI stack)"

echo ""
echo "== Core Design Tooling"
core_missing=0
node_ok=0
if command -v node >/dev/null 2>&1; then
  node_major=$(node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || echo 0)
  if (( node_major >= 18 )); then
    row ok studio "Node.js ($(node -v))" "ready for Design Studio MCP & wiring_guard.mjs"
    node_ok=1
  else
    row MISSING studio "Node.js >= 18 (found $(node -v))" "upgrade Node.js to >= 18"
    core_missing=$((core_missing + 1))
  fi
else
  row MISSING studio "Node.js >= 18" "install Node.js >= 18 via package manager or nvm"
  core_missing=$((core_missing + 1))
fi

driver_ok=0
if has_node_pkg playwright || has_node_pkg playwright-core || ( ((node_ok)) && node -e "require('playwright')" >/dev/null 2>&1 ); then
  row ok verify "Playwright" "ready for design-verify & blueprint motion"
  driver_ok=1
else
  row MISSING verify "Playwright" "npm install --no-save playwright && npx playwright install chromium"
fi

if has_node_pkg puppeteer || has_node_pkg puppeteer-core || ( ((node_ok)) && node -e "require('puppeteer')" >/dev/null 2>&1 ); then
  row ok verify "Puppeteer" "ready for design-verify"
  driver_ok=1
else
  row MISSING verify "Puppeteer (alternative)" "npm install --no-save puppeteer"
fi

if chrome_bin=$(find_chromium); then
  row ok browser "Chromium/Chrome" "$chrome_bin (can pass as CHROMIUM_PATH)"
else
  row MISSING browser "System Chrome/Chromium" "optional if Playwright downloads Chromium"
fi

if ((driver_ok == 0)); then
  core_missing=$((core_missing + 1))
fi

echo ""
echo "== Optional Capabilities"
if command -v ffmpeg >/dev/null 2>&1; then
  row ok motion "ffmpeg" "ready for dimensional-blueprint MP4 renders"
else
  row MISSING motion "ffmpeg" "install via system package manager (only needed for MP4 motion blueprints)"
fi

if has '(^|/)Package\.swift$|\.xcodeproj/|\.xcworkspace/|\.swift$'; then
  if command -v xcrun >/dev/null 2>&1 && xcrun simctl help >/dev/null 2>&1; then
    row ok ios "xcrun simctl" "ready for iOS Simulator screenshots & Dark Mode checks"
  else
    row MISSING ios "xcrun simctl" "requires macOS + Xcode Command Line Tools"
  fi
fi

if has 'AndroidManifest\.xml$|build\.gradle(\.kts)?$|\.kt$'; then
  if command -v adb >/dev/null 2>&1; then
    row ok android "adb" "ready for Android emulator/device captures & font_scale checks"
  else
    row MISSING android "adb" "install Android Platform-Tools"
  fi
fi

echo ""
echo "== Existing Design Artifacts"
for f in PRODUCT.md DESIGN.md artifacts/DESIGN_SETUP.md; do
  if [[ -f $f ]]; then
    echo "  present: $f"
  else
    echo "  absent:  $f"
  fi
done

echo ""
if ((core_missing == 0)); then
  echo "Core tooling ready (Node >= 18 + browser automation detected)."
  exit 0
else
  echo "Core tooling incomplete ($core_missing gap(s)). Install only what you need, or use Chrome DevTools MCP / Artifacts."
  exit 1
fi
