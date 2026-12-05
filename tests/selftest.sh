#!/usr/bin/env bash
# MIT License — Automated smoke tests for design-with-brain-skills.
set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
skills="$repo/.agents/skills"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }

echo "== 1. SKILL.md frontmatter & internal reference links"
count=0
for d in "$skills"/*/; do
  count=$((count + 1))
  skill_file="$d/SKILL.md"
  [[ -f $skill_file ]] || fail "$d: missing SKILL.md"
  name=$(sed -n '2,/^---$/s/^name: //p' "$skill_file")
  desc=$(sed -n '2,/^---$/s/^description: //p' "$skill_file")
  lic=$(sed -n '2,/^---$/s/^license: //p' "$skill_file")
  lines=$(wc -l < "$skill_file")
  [[ $(head -n1 "$skill_file") == --- ]] || fail "$d: SKILL.md must start with ---"
  [[ $name == "$(basename "$d")" && $name =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || fail "$d: name ($name) must equal directory name"
  (( ${#desc} > 0 && ${#desc} <= 1024 )) || fail "$d: description missing or > 1024 chars (${#desc})"
  [[ $lic == MIT ]] || fail "$d: license must be MIT (got: $lic)"
  (( lines <= 500 )) || fail "$d: SKILL.md exceeds 500 lines ($lines)"
  # Guard against unquoted YAML mapping colons in description and verify with PyYAML if available
  if [[ $desc != \"*\" && $desc != \'*\' && $desc == *": "* ]]; then
    fail "$d: unquoted ': ' in description breaks strict YAML parsers"
  fi
  if command -v python3 >/dev/null 2>&1 && python3 -c "import yaml" 2>/dev/null; then
    python3 -c "import sys, yaml; fm = open(sys.argv[1]).read().split('---', 2)[1]; d = yaml.safe_load(fm); assert d['name'] == sys.argv[2] and isinstance(d['description'], str)" "$skill_file" "$name" \
      || fail "$d: YAML frontmatter failed strict PyYAML parse"
  fi

  # Verify relative markdown links inside SKILL.md resolve to existing files
  while IFS= read -r rel; do
    [[ -z $rel ]] && continue
    [[ -e "$d/$rel" ]] || fail "$d: broken link in SKILL.md -> $rel"
  done < <(grep -oE '\]\((references|scripts|templates|examples)/[^)#]+' "$skill_file" | sed 's/^](//' || true)
done
(( count == 6 )) || fail "expected 6 skills, found $count"
echo "ok ($count skills)"

echo "== 2. Claude symlink, MCP & package manifests"
[[ -L "$repo/.claude/skills" ]] || fail ".claude/skills must be a symlink"
[[ $(readlink "$repo/.claude/skills") == "../.agents/skills" ]] || fail ".claude/skills symlink target mismatch"
node -e "
  const fs = require('fs');
  for (const f of ['.claude/settings.json', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', '.mcp.json', 'package.json']) {
    JSON.parse(fs.readFileSync('$repo/' + f, 'utf8'));
  }
  const pkg = JSON.parse(fs.readFileSync('$repo/package.json', 'utf8'));
  if (!fs.existsSync('$repo/' + pkg.bin['design-studio-mcp'])) process.exit(1);
"
echo "ok"

echo "== 3. design-setup (check_tools.sh)"
mkdir -p "$tmp/probe/src"
cat > "$tmp/probe/package.json" <<'EOF'
{"name":"demo","dependencies":{"react":"19.0.0","tailwindcss":"4.0.0"}}
EOF
touch "$tmp/probe/src/index.html" "$tmp/probe/Package.swift"
probe=$("$skills/design-setup/scripts/check_tools.sh" "$tmp/probe" || true)
grep -q "React" <<< "$probe" || fail "check_tools: React not detected"
grep -q "Tailwind CSS" <<< "$probe" || fail "check_tools: Tailwind not detected"
grep -q "iOS / macOS (Swift)" <<< "$probe" || fail "check_tools: Swift not detected"
grep -q "Node.js" <<< "$probe" || fail "check_tools: Node.js row missing"
echo "ok"

echo "== 4. design-studio MCP unit & stdio integration tests"
node --test "$skills/design-studio/mcp/test/studio.test.mjs"
# Verify zero hardcoded "Claude" references remain in generalized UI/server
if grep -rn "Claude" "$skills/design-studio/mcp/ui/" "$skills/design-studio/mcp/server/mcp.mjs"; then
  fail "design-studio UI or mcp.mjs still contains hardcoded 'Claude'"
fi
echo "ok"

echo "== 5. design-verify (wiring_guard.mjs & verify_ui.mjs)"
cat > "$tmp/before.html" <<'EOF'
<!doctype html><html lang="en"><body>
<a href="/pricing">Pricing</a>
<form action="/api/save" method="post">
  <input name="email" type="email" required />
  <button id="save-btn" data-testid="save" onclick="saveForm()">Save</button>
</form>
</body></html>
EOF
cp "$tmp/before.html" "$tmp/after-ok.html"
sed 's|name="email"|name="user_email"|' "$tmp/before.html" > "$tmp/after-broken.html"

node "$skills/design-verify/scripts/wiring_guard.mjs" --snapshot "$tmp/w.json" "$tmp/before.html" >/dev/null
node "$skills/design-verify/scripts/wiring_guard.mjs" --diff "$tmp/w.json" "$tmp/after-ok.html" >/dev/null
if node "$skills/design-verify/scripts/wiring_guard.mjs" --diff "$tmp/w.json" "$tmp/after-broken.html" >/dev/null 2>&1; then
  fail "wiring_guard: failed to catch dropped email field"
fi
node --check "$skills/design-verify/scripts/verify_ui.mjs"
node "$skills/design-verify/scripts/verify_ui.mjs" --help >/dev/null
echo "ok"

echo "== 6. design-blueprint (drawing kit syntax, palette legend & motion script)"
node --check "$skills/design-blueprint/templates/drawing-kit.js"
node --check "$skills/design-blueprint/scripts/render-motion.mjs"
node "$skills/design-blueprint/scripts/render-motion.mjs" --help >/dev/null
grep -q "paletteLegend" "$skills/design-blueprint/templates/drawing-kit.js" || fail "drawing-kit.js missing paletteLegend helper"
grep -q "colorCallout" "$skills/design-blueprint/templates/drawing-kit.js" || fail "drawing-kit.js missing colorCallout helper"
grep -q "paletteLegend" "$skills/design-blueprint/templates/sheet-template.html" || fail "sheet-template.html missing paletteLegend example"
echo "ok"

echo "ALL OK"
